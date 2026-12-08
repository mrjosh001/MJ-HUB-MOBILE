# MJ HUB Mobile

A separate, mobile-first eSIM marketplace frontend that reuses the existing MJ HUB Supabase Auth identity and customer wallet.

## Built

- Responsive public landing page and illustrative eSIM catalogue
- Existing MJ HUB Supabase project authentication
- Email + password sign-in
- Username + password sign-in through the existing username-auth Edge Function
- Registration with username availability validation and existing profile metadata fields
- Cloudflare Turnstile CAPTCHA on sign-in, registration and password reset
- Google OAuth
- Forgot-password and password-recovery flows
- Persistent browser session
- Customer dashboard using the existing profiles, transactions, orders_customer and esim_orders_customer resources
- Existing NGN and USD wallet balances
- Customer eSIM orders, order history, recent transactions and profile summary
- Wallet top-up links to the existing MJ HUB deposit page

## Existing MJ HUB wiring verified

The existing production website is in the separate repository mrjosh001/Mr-Josh-Website.

Its auth page uses:
- Supabase project URL: https://atczodlljmlayvldxfmv.supabase.co
- Supabase publishable key (public client key)
- Cloudflare Turnstile site key: 0x4AAAAAAF0CXjc8jL8djc4l
- Supabase email/password authentication with CAPTCHA token
- Google OAuth
- The username-auth Edge Function for username login and username availability
- Profile metadata fields: full_name, username and phone_number
- Email verification and password recovery redirects

The existing wallet is held in profiles.balance (NGN) and profiles.balance_usd (USD). Customer history is exposed through owner-filtered orders_customer and esim_orders_customer views. The dashboard reads the authenticated customer's own profile and transactions.

## Deployment setup required

1. Add the final MJ HUB Mobile domain to Supabase Authentication → URL Configuration → Redirect URLs. Registration and recovery redirect back to the Mobile origin.
2. Confirm the existing Cloudflare Turnstile site key accepts the new domain, or create a dedicated site key and replace the key in src/components/Turnstile.tsx.
3. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the deployment environment.
4. Never add the Supabase service-role key, payment secrets or supplier credentials to frontend code.
5. This is a separate browser origin. Customers use the same credentials and wallet, but they must sign in on the Mobile domain. Browser sessions do not automatically transfer between domains.

## Not yet live

- Live supplier catalogue and purchase checkout
- Automatic supplier provisioning and QR delivery in Mobile
- Admin dashboard and manual eSIM fulfilment interface
- Wallet top-up inside Mobile (the current dashboard links to the existing MJ HUB deposit flow)

The sample catalogue and prices are placeholders. No real eSIM purchase can be made from the preview. The existing MJ HUB production repository and backend have not been modified.
