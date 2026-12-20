create table public.categories (
  slug text primary key,
  name text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  slug text primary key,
  category_slug text not null references public.categories(slug),
  name text not null,
  colorway text not null,
  description text not null default '',
  front_image_path text,
  back_image_path text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null references public.products(slug) on delete cascade,
  size text not null check (size in ('S', 'M', 'L', 'XL')),
  sku text unique,
  price_minor integer not null check (price_minor >= 0),
  currency text not null default 'ZAR' check (currency ~ '^[A-Z]{3}$'),
  stock_quantity integer check (stock_quantity is null or stock_quantity >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (product_slug, size)
);

create table public.collections (
  slug text primary key,
  title text not null,
  description text not null default '',
  cover_product_slug text references public.products(slug) on delete set null,
  show_on_home boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collection_products (
  collection_slug text not null references public.collections(slug) on delete cascade,
  product_slug text not null references public.products(slug) on delete cascade,
  sort_order integer not null default 0,
  primary key (collection_slug, product_slug)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  customer_user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  customer_notes text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'contacted', 'confirmed', 'fulfilled', 'cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'pending', 'paid', 'refunded')),
  channel text not null default 'whatsapp'
    check (channel in ('whatsapp', 'website', 'admin')),
  currency text not null default 'ZAR' check (currency ~ '^[A-Z]{3}$'),
  subtotal_minor integer not null check (subtotal_minor >= 0),
  delivery_fee_minor integer not null default 0 check (delivery_fee_minor >= 0),
  total_minor integer not null check (total_minor >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_slug text not null,
  product_name text not null,
  colorway text not null,
  size text not null check (size in ('S', 'M', 'L', 'XL')),
  sku text,
  quantity integer not null check (quantity > 0),
  unit_price_minor integer not null check (unit_price_minor >= 0),
  line_total_minor integer not null check (line_total_minor >= 0),
  created_at timestamptz not null default now()
);

alter table public.orders
  add constraint orders_total_matches_subtotal
  check (total_minor = subtotal_minor + delivery_fee_minor);

alter table public.order_items
  add constraint order_items_total_matches_quantity
  check (line_total_minor = unit_price_minor * quantity);

insert into public.categories (slug, name, sort_order)
values
  ('hoodies', 'Hoodies', 1),
  ('tees', 'Tees', 2),
  ('vests', 'Vests', 3)
on conflict (slug) do nothing;

insert into public.collections (
  slug,
  title,
  description,
  show_on_home,
  is_published,
  sort_order
)
values
  ('premium-hoodies', 'Premium Hoodies', 'Heavyweight layers with artwork that stays with you.', true, false, 1),
  ('graphic-tees', 'Graphic Tees', 'Everyday cuts. Distinctive prints. Made to be worn your way.', true, false, 2),
  ('statement-vests', 'Statement Vests', 'A stripped-back layer with unmistakable FEAR energy.', true, false, 3),
  ('requiem', 'Requiem Collection', 'One signature artwork across hoodies, tees and layers.', true, false, 4),
  ('vessel', 'Vessel Tees', 'The Vessel graphic in three distinct colorways.', true, false, 5),
  ('monarch', 'Monarch Collection', 'Butterflies in flight across tees and heavyweight layers.', true, false, 6)
on conflict (slug) do nothing;

create index products_category_active_idx
  on public.products (category_slug, is_active);
create index product_variants_product_active_idx
  on public.product_variants (product_slug, is_active);
create index collections_home_order_idx
  on public.collections (show_on_home, sort_order)
  where is_published;
create index collection_products_order_idx
  on public.collection_products (collection_slug, sort_order);
create index orders_status_created_idx
  on public.orders (status, created_at desc);
create index orders_customer_user_idx
  on public.orders (customer_user_id)
  where customer_user_id is not null;
create index order_items_order_idx
  on public.order_items (order_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create trigger collections_set_updated_at
before update on public.collections
for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create or replace function public.is_store_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', false);
$$;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.collections enable row level security;
alter table public.collection_products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Public can read active categories"
  on public.categories for select to anon, authenticated
  using (is_active);
create policy "Store admins manage categories"
  on public.categories for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

create policy "Public can read active products"
  on public.products for select to anon, authenticated
  using (is_active);
create policy "Store admins manage products"
  on public.products for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

create policy "Public can read active product variants"
  on public.product_variants for select to anon, authenticated
  using (
    is_active and exists (
      select 1
      from public.products
      where products.slug = product_variants.product_slug
        and products.is_active
    )
  );
create policy "Store admins manage product variants"
  on public.product_variants for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

create policy "Public can read published collections"
  on public.collections for select to anon, authenticated
  using (is_published);
create policy "Store admins manage collections"
  on public.collections for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

create policy "Public can read products in published collections"
  on public.collection_products for select to anon, authenticated
  using (
    exists (
      select 1
      from public.collections
      where collections.slug = collection_products.collection_slug
        and collections.is_published
    )
    and exists (
      select 1
      from public.products
      where products.slug = collection_products.product_slug
        and products.is_active
    )
  );
create policy "Store admins manage collection products"
  on public.collection_products for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

create policy "Store admins manage orders"
  on public.orders for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());
create policy "Store admins manage order items"
  on public.order_items for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

grant select on
  public.categories,
  public.products,
  public.product_variants,
  public.collections,
  public.collection_products
to anon, authenticated;

grant insert, update, delete on
  public.categories,
  public.products,
  public.product_variants,
  public.collections,
  public.collection_products,
  public.orders,
  public.order_items
to authenticated;

grant select on public.orders, public.order_items to authenticated;
grant usage, select on sequence public.orders_order_number_seq to authenticated;
grant execute on function public.is_store_admin() to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = excluded.public;

create policy "Public can view product images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');
create policy "Store admins upload product images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and public.is_store_admin()
  );
create policy "Store admins update product images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'product-images'
    and public.is_store_admin()
  )
  with check (
    bucket_id = 'product-images'
    and public.is_store_admin()
  );
create policy "Store admins delete product images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'product-images'
    and public.is_store_admin()
  );
