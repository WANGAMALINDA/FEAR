create table public.customer_hidden_orders (
  customer_user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  hidden_at timestamptz not null default now(),
  primary key (customer_user_id, order_id)
);

alter table public.customer_hidden_orders enable row level security;

create policy "Customers can read their own hidden orders"
  on public.customer_hidden_orders for select to authenticated
  using (customer_user_id = (select auth.uid()));

grant select on public.customer_hidden_orders to authenticated;

create or replace function public.customer_hide_order_from_history(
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
begin
  if auth.uid() is null then
    raise exception 'Sign in to remove this order from your history'
      using errcode = '42501';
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
    raise exception 'You are not authorized to remove this order'
      using errcode = '42501';
  end if;

  if v_order_status not in ('delivered', 'fulfilled', 'cancelled') then
    raise exception 'Only completed or cancelled orders can be removed from history'
      using errcode = '22023';
  end if;

  insert into public.customer_hidden_orders (customer_user_id, order_id)
  values (auth.uid(), p_order_id)
  on conflict (customer_user_id, order_id) do nothing;
end;
$$;

revoke all on function public.customer_hide_order_from_history(uuid)
  from public, anon;
grant execute on function public.customer_hide_order_from_history(uuid)
  to authenticated;
