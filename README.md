# Kera: furniture and home goods for Georgia

A full e-commerce store built with Next.js 16, TypeScript, Tailwind CSS 4 and Supabase. Prices are in Georgian lari (₾), addresses and phone numbers follow Georgian formats, and the code is ready for a Georgian translation.

It runs in two modes:

| | Demo mode (no keys) | Database mode (Supabase keys set) |
|---|---|---|
| Catalog | 28 demo products from `src/data/demo-catalog.ts` | Products from the database, edited in `/admin` |
| Cart and wishlist | Saved in the browser | Also saved to the customer's account |
| Accounts, orders, admin | Show a "needs the database" notice | Work |
| Newsletter, contact, reviews | Checked, then clearly not saved | Saved |

Nothing pretends to work: there is no fake payment, and no order is "placed" without a database.

## Features

- **Shop:** home page, all-products page and category pages (`/shop/chairs`), search, filters (price, stock, sale), sorting, grid and list views
- **Product pages:** photo gallery, colours and sizes, quantity, add to cart, wishlist, specifications, reviews (signed-in customers), related products, Product structured data
- **Cart:** kept between visits, quantity limited by stock, prices refreshed against the catalog, delivery fee and free-delivery threshold
- **Checkout:** Georgian address fields and city list, `+995` phone check, discount codes, cash on delivery. Card payment is shown as "not available yet" until a provider is connected.
- **Accounts:** register, sign in, email confirmation, profile, order history and order pages, saved addresses, wishlist
- **Admin (`/admin`):** dashboard, orders with status and payment updates (cancelling returns stock), products (create, edit, delete, photo upload, stock), categories, discount codes, customers, contact messages
- **SEO:** clean URLs, page metadata, Open Graph, `sitemap.xml`, `robots.txt`, Product JSON-LD, optimised and lazy-loaded images
- **Security:** Row Level Security on every table, admin checked on the server and in the database, prices and stock recalculated in the database when an order is placed, server-side validation with zod, a honeypot on the contact form, security headers, and secrets kept on the server only

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The store runs in demo mode until you add the Supabase keys.

## Connect Supabase (database mode)

1. Create a free project at [supabase.com](https://supabase.com).
2. In the project, open **SQL Editor** and run, in order:
   - `supabase/migrations/0001_init.sql` (tables, indexes, security rules, order functions, photo storage)
   - `supabase/seed.sql` (the demo categories and products)
3. Copy `.env.example` to `.env.local` and fill it in from **Project Settings → API**:
   ```
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...   # server only, never share it
   ```
4. In **Authentication → URL Configuration**, set the Site URL to your site and add `http://localhost:3000/auth/callback` (and your live domain's `/auth/callback`) to the redirect URLs.
5. Restart `npm run dev`, create an account on the site, then make yourself an admin in the SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
6. Open http://localhost:3000/admin.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (cart maths, filters, Georgian phone numbers, checkout validation) |
| `npm run test:sql` | Runs the migration and seed on an in-memory Postgres (PGlite) and checks orders, discounts, stock and Row Level Security |
| `npm run db:seed` | Rebuilds `supabase/seed.sql` from the demo catalog |

## Project structure

```
src/
  app/
    (store)/        shop pages: home, shop, product, cart, checkout, account, about, contact, login
    admin/          admin dashboard
    actions/        server actions (checkout, auth, account, reviews, admin, contact, newsletter)
    auth/callback/  email confirmation
    sitemap.ts, robots.ts, not-found.tsx, error.tsx
  components/
    ui/             design system: Button, fields, Badge, Price, Quantity, Skeleton, Toaster
    store/          header, footer, product card, filters, cart, checkout, account forms
    admin/          admin forms
  config/site.ts    store name, contacts, delivery prices (placeholders marked)
  data/             demo catalog
  lib/              catalog, cart, validation, Georgian cities and phones, payments, Supabase clients
  i18n/, messages/  translation setup (English now; add messages/ka.json for Georgian)
  proxy.ts          session refresh and sign-in redirect for /account and /admin
supabase/           SQL migration and seed
scripts/            seed generator and SQL test
```

## Before going live

These are placeholders to replace:

- **Contact details** in `src/config/site.ts`: email, phone, district and social links
- **Delivery prices** in `src/config/site.ts`: 10 ₾ Tbilisi, 15 ₾ elsewhere, free from 300 ₾ (demo values)
- **Photographs:** the products use Unsplash photographs as stand-ins. Replace them with your own, uploaded in `/admin`.
- **Demo reviews:** the sample reviews (labelled "Demo review") exist only in demo mode. The database starts with none.
- **Card payments:** not connected. `src/lib/payments.ts` explains where to add a provider. As far as we know, Stripe does not accept businesses registered in Georgia, so a Georgian bank's e-commerce gateway is the likely choice. Confirm with the provider before building.
- **Legal pages:** terms of sale, returns policy and privacy policy are not included yet.
- **Password reset** is not built yet. Supabase supports it (`resetPasswordForEmail`).

## Adding Georgian

The app uses `next-intl`. Shared strings live in `messages/en.json`, and the locale is set in `src/i18n/request.ts`. To add Georgian, create `messages/ka.json`, choose the locale (from a cookie or a `[locale]` URL segment), and move page text into the messages files. The fonts currently have no Georgian letters, so add a Georgian-capable font (for example Noto Sans Georgian or FiraGO) as a fallback.

## Credits

Demo product photographs are from [Unsplash](https://unsplash.com) and are used under the Unsplash License.
