<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/qless-logo-dark.png">
    <img src="docs/brand/qless-logo.png" alt="Qless" height="56">
  </picture>
</p>

# Qless

Queue management for any business where people wait: hospitals, salons, service centres, banks and public offices. Customers check live queues and book tokens online. Front desks register walk-ins. Providers call and serve people from their own workspace. Admins see at a glance which queues need attention. Everything updates in real time.

**Project hub**

| Try it | Understand it | Track it | See it |
|---|---|---|---|
| **[Live demo](https://mossandlichens.github.io/Qless/)**: runs in your browser, pick a role under **Try the demo** | [Product spec](https://mossandlichens.atlassian.net/wiki/spaces/QLESS/pages/8782019) · [Architecture & API](https://mossandlichens.atlassian.net/wiki/spaces/QLESS/pages/8814593) (Confluence) | [Project plan](https://mossandlichens.atlassian.net/wiki/spaces/QLESS/pages/8847362) · [Jira board QLES](https://mossandlichens.atlassian.net/jira/software/projects/QLES/boards) | [Screenshots](#screenshots) · [DESIGN.md](DESIGN.md) · [Shared design](shared-design/DESIGN.md) · [ACCESSIBILITY.md](ACCESSIBILITY.md) |

| Layer | Tech |
|---|---|
| Frontend | React 19 + Vite, **shadcn/ui** (base-nova, from TaskFlow) on Base UI, Tailwind CSS 4, Lucide icons, Geist font ([Shared Design System](shared-design/DESIGN.md)), Sonner toasts, Recharts, Redux Toolkit (auth, UI prefs), TanStack Query (server data) |
| Backend | Node.js + Express 5, Zod validation |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT access token (15 min, in memory) + rotating refresh token (httpOnly cookie, hashed in DB); role is re-checked against the DB on every request |
| Realtime | Server-Sent Events: per-user channel (your tokens) + per-organization channel (queue changes, public display) |
| Testing | Playwright end-to-end tests, axe-core accessibility scans, keyboard, reflow and text-spacing checks (`Frontend/e2e`) |
| Accessibility | WCAG 2.2 AA: see [ACCESSIBILITY.md](ACCESSIBILITY.md) |
| Delivery | GitHub Actions → Docker images on GHCR → Docker Compose on the server |
| Design | [Shared Design System](shared-design/DESIGN.md): the TaskFlow design system (shadcn/ui), shared by TaskFlow, PaisaTrack and Qless; Qless changes only colours. [DESIGN.md](DESIGN.md) covers Qless specifics |

## Screenshots

From the **Salon** demo (Luxe & Co. Hair Studio). Regenerate them with `cd Frontend && npm run screenshots`.

| Sign in | Admin dashboard |
|---|---|
| ![Sign-in page](docs/screenshots/desktop-login.png) | ![Admin dashboard: status alert, three numbers, services sorted busiest first](docs/screenshots/desktop-admin-dashboard.png) |
| **Front desk** | **Front desk: issue walk-in token (flyout)** |
| ![Front desk: live queue cards](docs/screenshots/desktop-frontdesk.png) | ![Walk-in token form in a flyout](docs/screenshots/desktop-frontdesk-flyout.png) |
| **Stylist: My queue** | |
| ![Stylist's current client with Complete and Refer actions](docs/screenshots/desktop-stylist-queue.png) | |
| **Customer: book a token** | **Customer: live ticket** |
| ![Book a token filtered to salons](docs/screenshots/desktop-customer-book.png) | ![Customer's live ticket with progress steps](docs/screenshots/desktop-customer-ticket.png) |
| **Admin: staff & roles** | **Waiting-room display** |
| ![Staff list with roles](docs/screenshots/desktop-admin-staff.png) | ![Public display board](docs/screenshots/desktop-display-board.png) |

**Mobile**

| Sign in | Front desk | Walk-in flyout | Menu | Stylist | Admin | Customer ticket |
|---|---|---|---|---|---|---|
| ![Mobile sign-in](docs/screenshots/mobile-login.png) | ![Mobile front desk](docs/screenshots/mobile-frontdesk.png) | ![Mobile walk-in token flyout](docs/screenshots/mobile-frontdesk-flyout.png) | ![Mobile navigation drawer](docs/screenshots/mobile-menu.png) | ![Mobile stylist queue](docs/screenshots/mobile-stylist-queue.png) | ![Mobile admin dashboard](docs/screenshots/mobile-admin-dashboard.png) | ![Mobile customer ticket](docs/screenshots/mobile-customer-ticket.png) |

**Design system:** Qless uses the team's [Shared Design System](shared-design/DESIGN.md), which is TaskFlow's shadcn/ui components with Qless blue as the only change ([readable version](https://claude.ai/artifact/4zUvciXm9VzMEwfAUf1rQ3)). Qless specifics are in [DESIGN.md](DESIGN.md).

## Accessibility

The design targets **WCAG 2.2 AA**:
- **Contrast:** 4.5:1 for text, and 3:1 for controls and chart colors.
- **Keyboard:** visible focus, and a skip link.
- **Forms:** labelled fields with announced errors.
- **Touch:** 44px targets on touch screens.
- **Charts:** text alternatives for every chart.

axe-core runs on every page in CI, in both themes. `e2e/accessibility-extra.spec.js` also automates a keyboard-only flow, reflow at 400% zoom (320px) and WCAG 1.4.12 text spacing. A manual screen reader pass is still tracked in Qless (checklist in [ACCESSIBILITY.md](ACCESSIBILITY.md)).

## Live demo (GitHub Pages)

**https://mossandlichens.github.io/Qless/**

This demo needs no server. The real backend code (`Backend/src`) is bundled into the page, with small browser stand-ins for the database, cookies and live updates (`Frontend/demo`). Each visitor gets their own copy of the demo data, saved in their browser. Queues move by themselves, and open tabs stay in sync. **Reset demo** on the sign-in page starts fresh, and the data reloads every day.

- **Publish or update:** Actions → **Deploy demo** → Run workflow. It builds the demo, runs `npm run test:demo`, then publishes. One-time setup: Settings → Pages → Source: **GitHub Actions**.
- **Run it locally:** `cd Frontend && npm run dev:demo`, then open http://localhost:5174/Qless/
- **Limits:** visitors don't see each other's changes, and nothing is sent anywhere. For a shared, real server use the Docker option below.

## Live demo with a real server (one click, Docker)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/mossandlichens/Qless)

`render.yaml` deploys the root `Dockerfile` as one container. The API also serves the built app. It runs with a free Postgres database. On first start the demo data loads automatically (`SEED_DEMO_IF_EMPTY=true`), so the demo accounts below work straight away. The sign-in page also shows **Try the demo** buttons (Admin, Front desk, Stylist, Customer) that sign in with one click, no password (`DEMO_LOGIN=true`). The simulator keeps the queues moving. Render redeploys on every push to `main`.

- **Sleeps when idle:** free instances sleep after 15 minutes without visitors, so the first visit after a pause takes about a minute.
- **Database expires:** Render's free Postgres expires after 30 days. Upgrade the plan to keep it.

The same image runs anywhere Docker does:

```bash
docker run -p 8080:4000 -e DATABASE_URL=postgresql://… -e JWT_ACCESS_SECRET=… -e JWT_REFRESH_SECRET=… \
  -e COOKIE_SECURE=false -e SEED_DEMO_IF_EMPTY=true ghcr.io/mossandlichens/qless-app:latest
```

## Roles & access

One organization (tenant) per hospital, salon, branch and so on. The industry setting changes the app's wording everywhere (Patient/Doctor/Department ↔ Client/Stylist/Service ↔ Customer/Officer/Counter…).

| Role | Sidebar | Can do |
|---|---|---|
| **Admin** | Dashboard, Front desk, Queues, Find a token, Departments, Staff, Settings | Everything in their organization: services, staff and roles, settings, plus the at-a-glance dashboard |
| **Front desk** | Front desk, Queues, Find a token | Issue walk-in tokens (with priority) and print tickets; call, cancel, re-prioritise or refer in any queue; open the waiting-room display |
| **Provider** (Doctor, Stylist, Technician, Teller…) | My queue | Call next in *their* service only; start, complete, mark missed, add notes, refer elsewhere (e.g. doctor → lab) |
| **Customer** | Book a token, My tokens | See live waits, book, track their position live, get notified, cancel |

Every user also has **My profile** and **Notifications** in the account menu. The public **waiting-room display** (`/display/:organizationId`) needs no sign-in and shows ticket numbers and rooms only.

## Demo accounts

These accounts exist only after loading the demo data (`npm run seed`). **Password for every account: `Qless@2026`**

> ⚠️ Don't load demo data on a real production server. Anyone who reads this README could sign in. For a public demo server it's fine; for real use, create your own admin instead (see *Production* below).

**St. Mary's General Hospital (Healthcare)**

| Role | Name | Email |
|---|---|---|
| Admin | Olivia Bennett | `admin@stmarys.test` |
| Front desk | Grace Mitchell | `frontdesk@stmarys.test` |
| Front desk | Daniel Hughes | `d.hughes@stmarys.test` |
| Doctor – General Medicine, Room 101 | Dr. James Whitaker | `doctor@stmarys.test` |
| Doctor – General Medicine, Room 102 | Dr. Sarah Lindqvist | `s.lindqvist@stmarys.test` |
| Doctor – Cardiology, Room 204 | Dr. Emily Carter | `e.carter@stmarys.test` |
| Doctor – Pediatrics, Room 112 | Dr. Noah Fischer | `n.fischer@stmarys.test` |
| Lab Technician – Laboratory | Hannah Weber | `lab@stmarys.test` |
| Pharmacist – Pharmacy | Lucas Moreau | `pharmacy@stmarys.test` |

**Luxe & Co. Hair Studio (Salon)**: Admin `admin@luxeco.test` · Front desk `frontdesk@luxeco.test` · Stylists `stylist@luxeco.test`, `a.sinclair@luxeco.test` · Barber `r.cole@luxeco.test`

**FixPoint Device Repair (Service centre)**: Admin `admin@fixpoint.test` · Front desk `frontdesk@fixpoint.test` · Technicians `tech@fixpoint.test`, `l.oconnor@fixpoint.test`, `n.jensen@fixpoint.test`

**Northbridge Community Bank (Bank)**: Admin `admin@northbridge.test` · Front desk `frontdesk@northbridge.test` · Tellers `teller@northbridge.test`, `b.clarke@northbridge.test` · Officers `e.lawson@northbridge.test`, `o.fletcher@northbridge.test`

**Customers**: `ethan.brooks@mail.test`, `ava.collins@mail.test`, `mason.reed@mail.test`, `isabella.novak@mail.test`, `oliver.grant@mail.test`, `chloe.dubois@mail.test`, `henry.walsh@mail.test`, `mia.larsen@mail.test`, `lucas.hartley@mail.test`, `amelia.foster@mail.test`

### Try the full flow in 5 minutes
Use two browser windows (one normal, one private) to be signed in as two people at once.
1. **Customer books.** Sign in as `ethan.brooks@mail.test`, open **Book a token**, then choose St. Mary's → General Medicine → **Get token**. Keep the page open: your position updates by itself.
2. **Front desk adds a walk-in.** Sign in as `frontdesk@stmarys.test`. In **Front desk**, press **Issue walk-in token**, choose General Medicine, type a name, turn on **Priority**, then press **Issue token**.
3. **Doctor serves.** Sign in as `doctor@stmarys.test` and press **Call next patient**. The priority walk-in comes first. Then press **Start**, then **Complete**, or **Refer** them to the Laboratory.
4. **Customer is notified.** They see "Almost your turn" at #2 and "It's your turn — Room 101" when called.
5. **Admin watches.** As `admin@stmarys.test`, the **Dashboard** says which departments are busy.
6. **TV screen.** As front desk, press **Open display screen**.

The seed builds a realistic day: 7 days of history, plus today's served, in-service and waiting tokens. **`SIMULATE=true`** keeps queues moving with simulated visitors. It skips any provider seat a real person signed into in the last 2 hours.

## Run locally

Prerequisites: Node 22+. Postgres comes from Docker **or** the embedded one.

```bash
cd Backend && cp .env.example .env && npm install
npm run db:local                        # terminal 1: embedded Postgres 16 (or: docker compose up -d db)
npx prisma migrate dev && npm run seed  # once
npm run dev                             # terminal 2: API on http://localhost:4000
cd ../Frontend && npm install && npm run dev   # terminal 3: http://localhost:5173
```

All-in-one with Docker (built from source): `docker compose up --build`, then `docker compose exec backend npm run seed`, then open http://localhost:8080.

## Tests (Playwright)

```bash
cd Frontend
npx playwright install chromium   # once
npm run test:e2e                  # full suite against http://localhost:5173 (demo data required)
E2E_BASE_URL=https://your-site npm run test:smoke   # read-only checks, safe for production
```

The suite covers sign-in, role-based menus, access control, a front desk walk-in, a doctor calling and serving, a customer booking and cancelling, the public display, and a mobile layout check. It also includes axe-core accessibility scans of every page in both themes, plus keyboard-only, 400% reflow and text-spacing tests. `.mcp.json` registers the **Playwright MCP server**, so Claude Code can drive a browser for exploratory testing too.

## Production (GitHub + Docker)

The pipeline is in `.github/workflows/ci-cd.yml`. It runs **only when started by hand** (Actions tab → CI/CD → **Run workflow**); pushes don't trigger it.

| Step | What happens |
|---|---|
| Tests | Postgres + API + built frontend start in CI → demo data is seeded → **Playwright E2E** runs |
| On `main` (tests green) | Docker images are built and pushed to `ghcr.io/mossandlichens/qless-backend` and `qless-frontend` (tags `latest` and the commit SHA) |
| …and the server is configured | Over SSH, the server pulls the new images and restarts (`docker compose -f docker-compose.prod.yml up -d`). Database migrations run automatically on start |
| …after deploy | A **Playwright smoke test** runs against the live URL |

### One-time server setup
On any Linux server with Docker (a VPS, EC2, a DigitalOcean droplet…):

```bash
sudo mkdir -p /opt/qless && sudo chown $USER /opt/qless && cd /opt/qless
curl -fsSLO https://raw.githubusercontent.com/mossandlichens/Qless/main/.env.production.example
cp .env.production.example .env   # fill in PUBLIC_URL, POSTGRES_PASSWORD, JWT secrets (openssl rand -hex 32)
```

Then, in GitHub → **Settings → Secrets and variables → Actions**:

| Type | Name | Value |
|---|---|---|
| Variable | `DEPLOY_HOST` | Server IP or hostname (setting this turns on auto-deploy) |
| Variable | `DEPLOY_USER` | SSH user that can run `docker` |
| Variable | `DEPLOY_PATH` | `/opt/qless` (optional) |
| Variable | `PUBLIC_URL` | e.g. `https://qless.example.com` (used by the smoke test) |
| Secret | `DEPLOY_SSH_KEY` | Private key whose public key is in the server's `~/.ssh/authorized_keys` |

Push to `main` and watch the **Actions** tab. Put HTTPS in front (Caddy, Nginx + Let's Encrypt, or a load balancer) and keep `COOKIE_SECURE=true`. For a quick plain-HTTP trial, set `COOKIE_SECURE=false`.

**First admin on a real server.** Run this once, then sign in and add services and staff from **Setup**:
```bash
docker compose -f docker-compose.prod.yml exec backend node scripts/create-admin.js \
  --org "City Clinic" --industry HEALTHCARE --name "Alex Morgan" --email alex@cityclinic.com --password 'Choose-a-strong-1'
```
Production refuses to run the demo seed. To load demo data on a *demo* server anyway, run `docker compose -f docker-compose.prod.yml exec -e ALLOW_DEMO_SEED=true backend npm run seed`. This erases all data.

## Project structure

```
Qless/
├── Backend/                 Express API, Prisma schema/migrations/seed, Dockerfile
│   └── src/modules/         auth, organizations, services, staff, tokens, queue, analytics, notifications, public
├── Frontend/                React app, Playwright tests (e2e/), nginx config, Dockerfile
│   ├── demo/                GitHub Pages demo: runs Backend/src in the browser (in-memory store, shims)
│   └── src/
│       ├── design-system/   tokens, AntD theme, terminology, shared components (see DESIGN.md)
│       ├── app/             store, ui slice, navigation (single source for menu + route roles)
│       ├── layouts/         AppLayout (sidebar dashboard), AuthLayout
│       └── features/        auth, profile, customer, frontdesk, provider, queues, admin, notifications, display
├── DESIGN.md                design system reference
├── ACCESSIBILITY.md         WCAG 2.2 AA approach, tests and manual checklist
├── docs/screenshots/        README screenshots (npm run screenshots)
├── Dockerfile               single image: API + built app (Render, one-container hosts)
├── render.yaml              Render blueprint (one-click live demo)
├── docker-compose.yml       local stack (build from source)
├── docker-compose.prod.yml  production stack (GHCR images)
├── .env.production.example  production settings template
├── .mcp.json                Playwright MCP server for Claude Code
└── .github/workflows/       ci-cd.yml (tests, Docker), deploy-demo.yml (GitHub Pages demo), both manual
```

## API summary
| Method | Path | Roles |
|---|---|---|
| POST | `/api/auth/register` · `/login` · `/refresh` · `/logout` | public |
| GET/PATCH | `/api/auth/me` · POST `/api/auth/change-password` | signed in |
| GET | `/api/organizations?industry=&q=` | public |
| GET/PATCH | `/api/organizations/mine` | staff / admin |
| GET · POST · PATCH | `/api/services` | staff (read) · admin |
| GET · POST · PATCH | `/api/staff` | admin |
| POST · GET | `/api/tokens` · `/api/tokens/me` · `/api/tokens/:id` · PATCH `/:id/cancel` | customer |
| GET | `/api/queue/overview` · `/api/queue/tokens` · `/api/queue/:serviceId/manage` | staff (providers: own service) |
| POST | `/api/queue/:serviceId/walk-in` | admin, front desk |
| POST | `/api/queue/:serviceId/call-next` · `/tokens/:id/call` · `/tokens/:id/recall` · `/tokens/:id/transfer` | staff with access to that queue |
| PATCH | `/api/queue/tokens/:id/status` · `/notes` · `/priority` (front desk) | staff with access |
| GET | `/api/analytics/overview` | admin, front desk |
| GET | `/api/notifications` · `/stream` (SSE); PATCH `/read-all` · `/:id/read` | signed in |
| GET | `/api/public/display/:orgId` · `/stream` (SSE) | public |
