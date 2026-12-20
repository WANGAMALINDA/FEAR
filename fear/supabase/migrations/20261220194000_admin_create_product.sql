create or replace function public.admin_create_product(
  p_slug text,
  p_category_slug text,
  p_name text,
  p_colorway text,
  p_description text,
  p_front_image_path text,
  p_back_image_path text,
  p_variants jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_variant jsonb;
  v_size text;
  v_price_minor bigint;
  v_stock_quantity integer;
  v_variant_count integer;
begin
  if not public.is_store_admin() then
    raise exception 'Not authorized to create products'
      using errcode = '42501';
  end if;

  if p_slug is null or length(p_slug) > 100
    or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
    raise exception 'Invalid product slug'
      using errcode = '22023';
  end if;
  if p_category_slug is null or not exists (
    select 1
    from public.categories
    where slug = p_category_slug
      and is_active
  ) then
    raise exception 'Invalid or inactive product category'
      using errcode = '22023';
  end if;
  if p_name is null or length(btrim(p_name)) not between 1 and 120 then
    raise exception 'Product name must contain 1 to 120 characters'
      using errcode = '22023';
  end if;
  if p_colorway is null or length(btrim(p_colorway)) not between 1 and 80 then
    raise exception 'Colorway must contain 1 to 80 characters'
      using errcode = '22023';
  end if;
  if p_description is null or length(p_description) > 1000 then
    raise exception 'Product description is too long'
      using errcode = '22023';
  end if;
  if p_front_image_path is null
    or length(p_front_image_path) > 512
    or p_front_image_path !~ ('^products/' || p_slug || '/[^/]+$') then
    raise exception 'Invalid front image path'
      using errcode = '22023';
  end if;
  if p_back_image_path is not null and (
    length(p_back_image_path) > 512
    or p_back_image_path !~ ('^products/' || p_slug || '/[^/]+$')
  ) then
    raise exception 'Invalid back image path'
      using errcode = '22023';
  end if;
  if p_variants is null
    or jsonb_typeof(p_variants) <> 'array'
    or jsonb_array_length(p_variants) not between 1 and 4 then
    raise exception 'Provide one to four product variants'
      using errcode = '22023';
  end if;

  select count(distinct item ->> 'size')
  into v_variant_count
  from jsonb_array_elements(p_variants) as variants(item);
  if v_variant_count <> jsonb_array_length(p_variants) then
    raise exception 'Product variant sizes must be unique'
      using errcode = '22023';
  end if;

  for v_variant in select value from jsonb_array_elements(p_variants)
  loop
    if jsonb_typeof(v_variant) <> 'object' then
      raise exception 'Each product variant must be an object'
        using errcode = '22023';
    end if;

    v_size := v_variant ->> 'size';
    if v_size not in ('S', 'M', 'L', 'XL') then
      raise exception 'Invalid product variant size'
        using errcode = '22023';
    end if;

    if jsonb_typeof(v_variant -> 'price_minor') <> 'number'
      or (v_variant ->> 'price_minor') !~ '^[0-9]+$'
      or (v_variant ->> 'price_minor')::numeric > 2147483647 then
      raise exception 'Variant price must be a non-negative whole number of cents'
        using errcode = '22023';
    end if;
    v_price_minor := (v_variant ->> 'price_minor')::bigint;

    v_stock_quantity := null;
    if v_variant ? 'stock_quantity'
      and jsonb_typeof(v_variant -> 'stock_quantity') <> 'null' then
      if jsonb_typeof(v_variant -> 'stock_quantity') <> 'number'
        or (v_variant ->> 'stock_quantity') !~ '^[0-9]+$'
        or (v_variant ->> 'stock_quantity')::numeric > 2147483647 then
        raise exception 'Variant stock must be a non-negative whole number or null'
          using errcode = '22023';
      end if;
      v_stock_quantity := (v_variant ->> 'stock_quantity')::integer;
    end if;
  end loop;

  insert into public.products (
    slug,
    category_slug,
    name,
    colorway,
    description,
    front_image_path,
    back_image_path
  )
  values (
    p_slug,
    p_category_slug,
    btrim(p_name),
    btrim(p_colorway),
    btrim(p_description),
    p_front_image_path,
    p_back_image_path
  );

  for v_variant in select value from jsonb_array_elements(p_variants)
  loop
    insert into public.product_variants (
      product_slug,
      size,
      price_minor,
      currency,
      stock_quantity
    )
    values (
      p_slug,
      v_variant ->> 'size',
      (v_variant ->> 'price_minor')::integer,
      'ZAR',
      case
        when jsonb_typeof(v_variant -> 'stock_quantity') = 'number'
          then (v_variant ->> 'stock_quantity')::integer
        else null
      end
    );
  end loop;
end;
$$;

revoke all on function public.admin_create_product(
  text, text, text, text, text, text, text, jsonb
) from public, anon;
grant execute on function public.admin_create_product(
  text, text, text, text, text, text, text, jsonb
) to authenticated;
