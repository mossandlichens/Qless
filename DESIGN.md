# Qless Design System

Qless is built on the team's **[Shared Design System](shared-design/DESIGN.md)**, and its source is **TaskFlow** ([mossandlichens/taskflow-spa](https://github.com/mossandlichens/taskflow-spa), live at https://mossandlichens.github.io/taskflow-spa/). Every component is TaskFlow's own shadcn/ui component (style base-nova) on Base UI, styled with Tailwind CSS and TaskFlow's tokens. **The one difference is colour: Qless's primary is blue.**

This file covers what is specific to Qless: the product components, words and patterns built on top of the shared kit. Readable version of the shared system: https://claude.ai/artifact/4zUvciXm9VzMEwfAUf1rQ3 (private until shared).

```js
import { Button } from '@/components/ui/button';                 // shared kit (TaskFlow)
import { PageHeader, StatusTag, TokenCode, useTerms } from '../../design-system'; // Qless
```

---

## 0. Principles

1. **Understandable at a glance.** A first-time user should know what to do within 5 seconds. Lead with one sentence or number, not a wall of widgets.
2. **Calm under pressure.** Queues are stressful. Use one primary action per area and plain words ("Waiting now", not "Queue depth").
3. **Grey, with one colour.** Like TaskFlow, screens are neutral. Blue marks the main action, token codes and the "Called" state; red only means missed, priority, very busy or delete.
4. **Live by default.** Data updates in real time. The header shows "Live updates on" once; nobody ever needs to refresh.
5. **Industry-neutral.** Never hard-code "patient" or "doctor". Use `useTerms()` so the same screen fits any business.

## Accessibility (WCAG 2.2 AA)

Every rule below is enforced in code and covered by tests. See [ACCESSIBILITY.md](ACCESSIBILITY.md).

- **Contrast:** text ≥ 4.5:1; controls, focus rings and chart colours ≥ 3:1, in both themes. Two colour-only adjustments keep Qless blue at AA: the primary button darkens on hover (TaskFlow lightens its near-black one), and a select's placeholder is a step lighter in dark.
- **Focus:** TaskFlow's ring: a ring-coloured border with a 3px ring at 50%. Never remove it.
- **Landmarks:** a skip link to `#main` comes first. `header`, `nav aria-label="Main"`, `main`.
- **Fields:** use `FormField` (label, red required mark, help, error, all wired with `aria-describedby`); a failed submit focuses the first error (`useForm`).
- **Targets:** ≥ 24px always, and ≥ 44px under `pointer: coarse` (desktop sizes stay TaskFlow's).
- **Charts:** wrap in `figure` with a caption, mark the drawing `aria-hidden`, and add a `.qless-sr-only` data table.
- **Keyboard:** anything clickable is a real `button` or link. For clickable rows and cards, put the link on the title.
- **Layout:** no sideways scroll at 320px; text survives 1.4.12 spacing. Honour `prefers-reduced-motion`.

---

## 1. Foundations

### Where things live
| Path | What |
|---|---|
| `Frontend/src/components/ui/` | The shared kit: TaskFlow's shadcn components plus 13 from the same registry. Don't edit; copy updates from `shared-design/` |
| `Frontend/src/components/` | `theme-menu.jsx` (TaskFlow's), `confirm.jsx` (`useConfirm`), `form-field.jsx` (`FormField`) |
| `Frontend/src/lib/` | `utils.ts` (`cn`), `form.js` (`useForm` with zod) |
| `Frontend/src/index.css` | TaskFlow's `index.css` (Tailwind, tokens, base), primary changed to blue, plus a few Qless helpers |
| `Frontend/src/design-system/` | Qless product components, tokens, icons and words |

### Stack rules
| Concern | Use | Don't |
|---|---|---|
| Components | `@/components/ui/*` | Hand-rolled buttons, inputs, dialogs, or another UI library |
| Colour | Token classes: `bg-primary`, `text-muted-foreground`, `bg-muted`, `border`, `text-destructive` | Hex values or Tailwind palette colours (`text-blue-600`) in feature code |
| Icons | Lucide via `design-system/icons.jsx` (`<ClockIcon aria-hidden />`), 16px in controls | Filled icons, emoji |
| Layout | Tailwind `flex`, `grid`, `gap-2/3/4`, `p-4` | Inline styles for spacing or colour |
| Feedback | `toast` from `sonner`; `useConfirm()` for anything destructive | `alert()`, custom popups |
| Server state | TanStack Query | Copying API data into Redux |
| Client state | Redux Toolkit (`auth`, `ui`: theme and live status) | Component state for global prefs |

### Colour
| Token | Light | Dark |
|---|---|---|
| `--primary` | `#2f54eb` with white text (5.9:1) | `#85a5ff` with dark text (7.6:1), like TaskFlow's light primary in dark |
| Everything else | TaskFlow's neutral tokens, unchanged | TaskFlow's |

The theme is Light, Dark or System (the default), chosen from TaskFlow's outline sun/moon button at the top right. The choice is saved in this browser; `?theme=dark` sets it from a link.

### Logo
<img src="docs/brand/qless-mark.svg" alt="Qless mark" width="48">

The mark is a **Q whose tail is a line of people leaving the queue**: three dots that shrink and fade, on a rounded square with a blue gradient from `#3D63F5` to `#1D39C4`. In the app, `BrandMark` shows it beside "Qless" written as TaskFlow writes its name (18px, weight 600, tight tracking).

| Asset | File | Use |
|---|---|---|
| Mark (SVG) | `docs/brand/qless-mark.svg` · `Frontend/public/favicon.svg` | Favicon, app icon |
| In-app | `BrandMark` (`size`, `showName`, `inverted` for blue grounds) | Header, sign-in, display board |
| Logo + wordmark | `docs/brand/qless-logo.png` · `qless-logo-dark.png` | README, slides, documents |
| Touch icon | `Frontend/public/apple-touch-icon.png` | iOS home screen |

### Type and space
TaskFlow's: Geist, 14px body, 500 for titles, labels and buttons. Page titles are 18/500 (`PageHeader`), card titles 16/500 (14/500 in small cards), big dashboard numbers `text-3xl font-semibold tabular-nums`. Page padding `p-4`, `gap-4` between cards, `gap-2` between controls.

---

## 2. Semantic mappings

### Token status (one badge and one icon, everywhere)
| Status | Badge | Icon | Meaning |
|---|---|---|---|
| `WAITING` | secondary | Clock | In the queue |
| `CALLED` | default (blue) | Megaphone | Asked to proceed |
| `SERVING` | outline | RefreshCw | Being served now |
| `COMPLETED` | secondary | CircleCheck | Visit finished |
| `CANCELLED` | outline | Ban | No longer needed |
| `NO_SHOW` | destructive | CircleAlert | Didn't respond when called |
| `TRANSFERRED` | outline | ArrowLeftRight | Referred to another service |

Render with `<StatusTag status={token.status} />`; never build a status badge by hand. Others: `<SourceTag>` (outline), `<PriorityTag>` (destructive with a flag), `<RoleTag>` (Administrator is default, others secondary), `<LoadTag>` (Calm secondary, Busy outline, Very busy destructive).

### Roles
| Role | Label | Home |
|---|---|---|
| `ADMIN` | Administrator | `/app/overview` |
| `RECEPTIONIST` | Front desk | `/app/front-desk` |
| `PROVIDER` | industry term or job title | `/app/my-queue` |
| `CUSTOMER` | Customer | `/app/book` |

### Industry terminology (`terminology.js`)
Qless serves any queue-based business, so **never hard-code "patient", "doctor" or "department"**. Use `const terms = useTerms()` (staff) or `termsFor(industry)` (anywhere else):

| key | Healthcare | Salon | Service centre | Bank | Public office |
|---|---|---|---|---|---|
| `customer` | Patient | Client | Customer | Customer | Citizen |
| `provider` | Doctor | Stylist | Technician | Officer | Officer |
| `service` | Department | Service | Service | Counter | Counter |
| `room` | Room | Chair | Bench | Window | Counter |
| `visit` | Consultation | Appointment | Job | Transaction | Request |

Each key also has a plural. To add an industry, add an entry to `INDUSTRIES` (and the Prisma `Industry` enum).

---

## 3. Components

| Component | Built from | Purpose |
|---|---|---|
| `PageHeader` | — | Page title, subtitle, actions on the right |
| `StatCard` | Card (sm) | KPI tile: label, number, one footnote (`footerTone="error"` turns it red) |
| `SectionTabs` | Tabs | Switch views inside a page |
| `HowItWorks` | Card (sm) | Dismissible 3-step guide for first-time users |
| `StatusTag`, `SourceTag`, `PriorityTag`, `RoleTag`, `LoadTag`, `ToneTag` | Badge (+ Tooltip) | Semantic badges |
| `TokenCode` | — | Ticket number, semibold tabular digits in primary (`muted` for black) |
| `LiveBadge` | — | Pulsing "Live updates on" |
| `UserAvatar`, `PersonCell` | Avatar | Initials on a stable colour; avatar + name + subtitle |
| `EmptyState` | Empty | Dashed box saying what will appear and what to do |
| `Loading` | Spinner | Full-area loading |
| `BrandMark` | — | Logo |
| `FormField` + `useForm` | Field | Labelled field with required mark, help and error; zod validation |
| `useConfirm()` | AlertDialog | `await confirm({ title, description, confirmLabel, destructive })` |
| `ThemeMenu` | DropdownMenu + Tooltip | TaskFlow's Light / Dark / System button |

Feature building blocks: `features/queues/TokenActions` (the right actions for a token and role), `TokenDrawer` (details in a Sheet), `TransferModal` (Dialog), `features/frontdesk/ServiceQueueCard`, `TicketModal` (printable ticket Dialog).

---

## 4. Patterns

**Layout.** TaskFlow's header (`border-b px-4 py-3`): the app name on the left; live status, the bell, the theme button and the account menu on the right, all outline or ghost icon buttons. A side navigation sits under it on desktop (items 32px, `rounded-md`, `bg-muted font-medium` when active); below 1024px it opens as a Sheet from an outline menu button. Content has `p-4`.

**Page anatomy.** `PageHeader`, an optional `HowItWorks`, up to four `StatCard`s, then cards. One primary button per section.

**Tables.** A shadcn Table inside a Card, filters above (Tabs or Select plus a search Input with a search icon). Low-priority columns get `hidden md:table-cell`. Row actions on the right: one outline button plus a ghost "More actions" dropdown.

**Forms.** `FormField` for every field; required fields show the red asterisk, optional ones nothing. Create and edit happen in a right-side Sheet with Cancel (outline) and Save (default) in the footer.

**Destructive actions.** `useConfirm()` with `destructive: true`. The title names the item, the description says what happens, and the button repeats the verb ("Cancel token", "Disable"). Prefer deactivating over deleting.

**Feedback.** `toast.success/error` (Sonner) for command results. Live events arrive as toasts too; "It's your turn" stays until dismissed. Skeletons while loading; `EmptyState` when there's nothing.

**Notifications.** Customers hear about their own tokens. Staff get alerts that need action: providers when a priority or referred person joins their queue, the front desk when someone misses their turn.

**Real time.** SSE events invalidate TanStack Query keys (`queue`, `tokens`, `analytics`, `notifications`). Polling is only a slow safety net.

**Navigation & access.** `app/navigation.jsx` is the single source for nav items, route guards and role home pages. Backend routes enforce the same roles with `authorize()`.

---

## 5. Do & don't

| Do | Don't |
|---|---|
| Use the shared components as they are | Restyle them per page or add another UI library |
| Change only colour tokens | Change sizes, corners, shadows or type |
| One primary button per section | Two primary buttons side by side |
| Confirm destructive actions with `useConfirm` | Cancel or disable on a single click |
| Write labels a newcomer understands | Use jargon ("Overview KPIs", "SLA") |
| Pair icon-only buttons with a tooltip or `aria-label` | Rely on colour alone |

## 6. Adding a new screen

1. Add a nav entry in `app/navigation.jsx` and the page to `PAGES` in `App.jsx`.
2. Start with `<PageHeader title subtitle extra />`; build the rest from `@/components/ui`.
3. Read labels with `useTerms()`; use token classes for colour.
4. Fetch with TanStack Query under a key the live updates already invalidate.
5. Handle loading (Skeleton), empty (`EmptyState`) and error (`toast.error`).
6. Check it next to TaskFlow, in light and dark, at 320px wide, and with the keyboard only.
7. Add a Playwright test for the main action (`Frontend/e2e`).
