begin;

lock table public.orders in access exclusive mode;

alter table public.orders
  alter column order_number drop identity if exists;

create or replace function public.generate_order_number()
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_bytes bytea;
  v_random numeric;
  v_candidate bigint;
begin
  loop
    v_bytes := pg_catalog.uuid_send(pg_catalog.gen_random_uuid());
    v_random :=
      pg_catalog.get_byte(v_bytes, 0)::numeric * 72057594037927936
      + pg_catalog.get_byte(v_bytes, 1)::numeric * 281474976710656
      + pg_catalog.get_byte(v_bytes, 2)::numeric * 1099511627776
      + pg_catalog.get_byte(v_bytes, 3)::numeric * 4294967296
      + pg_catalog.get_byte(v_bytes, 4)::numeric * 16777216
      + pg_catalog.get_byte(v_bytes, 5)::numeric * 65536
      + pg_catalog.get_byte(v_bytes, 6)::numeric * 256
      + pg_catalog.get_byte(v_bytes, 7)::numeric;
    v_candidate := 1000000000 + (v_random % 9000000000)::bigint;

    perform pg_catalog.pg_advisory_xact_lock(v_candidate);

    if not exists (
      select 1
      from public.orders
      where order_number = v_candidate
    ) then
      return v_candidate;
    end if;
  end loop;
end;
$$;

create or replace function public.assign_random_order_number()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.order_number := public.generate_order_number();
  return new;
end;
$$;

do $$
declare
  v_order_id uuid;
begin
  for v_order_id in
    select id
    from public.orders
    order by id
  loop
    update public.orders
    set order_number = public.generate_order_number()
    where id = v_order_id;
  end loop;
end;
$$;

alter table public.orders
  alter column order_number set not null;

alter table public.orders
  add constraint orders_order_number_ten_digits
  check (order_number between 1000000000 and 9999999999);

create trigger orders_assign_random_order_number
before insert on public.orders
for each row
execute function public.assign_random_order_number();

revoke all on function public.generate_order_number()
  from public, anon, authenticated;
grant execute on function public.generate_order_number()
  to service_role;

revoke all on function public.assign_random_order_number()
  from public, anon, authenticated;
grant execute on function public.assign_random_order_number()
  to service_role;

commit;
