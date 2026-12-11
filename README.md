# Snacking Spider Hobbies

A production-ready website and shop for a one-person crochet studio: portfolio,
shop, commissions with live chat, donations, and a custom admin dashboard.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS**, **Shopify** for
commerce, and **Supabase** for content, commissions and chat.

**Static demo:** <https://joshua-arellano.github.io/snacking-spider-hobbies/>
(public pages only; cart, forms and admin need the Node app).

> **It runs with zero configuration.** With no environment variables the site
> boots in **demo mode**: Shopify returns sample products, Supabase returns
> sample content, and forms return a friendly "not connected" message. Add your
> keys to go live — nothing crashes when a service is missing.

---

## Contents

- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Shopify setup](#shopify-setup)
- [Supabase setup](#supabase-setup)
- [Resend & Turnstile](#resend--turnstile)
- [Seeding data](#seeding-data)
- [Admin](#admin)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Security, performance & accessibility](#security-performance--accessibility)

---

## Architecture

Two systems, one clear rule:

| Thing | Source of truth | Managed in |
| --- | --- | --- |
| **Listing** = a product, variant, price, inventory, order, checkout, gift card | **Shopify** | `/admin/listings` (Shopify Admin API) or the Shopify admin |
| **Content item** = gallery image, portfolio case study, blog post, FAQ, testimonial, site setting | **Supabase Postgres** | `/admin/content/*` and `/admin/settings` |
| **Commission** = request, chat thread, reference files | **Supabase Postgres + Storage** | `/admin/commissions` and `/commissions/status/[token]` |

- Shopify is **never** duplicated as the product source of truth. Product data
  is read live from the Storefront API (with ISR caching) and rendered with
  `next/image` from the Shopify CDN.
- Checkout is **Shopify hosted checkout**. This app never sees or stores card
  data. The cart is a Storefront API cart persisted by an `HttpOnly` cookie.
- If the Shopify **Admin** token is missing, `/admin/listings` and
  `/admin/orders` degrade to read-only notices with deep links into the Shopify
  admin instead of crashing. The same is true for every other optional service.

See [`lib/shopify/`](lib/shopify) for the Storefront + Admin clients and
[`lib/content.ts`](lib/content.ts) for the Supabase content layer.

---

## Tech stack

- **Next.js 16** (App Router, Server Components, Server Actions, Turbopack)
- **TypeScript** (strict) + **Tailwind CSS v4**
- **Shopify** Storefront GraphQL API + Admin GraphQL API + hosted checkout
- **Supabase**: Postgres, Auth (email magic link), Storage
- **Resend** for transactional email
- **Zod** for validation, **Cloudflare Turnstile** for spam protection
- **Vitest** (unit) + **Playwright** (end-to-end)

No Redux/Zustand. State is server-first; the small amount of client state lives
in focused client components.

---

## Quick start

Requires Node 22.9 or newer.

```bash
pnpm install
cp .env.example .env.local   # optional — the site runs without it
pnpm dev
```

Open <http://localhost:3000>. To enable the admin, set at least
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_EMAILS`, then follow
[Supabase setup](#supabase-setup).

Useful scripts:

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright (run `pnpm exec playwright install` first) |
| `pnpm check` | Typecheck, lint, unit tests and production build |
| `pnpm pages:build` | Build the static GitHub Pages demo into `.pages-build/out` |
| `pnpm seed` | Seed Supabase content from the demo catalogue |

---

## Environment variables

All variables are documented in [`.env.example`](.env.example). Summary:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap, emails |
| `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` | e.g. `your-store.myshopify.com` |
| `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` | Public Storefront API token (read-only) |
| `SHOPIFY_ADMIN_TOKEN` | **Server only.** Custom-app Admin API token |
| `SHOPIFY_DONATION_PRODUCT_HANDLE` | Product handle for donations (default `donation`) |
| `SHOPIFY_DEPOSIT_VARIANT_ID` | Optional deposit variant for quote draft orders |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Bypasses RLS |
| `SUPABASE_STORAGE_BUCKET` | Upload bucket (default `commission-files`) |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_OWNER` | Transactional email |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Spam protection |
| `ADMIN_EMAILS` | Comma-separated allowlist for magic-link sign-in |

Secrets are read only in server code (`lib/env.ts` imports `server-only`), so
they never end up in the client bundle.

---

## Shopify setup

You do **not** need an existing store.

1. **Create a development store.** Sign up at
   <https://www.shopify.com/partners>, then **Stores → Add store → Create
   development store**. Pick "Create a store to test and build".
2. **Add products.** In the store admin, add your products. Set a **product
   type** to one of `Amigurumi`, `Wearables`, `Home` or `Patterns` — the shop
   filters use it. Add the tag `made-to-order` for items you crochet after
   ordering. Make sure products are **Active** and published to the **Online
   Store** sales channel.
3. **Mint the Storefront token.**
   - **Settings → Apps and sales channels → Develop apps → Create an app**
     (e.g. "Headless storefront").
   - **Configuration → Storefront API** → enable read access to products,
     collections, and unauthenticated cart/checkout.
   - **Install app**, then copy the **Storefront API access token** into
     `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`.
4. **Mint the Admin token.**
   - Create a second custom app, e.g. "Site admin".
   - **Configuration → Admin API** → scopes: `read_products`,
     `write_products`, `read_inventory`, `read_orders`, `write_draft_orders`.
   - **Install app** and copy the **Admin API access token** into
     `SHOPIFY_ADMIN_TOKEN`. This token stays on the server.
5. **Donation product.** Create a product with handle `donation` (or set
   `SHOPIFY_DONATION_PRODUCT_HANDLE`) and four variants priced `$3`, `$5`,
   `$10`, `$25`. Untick **Charge tax on this product** and set the product to
   **not require shipping** (or use a digital product / no shipping profile).
   The donate page reads these tiers automatically.
6. **(Optional) Deposit product.** Create a product "Commission deposit" with a
   single variant and paste its variant GID into `SHOPIFY_DEPOSIT_VARIANT_ID`.
   When set, sending a quote can create a Shopify draft order and include the
   invoice link in the email and chat.
7. **Shipping.** Configure US-only shipping zones in
   **Settings → Shipping and delivery**.

> **Optional Stripe seam.** If you ever want an open-ended "enter any amount"
> donation, add a Stripe Payment Link (or Checkout session) and swap the donate
> page's tier buttons for that link. The Shopify donation product remains the
> default because it keeps checkout, receipts and reconciliation in one place.

> The Storefront API only returns products published to the sales channel you
> created the token for. If the shop is empty, check the product's sales-channel
> visibility.

---

## Supabase setup

1. Create a project at <https://supabase.com>.
2. **Run the schema.** Open the SQL editor and run
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql), or
   use the Supabase CLI: `supabase link && supabase db push`.
   This creates every table, the RLS policies, the `commission-files` storage
   bucket, and the `updated_at` trigger.
3. **Copy the keys.** **Project Settings → API** → copy the URL and `anon` key
   into the `NEXT_PUBLIC_*` variables, and the `service_role` key into
   `SUPABASE_SERVICE_ROLE_KEY`.
4. **Auth redirect.** **Authentication → URL Configuration** → add
   `<NEXT_PUBLIC_SITE_URL>/auth/callback` to **Redirect URLs**. Magic links use
   this path.
5. **Make yourself the owner.** Add your email to `ADMIN_EMAILS`, sign in at
   `/admin/login`, then insert your user into `admin_users` (the dashboard
   sign-in creates the `auth.users` row on first magic-link use):

   ```sql
   insert into public.admin_users (id, email, role)
   select id, email, 'owner' from auth.users where email = 'you@example.com'
   on conflict (id) do nothing;
   ```

   `ADMIN_EMAILS` alone is enough to sign in; the `admin_users` row is what the
   `is_owner()` RLS helper checks for direct database access.

### RLS model

- **Public** may read only published content (`gallery_items`,
  `portfolio_projects`, `posts`, `testimonials`) plus the intentionally public
  `faqs` and `site_settings` tables.
- **Public writes** (commissions, newsletter, contact, chat) go through server
  routes that use the service role and enforce rate limits, honeypots and
  Turnstile. The `anon` role is denied direct writes, so those limits cannot be
  bypassed with the anon key. The limiter itself is per instance; see
  [Known limits](#known-limits).
- **The owner** (row in `admin_users`) has full access to every table.

---

## Resend & Turnstile

- **Resend:** create an API key, verify your sending domain, set
  `RESEND_API_KEY`, `EMAIL_FROM` and `EMAIL_OWNER`. Without these, emails are
  logged to the server console instead of sent.
- **Turnstile:** create a widget at
  <https://dash.cloudflare.com> → Turnstile. Set
  `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. The widgets
  render on the newsletter, contact and commission forms and are verified
  server-side. Without keys, verification is skipped.

---

## Seeding data

```bash
node --env-file-if-exists=.env.local scripts/seed.mjs
```

- Seeds gallery, portfolio, blog, FAQ, testimonials and site settings into
  Supabase (requires the service role key).
- Products live in Shopify. The demo catalogue in
  [`lib/content/mock.json`](lib/content/mock.json) lists the sample products,
  prices and copy to recreate in the Shopify admin.

The public site also falls back to the same sample content
([`lib/content/mock.ts`](lib/content/mock.ts),
[`lib/shopify/mock.ts`](lib/shopify/mock.ts)) whenever a service is not
configured, so the design is always viewable.

---

## Admin

Sign in at `/admin/login` with an allow-listed email (magic link).

| Page | What it does |
| --- | --- |
| `/admin` | Recent orders, revenue, new commissions, unread messages, low stock |
| `/admin/commissions` | Inbox with status filters; detail page has live chat, status changes and quote sending |
| `/admin/listings` | Create/update/delete/publish Shopify products (degrades to deep links without an Admin token) |
| `/admin/orders` | Read-only order overview |
| `/admin/content/*` | CRUD for gallery, portfolio, blog, FAQ, testimonials |
| `/admin/settings` | Title, tagline, donation note, socials, contact email |
| `/admin/subscribers` | View + CSV export |
| `/admin/audit` | Record of admin mutations |

Every admin page calls `requireOwner()` in its own body, because a layout is
cached across client-side navigation and is not a security boundary. The
`proxy.ts` session refresh keeps the owner signed in, and every admin API
handler re-checks `getOwner()` before touching data.

---

## Testing

```bash
pnpm test        # Vitest: validation, markdown, helpers
pnpm test:e2e    # Playwright: browse, cart, commission form, gallery
```

Playwright needs browsers once: `pnpm exec playwright install chromium`. The
e2e config starts a dev server on port 3100 and runs against **demo mode** (no
external services required). If a dev server is already running, point the
tests at it instead: `PLAYWRIGHT_BASE_URL=http://localhost:3001 pnpm test:e2e`.

---

## Deployment

1. Push the repo to GitHub and import it into **Vercel**.
2. Add every variable from `.env.example` in **Project → Settings → Environment
   Variables** (Production + Preview). Mark `SHOPIFY_ADMIN_TOKEN`,
   `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY` and `TURNSTILE_SECRET_KEY` as
   **sensitive**.
3. Set `NEXT_PUBLIC_SITE_URL` to your production domain and add
   `<domain>/auth/callback` to Supabase's redirect URLs.
4. Deploy. Public pages are statically rendered or ISR-cached (5-minute
   revalidate); admin and cart routes are dynamic.
5. Optional: add your custom domain in Vercel and update the Shopify/Supabase
   settings above.

### Static GitHub Pages demo

GitHub Pages serves static files only, so it cannot run auth, API routes,
cookies, server actions or the admin dashboard. The `pages` workflow exports a
read-only public demo instead:

- `pnpm pages:build` copies the public site into `.pages-build/`, removes the
  server-only routes, replaces the cart with a notice, and runs `next export`
  under the repository base path.
- The workflow sets `NEXT_PUBLIC_SITE_URL` to
  `https://<owner>.github.io/<repo>` and deploys `.pages-build/out` with
  `actions/deploy-pages`.
- Browsing, portfolio, blog, gallery and product pages work. Cart, checkout,
  commission forms, newsletter, contact and admin do not. Use the Vercel
  deployment for the real app.

---

## Project structure

```
app/
  (site)/            public pages (home, shop, cart, portfolio, gallery,
                     commissions, donate, blog, about, faq, contact, policies)
  admin/             login + (dashboard) route group (auth-gated)
  api/               route handlers (cart, commissions, chat, contact,
                     newsletter, admin exports)
  sitemap.ts robots.ts not-found.tsx error.tsx global-error.tsx
components/
  ui/                design-system primitives
  site/ shop/ cart/ gallery/ commissions/ admin/
lib/
  shopify/           storefront + admin clients, queries, mock data
  supabase/          server/admin/public clients
  validation/        Zod schemas
  email/             Resend client + templates
  content.ts         content getters with demo fallback when unconfigured
  commissions.ts     commission/chat/subscriber data access
  auth.ts env.ts utils.ts markdown.ts rate-limit.ts turnstile.ts storage.ts
  sanitize.ts image-source.ts image-signature.ts commission-status.ts
public/              logo.svg, icon.svg, og.png, logo-512.png, placeholders/, demo/
proxy.ts             Supabase session refresh for /admin
supabase/migrations/ SQL schema + RLS
scripts/seed.mjs     seed Supabase content
tests/               unit/ (Vitest) and e2e/ (Playwright)
```

### Images

Real studio photography isn't in yet. The demo catalogue uses bundled stock
photos in [`public/demo/`](public/demo) (from Unsplash, under the Unsplash
License), and `/public/placeholders/` holds labeled, fixed-size SVGs
(`square.svg` for products, `photo.svg` for gallery/portfolio/blog,
`portrait.svg` for the maker) used as fallbacks. Replace them with real images
in Supabase Storage or Shopify and set the URLs in the admin — every image is
rendered with a fixed aspect ratio so swapping it causes no layout shift.

---

## Security, performance & accessibility

- **Security:** secrets are server-only; Zod validates every input; RLS denies
  direct public writes; public forms are rate-limited with a honeypot and
  Turnstile; uploads are content-sniffed, restricted to five image types and
  8 MB, and served via signed URLs; Shopify HTML is sanitised; security headers
  include a Content-Security-Policy; card data never touches the app.
- **Performance:** static/ISR rendering for public pages, minimal client JS,
  `next/image` with the Shopify CDN, no layout shift, and a warm, dependency-
  light design system.
- **Accessibility:** semantic landmarks, a skip link, visible focus rings,
  labeled form controls, keyboard + focus-trapped gallery lightbox, `aria-live`
  chat, and `prefers-reduced-motion` support.
- **SEO:** per-page metadata, Open Graph using `og.png`, `sitemap.xml`,
  `robots.txt`, and JSON-LD for Organization, Product and Article.

### Known limits

- Rate limiting is an in-process map. Run one instance, or add Redis/KV before
  scaling out.
- The CSP allows inline scripts because Next's bootstrap needs them. A nonce
  issued in `proxy.ts` is the next upgrade.
- The shop reads one Storefront page (250 products). Add cursor pagination when
  the catalogue can grow past that.
- Chat polls every 7 seconds while the page is visible.
- If Supabase is configured but unavailable, content pages render the error
  page instead of fake sample content. That is deliberate: a shop should not
  show demo prices and posts during an outage.
- Commission reference uploads accept 8 MB per file, but Vercel's default
  serverless request limit is 4.5 MB. Lower the upload size, raise the platform
  limit, or upload directly to Supabase Storage if references are larger.

---

## Brand

Palette: Ink `#3B2A24`, Terracotta `#A64C26` (deep `#8F3F1F`), Mustard
`#E8B33B` / `#C9922B` (text `#7A5C18`), Cream `#F7E9D7`, Blush `#E89A73`,
Warm gray `#6B5147`. Terracotta was darkened from `#C96A43` so cream text and
links clear WCAG AA. Headings use Fraunces (serif fallback Georgia); body uses
Inter.
