# MJ HUB Mobile

A separate, mobile-first eSIM marketplace frontend for MJ HUB.

## Current status

This repository contains the first UI foundation only. The catalogue is illustrative demo content and must not be presented as live inventory or live pricing.

### Included
- Responsive React + TypeScript + Vite frontend
- Destination search, region filters and plan-type filters
- Plan detail modal
- Clear distinction between automatic travel-data fulfilment and admin-assisted voice/SMS fulfilment
- Preview-only checkout state that cannot take payment or create orders

### Not connected yet
- Customer authentication
- Wallet or payment gateway
- Live eSIM supplier catalogue and provisioning
- Manual admin fulfilment integration
- Order history, refunds, notifications or support ticketing

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Architecture and safety notes

- Keep this application in its own repository and deployment.
- Do not add supplier credentials, API keys, service-role keys or other secrets to frontend code.
- Do not connect to the existing MJ HUB production database until the account, wallet, supplier and fulfilment decisions are confirmed.
- Travel-data orders must only use automatic provisioning after a successful supplier response.
- Voice/SMS plans requiring manual sourcing must remain pending until an authorized admin supplies the activation details.
- Reuse the existing MJ HUB manual fulfilment workflow where possible rather than creating a second, inconsistent process.
- Confirm device compatibility, plan coverage, voice/SMS support, validity rules and final price from the live supplier before displaying a purchasable offer.

## Next integration decisions

1. Shared MJ HUB login or separate Mobile accounts?
2. Shared wallet, separate wallet, or direct payment?
3. Which eSIM supplier(s) are approved for launch?
4. Launch worldwide or with a smaller destination set first?

No real customer orders can be placed from this preview.
