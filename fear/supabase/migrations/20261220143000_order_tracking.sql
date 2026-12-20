alter table public.orders
  add column tracking_token_hash text;

alter table public.orders
  alter column channel set default 'website';

alter table public.orders
  add constraint orders_tracking_token_hash_format
  check (
    tracking_token_hash is null
    or tracking_token_hash ~ '^[0-9a-f]{64}$'
  );

create unique index orders_tracking_token_hash_uidx
  on public.orders (tracking_token_hash)
  where tracking_token_hash is not null;

alter table public.orders
  drop constraint orders_status_check;

alter table public.orders
  add constraint orders_status_check
  check (
    status in (
      'pending',
      'contacted',
      'confirmed',
      'processing',
      'packed',
      'shipped',
      'out_for_delivery',
      'delivered',
      'fulfilled',
      'cancelled'
    )
  );

create table public.order_status_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null
    check (
      status in (
        'pending',
        'contacted',
        'confirmed',
        'processing',
        'packed',
        'shipped',
        'out_for_delivery',
        'delivered',
        'fulfilled',
        'cancelled'
      )
    ),
  public_message text,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index order_status_events_timeline_idx
  on public.order_status_events (order_id, created_at, id);

alter table public.order_status_events enable row level security;

create policy "Store admins read order status history"
  on public.order_status_events for select to authenticated
  using (public.is_store_admin());
create policy "Store admins manage order status history"
  on public.order_status_events for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

grant select, insert, update, delete
  on public.order_status_events to authenticated;

create or replace function public.record_order_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.order_status_events (
    order_id,
    status,
    public_message,
    updated_by
  )
  values (
    new.id,
    new.status,
    nullif(current_setting('app.order_status_message', true), ''),
    auth.uid()
  );

  return new;
end;
$$;

create trigger orders_record_status_change
after update of status on public.orders
for each row
when (old.status is distinct from new.status)
execute function public.record_order_status_change();

create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_status text,
  p_public_message text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_store_admin() then
    raise exception 'Not authorized to update orders'
      using errcode = '42501';
  end if;

  if p_status not in (
    'pending',
    'contacted',
    'confirmed',
    'processing',
    'packed',
    'shipped',
    'out_for_delivery',
    'delivered',
    'fulfilled',
    'cancelled'
  ) then
    raise exception 'Invalid order status'
      using errcode = '22023';
  end if;

  perform set_config(
    'app.order_status_message',
    coalesce(nullif(btrim(p_public_message), ''), ''),
    true
  );

  update public.orders
  set status = p_status
  where id = p_order_id;

  if not found then
    raise exception 'Order not found'
      using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.admin_update_order_status(uuid, text, text)
  from public, anon;
grant execute on function public.admin_update_order_status(uuid, text, text)
  to authenticated;

create or replace function public.can_receive_order_updates()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.orders
    where orders.tracking_token_hash is not null
      and realtime.topic() = 'order:' || orders.tracking_token_hash
  );
$$;

grant execute on function public.can_receive_order_updates() to anon;

create policy "Guest tracking links can receive their own status updates"
  on realtime.messages for select to anon
  using (
    realtime.messages.extension = 'broadcast'
    and public.can_receive_order_updates()
  );

create or replace function public.broadcast_order_status_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tracking_token_hash text;
begin
  select orders.tracking_token_hash
  into v_tracking_token_hash
  from public.orders
  where orders.id = new.order_id;

  if v_tracking_token_hash is not null then
    perform realtime.broadcast_changes(
      'order:' || v_tracking_token_hash,
      tg_op,
      tg_op,
      tg_table_name,
      tg_table_schema,
      new,
      old
    );
  end if;

  return new;
end;
$$;

create trigger order_status_events_broadcast
after insert on public.order_status_events
for each row execute function public.broadcast_order_status_event();

create or replace function public.create_store_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_customer_notes text,
  p_tracking_token_hash text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_line jsonb;
  v_lines jsonb := '[]'::jsonb;
  v_slug text;
  v_size text;
  v_quantity integer;
  v_variant record;
  v_currency text;
  v_subtotal bigint := 0;
  v_order_id uuid;
  v_order_number bigint;
begin
  if nullif(btrim(p_customer_name), '') is null
    or nullif(btrim(p_customer_phone), '') is null
    or nullif(btrim(p_delivery_address), '') is null
  then
    raise exception 'Customer name, phone, and address are required'
      using errcode = '22023';
  end if;

  if p_tracking_token_hash is null
    or p_tracking_token_hash !~ '^[0-9a-f]{64}$'
  then
    raise exception 'Invalid tracking token'
      using errcode = '22023';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Invalid order items'
      using errcode = '22023';
  end if;

  if jsonb_array_length(p_items) < 1
    or jsonb_array_length(p_items) > 30
  then
    raise exception 'Invalid order items'
      using errcode = '22023';
  end if;

  for v_item in
    select value
    from jsonb_array_elements(p_items) as items(value)
  loop
    v_slug := v_item ->> 'product_slug';
    v_size := v_item ->> 'size';
    v_quantity := (v_item ->> 'quantity')::integer;

    if v_slug is null
      or v_size not in ('S', 'M', 'L', 'XL')
      or v_quantity is null
      or v_quantity < 1
      or v_quantity > 10
    then
      raise exception 'Invalid product selection'
        using errcode = '22023';
    end if;

    select
      variants.id,
      variants.sku,
      variants.price_minor,
      variants.currency,
      variants.stock_quantity,
      products.slug,
      products.name,
      products.colorway
    into v_variant
    from public.product_variants as variants
    join public.products
      on products.slug = variants.product_slug
    where variants.product_slug = v_slug
      and variants.size = v_size
      and variants.is_active
      and products.is_active
    for update of variants;

    if not found then
      raise exception 'One or more selected items are unavailable'
        using errcode = '22023';
    end if;

    if v_variant.stock_quantity is not null then
      if v_variant.stock_quantity < v_quantity then
        raise exception 'One or more selected items are out of stock'
          using errcode = '22023';
      end if;

      update public.product_variants
      set stock_quantity = stock_quantity - v_quantity
      where id = v_variant.id;
    end if;

    if v_currency is null then
      v_currency := v_variant.currency;
    elsif v_currency <> v_variant.currency then
      raise exception 'An order cannot contain multiple currencies'
        using errcode = '22023';
    end if;

    v_subtotal := v_subtotal + (v_variant.price_minor::bigint * v_quantity);
    if v_subtotal > 2147483647 then
      raise exception 'Order total is too large'
        using errcode = '22023';
    end if;

    v_lines := v_lines || jsonb_build_array(
      jsonb_build_object(
        'product_slug', v_variant.slug,
        'product_name', v_variant.name,
        'colorway', v_variant.colorway,
        'size', v_size,
        'sku', v_variant.sku,
        'quantity', v_quantity,
        'unit_price_minor', v_variant.price_minor,
        'line_total_minor', v_variant.price_minor * v_quantity
      )
    );
  end loop;

  insert into public.orders (
    customer_name,
    customer_phone,
    delivery_address,
    customer_notes,
    tracking_token_hash,
    currency,
    subtotal_minor,
    total_minor,
    channel
  )
  values (
    btrim(p_customer_name),
    btrim(p_customer_phone),
    btrim(p_delivery_address),
    coalesce(p_customer_notes, ''),
    p_tracking_token_hash,
    coalesce(v_currency, 'ZAR'),
    v_subtotal::integer,
    v_subtotal::integer,
    'website'
  )
  returning id, order_number into v_order_id, v_order_number;

  for v_line in
    select value
    from jsonb_array_elements(v_lines) as lines(value)
  loop
    insert into public.order_items (
      order_id,
      product_slug,
      product_name,
      colorway,
      size,
      sku,
      quantity,
      unit_price_minor,
      line_total_minor
    )
    values (
      v_order_id,
      v_line ->> 'product_slug',
      v_line ->> 'product_name',
      v_line ->> 'colorway',
      v_line ->> 'size',
      v_line ->> 'sku',
      (v_line ->> 'quantity')::integer,
      (v_line ->> 'unit_price_minor')::integer,
      (v_line ->> 'line_total_minor')::integer
    );
  end loop;

  insert into public.order_status_events (
    order_id,
    status,
    public_message
  )
  values (
    v_order_id,
    'pending',
    'Your order has been received.'
  );

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'status', 'pending',
    'currency', coalesce(v_currency, 'ZAR'),
    'subtotal_minor', v_subtotal,
    'items', v_lines
  );
end;
$$;

revoke all on function public.create_store_order(
  text, text, text, text, text, jsonb
) from public, anon, authenticated;
grant execute on function public.create_store_order(
  text, text, text, text, text, jsonb
) to service_role;

grant select, insert, update, delete
  on public.order_status_events to service_role;
grant all on public.orders, public.order_items to service_role;
grant usage, select on sequence public.orders_order_number_seq to service_role;
