# MadeRoot

**Made by hand. Rooted in stories.**

MadeRoot is a full-stack local artisan and handicraft marketplace connecting independent makers across India with customers who value handmade craft, transparent materials, and authentic maker provenance.

---

## Architecture (Verified)

> **Important note on database/backend:** This workspace uses **Express 5 + SQLite (`node:sqlite`)** with local WebP assets and local file uploads (`/uploads`). It does **not** use Supabase — the previously mentioned files (`001_initial_schema.sql`, `002_storage_setup.sql`, `seed.sql`, `bootstrap_admin.sql`) do not exist in this repository.

- **Frontend:** React 19, Vite 6, React Router 7, TanStack Query 5, Lucide icons, local variable fonts (`@fontsource-variable/fraunces`, `@fontsource-variable/dm-sans`)
- **Backend:** Node.js + Express 5 + `node:sqlite` (WAL mode, foreign keys enforced)
- **Validation & Security:** Zod validation, `scrypt` password hashing, `SHA-256` hashed HTTP-only cookie sessions, Helmet, rate limiting, role-based access control (`customer`, `artisan`, `admin`)
- **Images & Uploads:** `sharp` image pipeline; 257 unique local WebP assets under `public/images/` (2 photorealistic editorial hero images + seeded editorial illustrations for every product, detail shot, maker portrait, story cover, and workshop scene)

---

## Seeded Catalogue

- **13 craft traditions** (Terracotta & Ceramics, Handloom & Weaves, Woodcraft & Carving, Handmade Jewellery, Baskets & Cane, Block Print & Natural Dye, Embroidery & Threadwork, Brass & Metalwork, Paper & Book Arts, Leather Craft, Folk Art & Painting, Natural Home & Ritual, Crochet/Macramé & Soft Crafts)
- **17 artisan profiles** across Maharashtra, Gujarat (Kutch), Tamil Nadu, Odisha, Rajasthan, West Bengal, Uttar Pradesh, Madhya Pradesh, Bihar, Kerala, and more
- **216 handmade products** with 100% unique product images, category-specific customisation options (swatches, sizes, inscriptions, gift wrapping), materials, dimensions, care notes, and Craft Passports
- **8 journal stories**, **~650 reviews**, and **26 demo orders**

---

## Demo Accounts

Default password (configured via `.env` / `DEMO_PASSWORD`): **`MadeRoot123!`**

| Role | Email | Notes |
| --- | --- | --- |
| Customer | `customer@maderoot.test` | Meera Kapoor — orders, wishlist, enquiries, reviews |
| Artisan | `artisan@maderoot.test` | Ananya Deshpande — Artisan Studio, listings, orders, enquiries |
| Admin | `admin@maderoot.test` | Root Admin — moderation, maker applications, stories CMS, insights |

*(One-click demo sign-in buttons appear on `/login` when `SHOW_DEMO_ACCOUNTS=true`.)*

---

## Key Features & Routes

- `/` — Editorial homepage with craft index, featured pieces, maker spotlights, journal, newsletter
- `/shop` — Filterable, searchable, sortable marketplace (category, maker, price, availability, pagination)
- `/crafts`, `/crafts/:slug` — Craft tradition stories, techniques, care guides, makers & products
- `/products/:slug` — Product detail with gallery, **live customisation pricing**, bag & wishlist, verified reviews, **Craft Passport link**, and **Enquire / Request Customisation** modal
- `/passport/:slug` — Printable **Digital Craft Passport** (`MR-CP-XXXX`) with provenance timeline
- `/makers`, `/makers/:slug` — Maker directory & profiles with direct commission enquiry
- `/journal`, `/journal/:slug` — Block-based editorial stories
- `/become-a-maker` — Artisan application workflow
- `/checkout` — Demo checkout with saved addresses, delivery speed, free shipping progress (no real payments)
- `/account` (**My Roots**) — Orders, cancellation, verified reviews, saved pieces, enquiries & maker replies, addresses, profile
- `/studio` (**Artisan Studio**) — Revenue KPIs & chart, product & customisation option editor, image upload, order fulfillment, enquiries inbox, studio profile
- `/admin` (**Admin Dashboard**) — Platform analytics, maker applications, product moderation, orders, stories CMS, enquiries oversight, directories

---

## Setup & Commands

```bash
npm install
npm run dev              # Runs API (http://localhost:4000) + Vite (http://localhost:5173)
npm run build            # Builds client (dist/client) and server (dist-server)
npm start                # Production single-process server
npm run typecheck        # Type-check client and server
npm test                 # Run Vitest + Supertest API integration tests
npm run verify:assets    # Verify all DB image URLs exist & have zero duplicates
npm run db:reset         # Rebuild and re-seed SQLite database cleanly
npm run seed             # Non-destructive seed (respects --keep-users)
npx tsx scripts/build-local-assets.ts   # Regenerate local WebP artwork
```

## Environment Variables

Copy `.env.example` to `.env` if customizing settings:
- `PORT` (default `4000`)
- `DATA_DIR` (default `./data`)
- `COOKIE_SECURE` (`true` for HTTPS deployments)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DEMO_PASSWORD`
- `SHOW_DEMO_ACCOUNTS` (`true`/`false`)
