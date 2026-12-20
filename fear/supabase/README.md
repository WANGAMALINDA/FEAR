# FEAR Supabase setup

## Database setup

Run these scripts in the Supabase SQL Editor, in order:

1. `schema.sql`
2. `seed_catalog.sql`
3. `migrations/20261220143000_order_tracking.sql`
4. `migrations/20261220150000_customer_accounts.sql`
5. `migrations/20261220151500_input_validation.sql`
6. `migrations/20261220162000_random_order_numbers.sql`
7. `migrations/20261220185000_order_cancellations_returns.sql`
8. `migrations/20261220192300_customer_order_history_visibility.sql`

If the earlier scripts have already been applied, run only the outstanding
account, input-validation, order-number, cancellation/returns, and order-history
visibility migrations.
The seed script adds the products, size variants, prices, and collection
memberships used by the order function. Inventory is untracked until
`stock_quantity` is set. Prices are integer minor units: R450.00 is `45000`.
These scripts are one-time migrations; skip any that have already been applied.

The order-number migration replaces sequential numbers with unique,
cryptographically generated 10-digit numbers, and updates existing orders.
Order numbers are references, not access credentials; tracking still requires
the unguessable tracking token or the signed-in customer account.

The tracking migration adds SHA-256 tracking-token hashes, status history,
secure Realtime channel authorization, and the transactional
`create_store_order` function. The account migration adds Supabase Auth
profiles, customer-owned order reads, and private Realtime authorization for
signed-in customers. It does not expose customer/order rows to anonymous
clients.

## Local frontend configuration

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_PUBLISHABLE_KEY`. The publishable key is intended for browser
use; row-level security is still required. Never add a service-role key or a
database connection string to frontend variables.

For GitHub Pages builds, the workflow uses the FEAR project's public URL and
publishable key by default. Repository Actions variables named
`VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` can override them for a
different project. The publishable key is intended for browser use; never put
a service-role key or database connection string in these variables.

## Edge Functions

The hosted project has email/password signups enabled with email confirmation
required. Its Site URL is `https://wangamalinda.github.io/FEAR/`; the allowed
redirects include that URL and `http://localhost:5173/FEAR/`. If the Pages
domain changes, update Authentication > URL Configuration. Signup confirmation
returns to the current app base URL. From the `fear` directory,
link the Supabase CLI to this project, then deploy `create-order` and
`track-order`. Set the Edge Function secret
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

These functions have gateway JWT verification disabled in `config.toml`;
`create-order` and account tracking independently verify the signed-in user's
access token with Supabase Auth. Order creation requires an account and
calculates prices from `product_variants`; guest tracking accepts only the
256-bit tracking token. Both tracking modes return sanitized status data.
Add a CAPTCHA or rate limit before opening order creation to the public.

Customer input is normalized and length/control-character checked in the
Edge Function and constrained in the database. SQL injection is prevented by
using Supabase's parameterized query builder and RPC arguments; do not build
SQL strings from user input or strip legitimate punctuation from names and
addresses.

## Orders and tracking

Checkout requires a signed-in account. Supabase Auth creates a profile on
signup, and each order is attached to the verified user ID. Customers can see
their order and item snapshots in the Orders section and follow status updates
there. The checkout also stores only a hash of its random guest tracking
token; the raw token is only returned to the buyer in the tracking URL. No
WhatsApp handoff is used.

The frontend stores the Supabase Auth session and cart in browser local
storage, not in HttpOnly cookies. The storage notice describes this essential
use; the app does not load advertising or analytics cookies. Signed-in
sessions are signed out locally after five minutes without activity. Activity
is shared between tabs and retained across reloads, but this client-side idle
timeout is not a server-enforced access-token lifetime.

Staff can change `orders.status` in the Supabase dashboard. The database adds
a status-history row automatically and broadcasts it to the matching private
Realtime channel for the customer account and guest tracking link.
`admin_update_order_status` also supports an optional customer-facing message
for a future admin UI.

Customers can cancel their own unpaid orders before shipment. Cancellation is
performed by a database function that checks account ownership and order state,
records the status change, and restores tracked stock. Delivered orders can
receive item-level return requests from the customer account. The database
checks the delivery date, statutory return window, and requested quantities;
FEAR staff review and update requests in the Supabase dashboard. Refunds,
repairs, replacements, and return shipping are coordinated by staff rather than
processed automatically by the website.

The customer order history shows four recent orders at a time, with an option
to reveal four more. Customers can hide completed or cancelled orders from
their own history; the underlying order and its operational records remain
available to FEAR staff.

`order_status_events` contains only tracking-safe fields. Order contact and
address details remain protected; authenticated customers can read only their
own order, item snapshots, and status history. Do not add anonymous read
access to `orders` or `order_status_events`.

The product listing images are still bundled with the frontend. The optional
`front_image_path` and `back_image_path` columns are for a later move to the
public `product-images` Storage bucket.
