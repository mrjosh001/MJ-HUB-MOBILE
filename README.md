# MJ HUB Mobile

A separate eSIM storefront and customer portal. It shares the MJ HUB visual language and company infrastructure, but has its own Supabase project, Auth user pool, wallet, customer profiles, catalogue, orders and transaction history.

## Non-negotiable separation

- Use a dedicated Supabase project for MJ HUB Mobile, under the same Supabase organisation if desired.
- Do not use the production MJ HUB project `atczodlljmlayvldxfmv` in this application.
- Do not import MJ HUB users, profiles, balances, transactions or eSIM orders.
- Existing MJ HUB email/password accounts must not authenticate to Mobile. A customer creates a new Mobile account, even if they use the same email address.
- Customer-facing code reads and writes only `mobile_*` tables.
- No service-role key, payment secret or supplier credential may be included in browser code.
- Travel-data plans use API fulfilment; voice/SMS plans use a separate manual fulfilment path.

## Existing MJ HUB architecture inspected

The existing production site is `mrjosh001/Mr-Josh-Website`, deployed as a Vercel project and connected to Supabase project `atczodlljmlayvldxfmv`.

Its authentication uses Supabase Auth, email/password, optional username login via an Edge Function, Cloudflare Turnstile and Google OAuth. Its customer dashboard reads the `profiles` wallet, `transactions`, `orders_customer` and `esim_orders_customer` resources.

Those existing resources are intentionally NOT used by this application.

## Environment

Copy `.env.example` to `.env.local` and set values from the dedicated Mobile Supabase project:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_TURNSTILE_SITE_KEY` (optional until a Mobile-specific Cloudflare Turnstile site is configured)

The application deliberately has no fallback to the existing MJ HUB Supabase URL or key. Without Mobile environment variables, authentication remains disabled.

## Database

Apply `supabase/migrations/20261208090000_mj_hub_mobile_core.sql` to the dedicated Mobile Supabase project only. It creates isolated profile, wallet, eSIM plan, order and transaction tables, enables RLS, and provisions a profile and zero-balance wallet when a new Mobile Auth user registers.

Do not apply this migration to the existing MJ HUB production project.

## Local development

```bash
npm install
npm run dev
npm run build
```

## Implemented

- Responsive public landing page and illustrative destination catalogue
- Independent email/password registration and sign-in
- Email verification and password recovery
- Mobile-only customer dashboard, profile, wallet balance, orders, eSIM history and transactions
- Mobile-specific database migration with RLS

## Not yet live

- Dedicated Supabase project creation and environment configuration
- Live supplier catalogue and checkout
- Wallet funding and payment integration
- API supplier provisioning and QR delivery
- Admin dashboard and manual eSIM fulfilment interface
- Production email/Turnstile configuration

All public catalogue entries and prices are illustrative placeholders. No live purchase can be made yet.
