insert into public.products (
  slug,
  category_slug,
  name,
  colorway,
  description
)
values
  ('requiem-hoodie-black', 'hoodies', 'Requiem Hoodie', 'Black', 'Heavyweight zip hoodie. Fallen-angel print across the back, framed by a short verse on fear and inheritance.'),
  ('requiem-vest-black', 'vests', 'Requiem Vest', 'Black', 'Sleeveless cut of the Requiem print. Same fallen-angel back graphic, boxed FEAR wordmark on the chest.'),
  ('requiem-tee-black', 'tees', 'Requiem Tee', 'Black', 'Script FEAR wordmark over a falling angel. Heavyweight cotton, boxy fit.'),
  ('requiem-tee-grey', 'tees', 'Requiem Tee', 'Grey', 'Script FEAR wordmark over a falling angel, in washed grey. Heavyweight cotton, boxy fit.'),
  ('vessel-tee-black', 'tees', 'Vessel Tee', 'Black', 'Rendered figure on the back, boxed FEAR wordmark on the chest. Reflective trim, woven neck tag.'),
  ('vessel-tee-brown', 'tees', 'Vessel Tee', 'Brown', 'Rendered figure on the back, FEAR wordmark on the chest. Earth-brown colorway.'),
  ('vessel-tee-grey', 'tees', 'Vessel Tee', 'Grey', 'Rendered figure on the back, boxed FEAR wordmark on the chest. Washed grey colorway.'),
  ('bound-tee-black', 'tees', 'Bound Tee', 'Black', 'Bandage-wrapped portrait on the back, set under a four-line verse on fear and loyalty.'),
  ('monarch-tee-black', 'tees', 'Monarch Tee', 'Black', 'Bandaged head with butterflies in flight across the back. Boxed FEAR wordmark on the chest.'),
  ('monarch-hoodie-black', 'hoodies', 'Monarch Hoodie', 'Black', 'Heavyweight zip hoodie carrying the Monarch print — bandaged head, butterflies in flight.'),
  ('bench-tee-black', 'tees', 'Bench Tee', 'Black', 'A group, waiting, printed across the back. Blank boxed logo on the chest.'),
  ('bench-hoodie-black', 'hoodies', 'Bench Hoodie', 'Black', 'Heavyweight zip hoodie carrying the Bench print on the back. FEAR wordmark on the chest.'),
  ('labyrinth-tee-black', 'tees', 'Labyrinth Tee', 'Black', 'A maze rendered as a head, filling the back. FEAR wordmark and feather at the chest.'),
  ('labyrinth-tee-grey', 'tees', 'Labyrinth Tee', 'Grey', 'A maze rendered as a head, filling the back, in washed grey. FEAR wordmark and feather at the chest.'),
  ('static-tee-black', 'tees', 'Static Tee', 'Black', 'A handprint and a passing shape, printed across the back. FEAR wordmark on the chest.'),
  ('static-tee-white', 'tees', 'Static Tee', 'White', 'A handprint and a passing shape, printed across the back, in white. FEAR wordmark on the chest.')
on conflict (slug) do nothing;

insert into public.product_variants (
  product_slug,
  size,
  price_minor,
  currency
)
select
  products.slug,
  sizes.size,
  case products.category_slug
    when 'hoodies' then 85000
    when 'vests' then 42000
    else 45000
  end,
  'ZAR'
from public.products
cross join (values ('S'), ('M'), ('L'), ('XL')) as sizes(size)
on conflict (product_slug, size) do nothing;

insert into public.collection_products (
  collection_slug,
  product_slug,
  sort_order
)
select 'premium-hoodies', slug, row_number() over (order by slug)::integer
from public.products
where category_slug = 'hoodies'
union all
select 'graphic-tees', slug, row_number() over (order by slug)::integer
from public.products
where category_slug = 'tees'
union all
select 'statement-vests', slug, row_number() over (order by slug)::integer
from public.products
where category_slug = 'vests'
union all
select 'requiem', slug, row_number() over (order by slug)::integer
from public.products
where slug like 'requiem-%'
union all
select 'vessel', slug, row_number() over (order by slug)::integer
from public.products
where slug like 'vessel-%'
union all
select 'monarch', slug, row_number() over (order by slug)::integer
from public.products
where slug like 'monarch-%'
on conflict (collection_slug, product_slug) do nothing;

update public.collections
set cover_product_slug = case slug
  when 'premium-hoodies' then 'bench-hoodie-black'
  when 'graphic-tees' then 'vessel-tee-black'
  when 'statement-vests' then 'requiem-vest-black'
  when 'requiem' then 'requiem-hoodie-black'
  when 'vessel' then 'vessel-tee-black'
  when 'monarch' then 'monarch-hoodie-black'
  else cover_product_slug
end
where slug in (
  'premium-hoodies',
  'graphic-tees',
  'statement-vests',
  'requiem',
  'vessel',
  'monarch'
);
