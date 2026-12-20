alter table public.order_items
  add column stock_was_reserved boolean not null default false;

create or replace function public.record_order_item_stock_reservation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  select variants.stock_quantity is not null
  into new.stock_was_reserved
  from public.product_variants as variants
  where variants.product_slug = new.product_slug
    and variants.size = new.size;

  if not found then
    raise exception 'The selected product variant no longer exists'
      using errcode = '22023';
  end if;

  return new;
end;
$$;

create trigger order_items_record_stock_reservation
before insert on public.order_items
for each row execute function public.record_order_item_stock_reservation();

create table public.order_return_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  order_item_id uuid not null references public.order_items(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  reason text not null check (
    reason in (
      'changed_mind',
      'size_fit',
      'incorrect_item',
      'defective',
      'not_as_described',
      'other'
    )
  ),
  requested_resolution text not null check (
    requested_resolution in ('refund', 'repair', 'replacement')
  ),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'requested' check (
    status in ('requested', 'approved', 'rejected', 'received', 'refunded')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index order_return_requests_order_created_idx
  on public.order_return_requests (order_id, created_at desc);
create index order_return_requests_item_status_idx
  on public.order_return_requests (order_item_id, status);

alter table public.order_return_requests enable row level security;

create policy "Customers can read their own return requests"
  on public.order_return_requests for select to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_return_requests.order_id
        and orders.customer_user_id = (select auth.uid())
    )
  );

create policy "Store admins manage return requests"
  on public.order_return_requests for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

grant select, update on public.order_return_requests to authenticated;

create trigger order_return_requests_set_updated_at
before update on public.order_return_requests
for each row execute function public.set_updated_at();

create or replace function public.customer_cancel_unpaid_order(
  p_order_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_user_id uuid;
  v_order_status text;
  v_payment_status text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to cancel this order'
      using errcode = '42501';
  end if;

  select
    orders.customer_user_id,
    orders.status,
    orders.payment_status
  into
    v_customer_user_id,
    v_order_status,
    v_payment_status
  from public.orders
  where orders.id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found'
      using errcode = 'P0002';
  end if;

  if v_customer_user_id is distinct from auth.uid() then
    raise exception 'You are not authorized to cancel this order'
      using errcode = '42501';
  end if;

  if v_payment_status is distinct from 'unpaid'
    or v_order_status not in (
      'pending',
      'contacted',
      'confirmed',
      'processing',
      'packed'
    )
  then
    raise exception 'Only unpaid orders that have not shipped can be cancelled'
      using errcode = '22023';
  end if;

  perform set_config(
    'app.order_status_message',
    'Customer cancelled the unpaid order.',
    true
  );

  update public.orders
  set status = 'cancelled'
  where id = p_order_id;

  with order_quantities as (
    select
      order_items.product_slug,
      order_items.size,
      sum(order_items.quantity)::integer as quantity
    from public.order_items
    where order_items.order_id = p_order_id
      and order_items.stock_was_reserved
    group by order_items.product_slug, order_items.size
  )
  update public.product_variants as variants
  set stock_quantity = variants.stock_quantity + order_quantities.quantity
  from order_quantities
  where variants.product_slug = order_quantities.product_slug
    and variants.size = order_quantities.size
    and variants.stock_quantity is not null;
end;
$$;

revoke all on function public.customer_cancel_unpaid_order(uuid)
  from public, anon;
grant execute on function public.customer_cancel_unpaid_order(uuid)
  to authenticated;

create or replace function public.customer_request_order_return(
  p_order_id uuid,
  p_order_item_id uuid,
  p_quantity integer,
  p_reason text,
  p_requested_resolution text,
  p_details text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_user_id uuid;
  v_order_status text;
  v_delivered_at timestamptz;
  v_item_quantity integer;
  v_existing_quantity integer;
  v_return_request_id uuid;
  v_details text := coalesce(p_details, '');
begin
  if auth.uid() is null then
    raise exception 'Sign in to request a return'
      using errcode = '42501';
  end if;

  if p_quantity is null or p_quantity < 1 or p_quantity > 10
    or p_reason is null
    or p_reason not in (
      'changed_mind',
      'size_fit',
      'incorrect_item',
      'defective',
      'not_as_described',
      'other'
    )
    or p_requested_resolution is null
    or p_requested_resolution not in ('refund', 'repair', 'replacement')
    or (
      p_reason not in ('incorrect_item', 'defective', 'not_as_described')
      and p_requested_resolution <> 'refund'
    )
    or char_length(v_details) > 1000
  then
    raise exception 'Check the return request details and try again'
      using errcode = '22023';
  end if;

  if p_reason = 'other' and nullif(btrim(v_details), '') is null then
    raise exception 'Add a short explanation for the selected reason'
      using errcode = '22023';
  end if;

  select orders.customer_user_id, orders.status
  into v_customer_user_id, v_order_status
  from public.orders
  where orders.id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found'
      using errcode = 'P0002';
  end if;

  if v_customer_user_id is distinct from auth.uid() then
    raise exception 'You are not authorized to request a return for this order'
      using errcode = '42501';
  end if;

  if v_order_status not in ('delivered', 'fulfilled') then
    raise exception 'Returns can only be requested after successful delivery'
      using errcode = '22023';
  end if;

  select min(events.created_at)
  into v_delivered_at
  from public.order_status_events as events
  where events.order_id = p_order_id
    and events.status in ('delivered', 'fulfilled');

  if v_delivered_at is null then
    raise exception 'The delivery date is unavailable. Contact FEAR support'
      using errcode = '22023';
  end if;

  if p_reason in ('incorrect_item', 'defective', 'not_as_described') then
    if now() > v_delivered_at + interval '6 months' then
      raise exception 'The six-month quality-claim period has passed. Contact FEAR support if you need help'
        using errcode = '22023';
    end if;
  elsif now() > v_delivered_at + interval '7 days' then
    raise exception 'The seven-day online return period has passed'
      using errcode = '22023';
  end if;

  select order_items.quantity
  into v_item_quantity
  from public.order_items
  where order_items.id = p_order_item_id
    and order_items.order_id = p_order_id;

  if not found then
    raise exception 'The selected item is not part of this order'
      using errcode = '22023';
  end if;

  select coalesce(sum(requests.quantity), 0)::integer
  into v_existing_quantity
  from public.order_return_requests as requests
  where requests.order_item_id = p_order_item_id
    and requests.status <> 'rejected';

  if v_existing_quantity + p_quantity > v_item_quantity then
    raise exception 'The requested quantity exceeds the items still available for return'
      using errcode = '22023';
  end if;

  insert into public.order_return_requests (
    order_id,
    order_item_id,
    quantity,
    reason,
    requested_resolution,
    details
  )
  values (
    p_order_id,
    p_order_item_id,
    p_quantity,
    p_reason,
    p_requested_resolution,
    btrim(v_details)
  )
  returning id into v_return_request_id;

  return jsonb_build_object(
    'id', v_return_request_id,
    'status', 'requested'
  );
end;
$$;

revoke all on function public.customer_request_order_return(
  uuid, uuid, integer, text, text, text
) from public, anon;
grant execute on function public.customer_request_order_return(
  uuid, uuid, integer, text, text, text
) to authenticated;
