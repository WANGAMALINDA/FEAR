# FEAR Supabase setup

## Database setup

Run these scripts in the Supabase SQL Editor, in order:

1. `schema.sql`
2. `seed_catalog.sql`
3. `migrations/20261220143000_order_tracking.sql`

If `schema.sql` has already been applied, run steps 2 and 3. The seed script
adds the products, size variants, prices, and collection memberships used by
the order function. Inventory is untracked until `stock_quantity` is set.
Prices are integer minor units: R450.00 is `45000`.

The migration adds SHA-256 tracking-token hashes, status history, secure
Realtime channel authorization, and the transactional `create_store_order`
function. It does not expose customer/order rows to anonymous clients.

## Local frontend configuration

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_PUBLISHABLE_KEY`. The publishable key is intended for browser
use; row-level security is still required. Never add a service-role key or a
database connection string to frontend variables.

For GitHub Pages builds, add repository Actions variables named
`VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. The Pages workflow
passes those values to Vite at build time.

## Edge Functions

From the `fear` directory, link the Supabase CLI to this project, then deploy
`create-order` and `track-order`. Set the Edge Function secret
`PUBLIC_APP_URL` to the deployed site URL, including its `/FEAR/` base path.
Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge
Functions; the service-role key must remain server-side.

To deploy from a machine with Supabase CLI access:

```sh
npm install --save-dev supabase
npx supabase login
npx supabase link --project-ref uafrtiyofkepbwarpgoh
npx supabase secrets set PUBLIC_APP_URL=https://wangamalinda.github.io/FEAR/
npx supabase functions deploy create-order
npx supabase functions deploy track-order
```

Apply the SQL scripts in the order above before deploying. CLI login uses your
Supabase account; do not paste access tokens or database passwords into the
repository or chat.

These guest functions have JWT verification disabled in `config.toml`. The
order function validates each request and calculates prices from
`product_variants`; the tracking function accepts only the 256-bit tracking
token and returns sanitized status data. Add a CAPTCHA or rate limit before
opening guest order creation to the public.

## Orders and tracking

The checkout saves the order directly to Supabase and displays the tracking
link. It stores a hash of the random token; the raw token is only returned to
the buyer in the tracking URL. No WhatsApp handoff is used.

Staff can change `orders.status` in the Supabase dashboard. The database adds
a status-history row automatically and broadcasts it to the matching private
Realtime channel. `admin_update_order_status` also supports an optional
customer-facing message for a future admin UI.

`order_status_events` contains only tracking-safe fields. Order contact,
address, and item records remain protected by the existing admin-only RLS
policies. Do not add anonymous read access to `orders` or
`order_status_events`.

The product listing images are still bundled with the frontend. The optional
`front_image_path` and `back_image_path` columns are for a later move to the
public `product-images` Storage bucket.
