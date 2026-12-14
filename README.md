# MoreDip

The MoreDip storefront includes a product catalog, Shopify checkout, a store and delivery finder, a waitlist, and a wholesale inquiry form.

## Local setup

Use Node.js 20.9 or newer and npm.

Clone the repository and install the dependencies.

```bash
git clone https://github.com/Scout-NU/moredip.git
cd moredip
npm ci
```

For Shopify features, create `.env.local` from [`.env.example`](.env.example) if you don’t already have one, then fill in the values below.

Start the development server.

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000).

| Variable | Purpose |
| --- | --- |
| `SHOPIFY_STORE_DOMAIN` | The store’s `.myshopify.com` domain for pricing, checkout, and waitlist signup. |
| `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET` | Shopify app credentials for waitlist signup. Keep them out of Git. |

## Repository structure

| What | Where |
| --- | --- |
| Pages and shared layout | [`app/`](app/) |
| Cart, navigation, and footer | [`app/components/`](app/components/) |
| Product content, Shopify variant IDs, and fallback prices | [`app/products/products.ts`](app/products/products.ts) |
| Store locations and delivery radius | [`app/map/store-locations.ts`](app/map/store-locations.ts) |
| Shopify pricing and waitlist endpoints | [`app/api/`](app/api/) |
| Shopify configuration and authentication | [`lib/`](lib/) |
| Gallery content, images, and videos | [`app/data/`](app/data/) and [`public/`](public/) |
| Wholesale form and contact email | [`app/wholesale/`](app/wholesale/) |

## Before deploying

Set the Shopify environment variables in your hosting provider. Run `npm run lint` and `npm run build` before deploying.
