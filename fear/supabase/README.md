# FEAR Supabase database

Run `schema.sql` in the Supabase project's SQL Editor to create the store
schema and the public `product-images` Storage bucket.

## Tables

- `categories` and `products` describe the catalog. Product slugs match the
  existing IDs in `src/data/products.ts`.
- `product_variants` stores size-specific SKU, price, and optional inventory.
  Prices use integer minor units, so R450.00 is stored as `45000`. A null
  `stock_quantity` means inventory is not being tracked.
- `collections` and `collection_products` represent the six homepage
  catalogues and their products. The six catalogue records are seeded as
  unpublished drafts; add their products and cover image paths before
  publishing them.
- `orders` and `order_items` are designed for future order recording and keep
  product/price snapshots so later catalog changes do not rewrite past orders.

Product image columns contain object paths in the `product-images` bucket.
Upload the front and back image files there before setting those paths.

## Access and checkout

Anonymous visitors can read active catalog data and public product images.
Catalog writes and order administration require an authenticated user whose
trusted `app_metadata.role` is `admin`.

Order tables have no anonymous access policy because they contain customer
contact and delivery details. The current site still sends checkout through
WhatsApp and does not write orders to Supabase. If order persistence is added,
create orders through a Supabase Edge Function or another trusted server-side
endpoint that validates variant availability and calculates prices. Never put
the Supabase service-role key in the browser.
