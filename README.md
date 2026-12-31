# Praise Folorunso (@dev_apus) Developer Portfolio

Approved design (31 Dec 2026): **Variant 2 light cloud bento, coral orange accent**
(`#E4572E` / `#C2410C`, deep `#9A3412`). Cloud-sky scene, huge condensed
"I AM PRAISE" type with the black-suit portrait cut out and **static** (fade
only. Animation orbits around it: stat cards, rings, tech chips, clouds),
brand-icon stack slider, toolbox bento, Why Partner With Me, How I Work
carousel, project cards with cover image + Visit link, and a progressive
3D experience tree (recent first, Show More batches, year filters, root at
the bottom). Header/footer/favicon/OG use Praise's X profile icon
(`public/profile-icon.jpg`); portrait is `public/praise-portrait-cutout.png`.

**Stack:** Next.js (App Router, TypeScript) · MongoDB · lucide-react icons ·
@react-pdf/renderer for the dynamic CV. No Tailwind; ADS design tokens live in
`src/app/globals.css`.

## What it does

- **Public portfolio** (`/`, `/projects`, `/experience`, `/about`, `/contact`):
  homepage shows the top five projects and recent three experience entries,
  with View More routes to the full pages. Loader, hero with orbiting stat cards and a
  sliding brand-icon strip (23 icons, name in tooltip/aria-label), about with
  node diagram, toolbox bento (Frontend / Databases / Backend / Authentication /
  Payments), accent icon band, Why Partner With Me, How I Work carousel,
  featured projects (cover `imageUrl`, `logoUrl` chip, whole-card Visit link
  when `liveUrl` exists, otherwise "Private / on request"), services,
  progressive experience tree, Meet Me In 2 Minutes video panel with an infographic cover. The video link, poster, title and description are updated from admin, FAQ, CTA and footer.
  SEO metadata + Open Graph, reduced-motion support, responsive mobile to desktop.
- **Experience API** (`GET /api/experience?limit=3&cursor=…&year=all|2026|2025|2024|earlier`):
  recent-first cursor pagination against the data layer (real skip/limit query
  on MongoDB), so hundreds of entries never load at once.
- **Admin dashboard** (`/admin`): sign-in, overview KPIs, search, and full
  create/edit/delete for projects (incl. `imageUrl`/`logoUrl`/`liveUrl`/
  `repoUrl`/status/featured/order/published), experience (role/company/type/
  start/end dates/location/stack/highlights/detail/order/published), skill
  groups, How I Work principles, contact messages inbox with read and delete,
  and profile/bio/education/certifications/social links. Server-side validation,
  delete confirmation, success/error notices.
- **Dynamic CV** (`/cv` preview, `/api/cv` PDF download): generated live from
  the same data as the site. ATS friendly. Single column, standard headings
  (Professional Summary, Technical Skills, Professional Experience, Selected
  Projects, Education, Certifications), selectable text, general keywords across
  frontend/backend/full-stack/mobile/Web3, in a clean designed template.
  Edit the admin, and the CV updates with it.

## Data modes

- **With MongoDB** (`MONGODB_URI` set): collections `profile`, `projects`, `principles`, `messages`,
  `experience`, `skills` in database `MONGODB_DB` (default `dev_apus_portfolio`).
  Seeded automatically from `src/lib/seed.ts` on first read when empty.
- **Without MongoDB:** built-in seed data in memory. The site, admin and CV all
  work for preview; admin edits reset when the server restarts, and the admin
  shows a clear preview-mode notice.

## Environment variables

See `.env.example`. Never commit real values.

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string (default Connect URI, **no database path**. A `/<db>` path breaks auth) |
| `MONGODB_DB` | Database name (default `dev_apus_portfolio`) |
| `ADMIN_EMAIL` | Admin sign-in email |
| `ADMIN_PASSWORD_HASH` | SHA-256 hex of the admin password (preferred) |
| `ADMIN_PASSWORD` | Plain admin password (only if no hash is set) |
| `AUTH_SECRET` | Long random string used to sign the admin session cookie |
| `NEXT_PUBLIC_SITE_URL` | Public URL for metadata/Open Graph |

Generate a password hash locally:

```bash
node -e "console.log(require('crypto').createHash('sha256').update('YOUR_PASSWORD').digest('hex'))"
```

There are **no default credentials** in code. Until the admin env vars are set,
`/admin/login` shows a setup state and sign-in is disabled.

## MongoDB Atlas setup (Praise)

1. In Atlas, create (or reuse) a cluster and a database user for this app.
2. Network Access: allow access from anywhere (`0.0.0.0/0`) for Vercel, or
   restrict as you prefer.
3. Connect → Drivers → copy the default connection string
   (`mongodb+srv://<user>:<password>@<host>/?retryWrites=true&w=majority&appName=<cluster>`).
   Do **not** add a database name to the path.
4. Put it in `MONGODB_URI` via the secure route (Vercel env settings /
   `.env.local`). Never put it in chat or in the repo. The app creates and seeds
   the `dev_apus_portfolio` database itself on first load.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in values (all optional for preview)
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
npm run typecheck
```

## Deploy on Vercel (Praise connects it)

1. Push this repo to GitHub (`devapus`).
2. Vercel → Add New Project → import the repo. Framework preset: Next.js.
   Root directory: `./`. No build settings to change.
3. Add the environment variables above in Project Settings → Environment
   Variables (Production + Preview), then deploy.
4. Optional: attach a custom domain and set `NEXT_PUBLIC_SITE_URL` to it.

## Content rules

True facts only. Project statuses are stated honestly (staging is staging,
testnet is testnet, pre-launch has no customers yet). Client work is described
in general terms under NDA. No phone number or home address is published.
