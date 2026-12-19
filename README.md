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
<div align="center">
	<img src="public/images/editorial/hero-workshop.webp" alt="A maker at work in a sunlit Indian craft studio" width="100%" />
	<h1>MadeRoot</h1>
	<p><strong>Made by hand. Rooted in stories.</strong></p>
	<p>A considered marketplace for handmade objects, the people who make them, and the traditions carried in every piece.</p>
	<p>
		<a href="https://maderoot-demo.onrender.com"><strong>Explore the live demo</strong></a>
		&nbsp;·&nbsp;
		<a href="https://maderoot-demo.onrender.com/shop">Browse the collection</a>
	</p>
	<p><sub>React 19 · Express 5 · SQLite · TypeScript · Deployed on Render</sub></p>
</div>

<br />

## The idea

MadeRoot brings independent craft studios into one thoughtful shopping experience. Each listing pairs useful product details with the maker, materials, technique, care guidance, and a digital Craft Passport, so the story travels with the object.

This repository runs as a complete demo marketplace: storefront, customer accounts, artisan studio, admin tools, API, local image library, and seeded catalogue. Checkout is simulated; no real payments are collected.

| **13** craft traditions | **17** maker profiles | **216** demo pieces | **8** journal stories |
|:--:|:--:|:--:|:--:|

## A closer look

| Storefront | Maker tools | Provenance |
| --- | --- | --- |
| Search, filter, and sort a curated collection; explore product galleries, options, reviews, and availability. | Manage listings, customisation choices, orders, enquiries, and studio details in one workspace. | Give each piece a printable Craft Passport with maker information and a provenance timeline. |

### Explore the experience

| Destination | What you will find |
| --- | --- |
| [`/`](https://maderoot-demo.onrender.com/) | Editorial storefront, craft index, featured pieces, makers, and journal |
| [`/shop`](https://maderoot-demo.onrender.com/shop) | Searchable marketplace with category, maker, price, and availability filters |
| [`/crafts`](https://maderoot-demo.onrender.com/crafts) | Craft traditions, techniques, care notes, makers, and related work |
| `/products/:slug` | Product stories, gallery, live option pricing, reviews, and enquiries |
| `/passport/:slug` | Printable Digital Craft Passport and provenance timeline |
| [`/makers`](https://maderoot-demo.onrender.com/makers) · [`/journal`](https://maderoot-demo.onrender.com/journal) | Maker profiles and studio stories |
| `/account` · `/studio` · `/admin` | Customer account, artisan workspace, and administration tools |

## Try the demo

Open the [live marketplace](https://maderoot-demo.onrender.com), then use the sign-in page to explore each role. One-click demo access is enabled.

| Role | Demo email | Explore |
| --- | --- | --- |
| Customer | `customer@maderoot.test` | Orders, saved pieces, reviews, and checkout |
| Artisan | `artisan@maderoot.test` | Listings, fulfilment, enquiries, and studio overview |
| Admin | `admin@maderoot.test` | Moderation, maker applications, stories, and platform insights |

**Demo password:** `MadeRoot123!`

> This is a public sandbox. The demo admin account can change shared demo content. Do not enter real customer information, reuse passwords, or upload private material. Checkout does not process payments.

## Built with

| Layer | Technologies |
| --- | --- |
| Web | React 19, TypeScript, Vite 6, React Router 7, TanStack Query, Lucide |
| API | Node.js 24+, Express 5, Zod |
| Data | SQLite via Node's built-in `node:sqlite`; seeded on first run |
| Security | Scrypt password hashing, hashed HTTP-only sessions, Helmet, rate limits, role-based access |
| Media | Local WebP library, Sharp image pipeline, filesystem uploads |
| Deploy | Docker, Render Blueprint, health check at `/api/health` |

```mermaid
flowchart LR
		Browser[React storefront] --> App[Express application]
		App --> DB[(SQLite)]
		App --> Assets[Local images and uploads]
		App --> API[JSON API]
```

## Run locally

**Requirements:** Node.js 24 or newer and npm.

```bash
npm install
npm run dev
```

The storefront runs at [localhost:5173](http://localhost:5173); the API runs at [localhost:4000](http://localhost:4000). The app creates and seeds its SQLite database on first start.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run build` | Build the client and production server |
| `npm start` | Run the production server after building |
| `npm run typecheck` | Type-check client and server |
| `npm test` | Run API integration tests |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run verify:assets` | Check referenced image assets and duplicates |
| `npm run db:reset` | Rebuild and reseed the local database |
| `npm run seed` | Seed an empty database while preserving existing users |

## Configuration

The app reads settings from process environment variables. `.env.example` documents the available options; the current npm scripts do not automatically load a `.env` file. Set overrides in your shell or hosting dashboard.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | HTTP port |
| `DATA_DIR` | `./data` | SQLite database and user uploads |
| `COOKIE_SECURE` | `false` | Set `true` behind HTTPS |
| `DEMO_PASSWORD` | `MadeRoot123!` | Password for seeded demo accounts |
| `ADMIN_EMAIL` | `admin@maderoot.test` | Seeded administrator login |
| `ADMIN_PASSWORD` | `DEMO_PASSWORD` | Seeded administrator password |
| `SHOW_DEMO_ACCOUNTS` | enabled | Show one-click role sign-in on `/login` |

## Deploy

The live demo is hosted at **[maderoot-demo.onrender.com](https://maderoot-demo.onrender.com)**. The repository includes a [Render Blueprint](render.yaml) and [Dockerfile](Dockerfile); deploy the Blueprint from the `main` branch on Render.

The demo uses Render's free instance. It may take around 50 seconds to wake after inactivity, and its filesystem is ephemeral: database changes and uploaded files are not guaranteed to persist across restarts or redeploys. Use persistent storage and rotate demo credentials before adapting this setup for a real service.

## Project layout

```text
src/                 React application and pages
server/src/          Express API, authentication, SQLite, and seed data
shared/              Shared types and constants
public/images/       Local editorial, maker, product, and story artwork
scripts/             Asset generation and verification utilities
tests/               API integration tests
```

<div align="center">
	<sub>MadeRoot · Made by hand. Rooted in stories.</sub>
</div>
