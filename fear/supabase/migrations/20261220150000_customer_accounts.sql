create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

grant select, insert, update on public.profiles to authenticated;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do update
  set email = excluded.email,
      full_name = case
        when public.profiles.full_name = '' then excluded.full_name
        else public.profiles.full_name
      end,
      phone = coalesce(public.profiles.phone, excluded.phone),
      updated_at = now();

  return new;
end;
$$;

create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute function public.create_profile_for_new_user();

create policy "Customers can read their own orders"
  on public.orders for select to authenticated
  using (customer_user_id = (select auth.uid()));

create policy "Customers can read their own order items"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and orders.customer_user_id = (select auth.uid())
    )
  );

create policy "Customers can read their own order status history"
  on public.order_status_events for select to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_status_events.order_id
        and orders.customer_user_id = (select auth.uid())
    )
  );

create or replace function public.create_store_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_customer_notes text,
  p_tracking_token_hash text,
  p_items jsonb,
  p_customer_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order jsonb;
begin
  if p_customer_user_id is null then
    raise exception 'A customer account is required'
      using errcode = '22023';
  end if;

  v_order := public.create_store_order(
    p_customer_name,
    p_customer_phone,
    p_delivery_address,
    p_customer_notes,
    p_tracking_token_hash,
    p_items
  );

  update public.orders
  set customer_user_id = p_customer_user_id
  where id = (v_order ->> 'order_id')::uuid;

  return v_order;
end;
$$;

revoke all on function public.create_store_order(
  text, text, text, text, text, jsonb, uuid
) from public, anon, authenticated;
grant execute on function public.create_store_order(
  text, text, text, text, text, jsonb, uuid
) to service_role;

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
    where (
      orders.tracking_token_hash is not null
      and realtime.topic() = 'order:' || orders.tracking_token_hash
    ) or (
      orders.customer_user_id = auth.uid()
      and realtime.topic() = 'order:' || orders.id::text
    )
  );
$$;

revoke all on function public.can_receive_order_updates() from public;
grant execute on function public.can_receive_order_updates()
  to anon, authenticated;

drop policy if exists "Guest tracking links can receive their own status updates"
  on realtime.messages;

create policy "Order owners can receive their own status updates"
  on realtime.messages for select to anon, authenticated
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
  v_customer_user_id uuid;
  v_order_id uuid;
begin
  select orders.tracking_token_hash, orders.customer_user_id, orders.id
  into v_tracking_token_hash, v_customer_user_id, v_order_id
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

  if v_customer_user_id is not null then
    perform realtime.broadcast_changes(
      'order:' || v_order_id::text,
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
