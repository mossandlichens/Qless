# Qless Design System

The Qless UI is built on **Ant Design v6** with a thin layer of product tokens, shared components and conventions. The goal is that any new screen looks like it was always part of the product, for any industry, in light or dark mode.

Everything lives in `Frontend/src/design-system/` and is imported from one place:

```js
import { PageHeader, StatCard, StatusTag, TokenCode, useTerms, brand } from '../../design-system';
```

Qless follows the team's **[Shared Design System](shared-design/DESIGN.md)**, whose source is the **TaskFlow design system** (shadcn/ui base-nova). Every component looks and behaves as it does in TaskFlow; Qless changes only colours (blue primary and focus ring, the `#F4F6FB` page ground, status tones). AntD is themed to match shadcn in `design-system/theme.js`, and `index.css` finishes what tokens can't reach.

| Component | Shared (TaskFlow) look in Qless |
|---|---|
| Button | `type="primary"` = shadcn default (one per view); default AntD button = shadcn outline (light border, grey hover, text keeps its colour); `type="text"` = ghost; `danger` = destructive red tint, never solid red |
| Field | 32px, `radius-lg`, grey `input` border, no hover change; focus = blue border + 3px blue ring at 50% |
| Card | Hairline ring, no header bar or divider, title 16/500 in the card padding (16px) |
| Dialog / Drawer | Hairline ring, blurred 10% overlay, footer on a muted band with a top line; confirm dialogs have no icon; close button top right |
| Menu / Select list | 4px padding, hairline + shadow-md, items `radius-md`, grey on hover, check on the chosen option |
| Badge / Tag | Pill, 20px, 12/500, no outline; Qless tones keep their tinted colours |
| Tooltip / Toast | Near-black tooltip 12px; toasts are white cards with a hairline, 13px medium text |
| Alert | White card with a hairline; the coloured icon carries the tone |
| Empty state | Dashed box with muted text |

This file covers what is specific to Qless.

The same system is also published as a Claude Design System for reuse in future work: https://claude.ai/artifact/DyDdgBLv8Z9ryY9n1LvCFB (private to the owner until shared).

---

## 0. Principles

1. **Understandable at a glance.** A first-time user should know what to do within 5 seconds. Lead with one sentence or number, not a wall of widgets.
2. **Calm under pressure.** Queues are stressful. Use generous spacing, one primary action per area, and plain words ("Waiting now", not "Queue depth").
3. **Status at a glance.** Every token state has one color and one line icon, used the same way everywhere.
4. **Live by default.** Data updates in real time. Show the Live indicator once (in the header) and never ask users to refresh.
5. **Industry-neutral.** Never hard-code "patient" or "doctor". Use `useTerms()` so the same screen fits any business.
6. **Light first.** The app always starts in light mode. Dark mode is an opt-in preference.

---

## Accessibility (WCAG 2.2 AA)

Every rule below is enforced in code and covered by tests. See [ACCESSIBILITY.md](ACCESSIBILITY.md).

- **Contrast:** text ≥ 4.5:1; controls, focus rings and chart colors ≥ 3:1, in both themes. Use `semanticText` (or AntD `color*Text` tokens) for words, and fills only for icons and borders. Tags always go through `ToneTag` (`tones` palette), never AntD preset colors, which fall below 4.5:1.
- **Focus:** a 2px `focusRing` outline with a 2px offset. Never set `outline: none`.
- **Landmarks:** a skip link to `#main` comes first. Use `header`, `nav aria-label="Main"`, `main`, `aside`.
- **Fields:** every input has a visible label or an `aria-label`. Errors are linked through `aria-describedby`, and a failed submit focuses the first error.
- **Targets:** ≥ 24px always, and ≥ 44px under `pointer: coarse`.
- **Charts:** wrap in `figure` with a caption, mark the drawing `aria-hidden`, and add a `.qless-sr-only` data table.
- **Keyboard:** anything clickable must be a real `button` or `Link`. For clickable rows and cards, expose a link or button inside them.
- **Layout:** no sideways scroll at 320px; text survives 1.4.12 spacing.
- **Motion:** honor `prefers-reduced-motion`.

## 1. Foundations

### Logo
<img src="docs/brand/qless-mark.svg" alt="Qless mark" width="48">

The mark is a **Q whose tail is a line of people leaving the queue**: three dots that shrink and fade. It sits on a rounded square (radius 9 on 32) with a blue gradient from `#3D63F5` to `brand.primaryDark` (`#1D39C4`).

| Asset | File | Use |
|---|---|---|
| Mark (SVG) | `docs/brand/qless-mark.svg` · `Frontend/public/favicon.svg` | Favicon, app icon, anywhere square |
| In-app | `BrandMark` component (`size`, `showName`, `inverted`: white tile + blue Q for blue grounds) | Sidebar, header, sign-in, display board |
| Logo + wordmark | `docs/brand/qless-logo.png` (light) · `qless-logo-dark.png` (dark) | README, slides, documents |
| Touch icon | `Frontend/public/apple-touch-icon.png` (180px, square) | iOS home screen |

The wordmark is "Qless" in Geist 600. Keep the mark at least 16px, with clear space of a quarter of its size, and don't recolor or rotate it.

### Stack rules
| Concern | Use | Don't |
|---|---|---|
| Components | AntD (`Card`, `Table`, `Form`, `Drawer`, `Modal`…) | Hand-rolled buttons, inputs, modals |
| Color | `theme.useToken()` (`token.colorPrimary`, `token.colorSuccessBg`…) or `tokens.js` | Hex values or Tailwind color classes in feature code |
| Icons | Lucide, through `design-system/icons.jsx` (`<ClockIcon />`): 1em, 2px stroke, 16px in buttons, menus and fields | `@ant-design/icons` or `lucide-react` imported directly, filled icons, emoji |
| Layout | AntD `Row/Col/Flex`, or Tailwind layout utilities (`flex`, `gap-*`, `grid`) | Tailwind preflight (disabled) or Tailwind for color |
| Server state | TanStack Query | Copying API data into Redux |
| Client state | Redux Toolkit (`auth`, `ui`) | Component-local state for global prefs |

CSS layers are ordered `theme, base, antd, components, utilities`, so Tailwind utilities can adjust layout without fighting AntD.

### Tokens (`tokens.js` → `theme.js`)
| Token | Value | Use |
|---|---|---|
| `brand.primary` | `#2F54EB` | Primary actions, links, focus, selected nav |
| `brand.accent` | `#006D75` | Live/streaming highlights, secondary chart series (6.1:1) |
| `brand.success / warning / error / info` | `#237804` / `#AD6800` / `#CF1322` / `#0958D9` | Fills and icons; use `semanticText` for words |
| `radius.sm / md / lg / xl / pill` | 6 / 8 / 10 / 14 / 26 | Keyboard hints / menu items, tooltips / buttons, fields / cards, dialogs / badges |
| `space(n)` | n × 4px | All spacing |
| `shadow.md / lg` | shadcn scale | Menus / dialogs and drawers only |
| `layout.siderWidth` | 248 | Sidebar |
| `layout.headerHeight` | 64 | Top bar |
| `layout.pagePadding` | 24 (16 on phones) | Content padding |
| `layout.contentMaxWidth` | 1440 | Max content width |
| `font.family` | Geist (self-hosted, `src/assets/fonts`) | All UI text |
| `font.mono` | Geist 600, tabular digits | Ticket codes (`TokenCode`) |

`getTheme(mode)` returns the AntD `ConfigProvider` theme for `light` or `dark`. It sets the global tokens and the component tokens for Layout, Menu, Card, Table, Button, Tag and Segmented. Dark mode switches AntD's algorithm. Because components read colors via tokens, they need no changes.

### Typography
- Page title: 24/32, weight 500 (inside `PageHeader`)
- Card and dialog titles: 16, weight 500
- Body and labels: 14 (labels and buttons 500); badges and hints 12
- Weights are 400 and 500; 600 only for the app name, stat values and ticket codes
- Ticket codes: always `<TokenCode>`, sizes `sm 15 / md 20 / lg 40 / xl 72`

### Spacing
A 4px base: 4, 8, 12, 16, 24 and 32. Use 8px between controls, 16px grid gutters (`<Row gutter={[16, 16]}>`) and card padding, 24px around the page and between sections, and 12px inside compact rows.

---

## 2. Semantic mappings

### Token status (one color + one icon, everywhere)
| Status | Tag color | Icon | Meaning |
|---|---|---|---|
| `WAITING` | blue | Clock | In the queue |
| `CALLED` | gold | Megaphone | Asked to proceed |
| `SERVING` | purple | RefreshCw | Being served now |
| `COMPLETED` | green | CircleCheck | Visit finished |
| `CANCELLED` | neutral | Ban | No longer needed |
| `NO_SHOW` | red | CircleAlert | Didn't respond when called |
| `TRANSFERRED` | cyan | ArrowLeftRight | Referred to another service |

Render with `<StatusTag status={token.status} />`. Never build a status tag by hand.

Other tags: `<SourceTag source>` (Online / Walk-in / Referral), `<PriorityTag priority>`, and `<RoleTag role title?>`.

### Roles
| Role | Label | Color | Home |
|---|---|---|---|
| `ADMIN` | Administrator | magenta | `/app/overview` |
| `RECEPTIONIST` | Front desk | blue | `/app/front-desk` |
| `PROVIDER` | industry term or job title | green | `/app/my-queue` |
| `CUSTOMER` | Customer | default | `/app/book` |

### Industry terminology (`terminology.js`)
Qless serves any queue-based business, so **never hard-code “patient”, “doctor” or “department”**. Use `const terms = useTerms()` (staff) or `termsFor(industry)` (anywhere else):

| key | Healthcare | Salon | Service centre | Bank | Public office |
|---|---|---|---|---|---|
| `customer` | Patient | Client | Customer | Customer | Citizen |
| `provider` | Doctor | Stylist | Technician | Officer | Officer |
| `service` | Department | Service | Service | Counter | Counter |
| `room` | Room | Chair | Bench | Window | Counter |
| `visit` | Consultation | Appointment | Job | Transaction | Request |

Each key also has a plural (`customers`, `providers`, `services`). To add an industry, add an entry to `INDUSTRIES` (and the Prisma `Industry` enum). Every screen picks it up.

---

## 3. Components

| Component | Purpose | Key props |
|---|---|---|
| `PageHeader` | Every page's title block | `icon`, `title`, `subtitle`, `extra` (actions) |
| `StatCard` | KPI tile | `title`, `value`, `suffix`, `icon`, `tone` (primary/success/warning/error/info), `footer`, `loading` |
| `StatusTag`, `SourceTag`, `PriorityTag`, `RoleTag` | Semantic tags | see above |
| `TokenCode` | Ticket number | `code`, `size`, `color` |
| `LiveBadge` | Pulsing “Live” indicator | `text` |
| `UserAvatar` | Initials avatar with a stable color | `name`, `size` |
| `PersonCell` | Avatar + name + subtitle | `name`, `subtitle`, `size` |
| `EmptyState` | Empty data with a next step | `title`, `description`, `action` |
| `HowItWorks` | Dismissible 3-step guide at the top of a page for first-time users | `id` (remembers dismissal), `steps: [{ title, text }]` |
| `queueLoad(minutes)` | Turns an estimated wait into Calm / Busy / Very busy with a tag color | returns `{ level, label, color }` |
| `BrandMark` | Logo | `size`, `showName`, `inverted` |
| `formatMinutes`, `timeAgo`, `formatTime` | Consistent formatting | — |

Feature-level building blocks you can reuse:
- `features/queues/TokenActions`: the correct actions for a token, given its status and the viewer's role
- `features/queues/TokenDrawer`: full token details with a timeline
- `features/queues/TransferModal`: refer a customer to another service
- `features/frontdesk/ServiceQueueCard`: compact live queue card
- `features/frontdesk/TicketModal`: printable ticket

---

## 4. Patterns

**Page anatomy.** `PageHeader` (big title + one-line plain subtitle, actions on the right, no icon tile), then an optional `HowItWorks` guide, then a row of up to **four** `StatCard`s, then content cards. A stat card is a label, one number (or a short word) and at most one footnote; color the footnote with `footerTone` when it says good or bad. Use one primary button per section. If a page needs more than three numbers, it is two pages.

**Dashboards.** Open with a single status `Alert` that answers "is anything wrong?" (success when all is calm). Follow it with three numbers, then lists sorted by what needs attention first (e.g. busiest queue first, with `queueLoad` tags). Use one simple chart at most, below the fold, titled in plain words.

**Navigation.** One flat sidebar list: daily screens, a divider, then setup (admins only). Keep it to the screens each role uses daily (customers 2, providers 1, front desk 3, admins ≤ 7). The sidebar footer holds the Light/Dark switch and the account button (profile, notifications, sign out). A slim top bar on desktop holds live status and the notification bell, top right where people look for them. Switching views inside a page uses `SectionTabs` (the same pill control as filters), and on/off settings in tables use a `Switch` column, never a one-item menu.

**Tables.** Wrap them in `Card styles={{ body: { padding: 0 } }}`, with a filter bar on top (`Input` search + `Select`/`Segmented`). Clicking a row opens a `Drawer` with details. Put row actions right-aligned: one visible button plus an `EllipsisVerticalIcon` dropdown. Always set `scroll={{ x: 'max-content' }}` and `responsive` breakpoints on lower-priority columns.

**Forms.** Use `layout="vertical"`. Required fields show the red asterisk (set globally in `ConfigProvider`); optional fields get no marker. Put a line-icon `prefix` on identity fields. Validate on the client with the same rules as the server (see `passwordRules`). Create and edit happen in a `Drawer` with Cancel/Save in the footer.

**Destructive actions.** Confirm with `modal.confirm` (or `Popconfirm` for inline actions). The dialog names the item and the consequence (no icon), Cancel is an outline button, and the confirm button is `danger` (a red tint) and repeats the verb. Prefer deactivating over deleting.

**Feedback.** Use `message.success/error` for command results, and `notification` for real-time events (`TOKEN_CALLED` stays until dismissed). Use skeletons while loading. `EmptyState` always says what will appear or what to do next.

**Notifications.** Customers hear about their own tokens. Staff get a few alerts that need action: providers when a priority or referred person joins their queue, the front desk when someone misses their turn.

**Real time.** The top bar shows one `<LiveBadge />`; don't repeat it on every page. SSE events invalidate TanStack Query keys (`queue`, `tokens`, `analytics`, `notifications`). Polling is only a slow safety net, and users never need to refresh.

**Navigation & access.** `app/navigation.jsx` is the single source for sidebar items, route guards and role home pages. Add a page there, then add a `PAGES` entry in `App.jsx`. Backend routes enforce the same roles with `authorize()`.

**Responsive.** At `lg` and up, the sidebar is always shown. Below `lg`, a slim top bar (menu, logo, bell, avatar) opens it as a drawer. Grids collapse via `Col` breakpoints, and the page has no horizontal scroll at 375px.

**Accessibility.** Icon-only buttons need an `aria-label` or a `Tooltip`. Interactive non-buttons get `role="button"`, `tabIndex` and Enter handling. Status is never conveyed by color alone: every tag pairs an icon with a label.

---

## 5. Do & don't

| Do | Don't |
|---|---|
| Use one primary button per card or section | Put two primary buttons side by side |
| Confirm destructive actions with a modal that names the item | Cancel or disable on a single click |
| Use AntD components and theme tokens for color | Use Tailwind color classes or raw hex in feature code |
| Show skeletons while loading, and an `EmptyState` with a next step | Leave a blank area or a bare "No data" |
| Write labels a newcomer understands ("Find a token", "Waiting now") | Use internal jargon ("Overview KPIs", "Queue depth", "SLA") |
| Pair every icon-only button with a tooltip or `aria-label` | Rely on color alone to convey status |

## 6. Adding a new screen (checklist)
1. Add a nav entry (key, path, label fn, line icon, roles) in `app/navigation.jsx`.
2. Add the page to `PAGES` in `App.jsx` (it's lazy-loaded automatically).
3. Start with `<PageHeader icon title subtitle extra />`.
4. Read labels with `useTerms()`; read colors with `theme.useToken()`.
5. Fetch with TanStack Query under a key that the live updates already invalidate.
6. Handle loading (Skeleton), empty (`EmptyState`) and error (`message.error`) states.
7. Check it at 375px wide. Could a first-time user act within 5 seconds?
8. Add a Playwright test for the main action (`Frontend/e2e`).
