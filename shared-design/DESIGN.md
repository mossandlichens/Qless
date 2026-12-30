# Shared Design System

One look and feel for every project on the team: **TaskFlow**, **PaisaTrack** and **Qless**, and whatever comes next.

It is the TaskFlow design system (shadcn/ui, style base-nova, neutral) written down so any project can follow it, whatever its component library. Each project keeps its **own brand colour**. Everything else is shared: the typeface, sizes, spacing, corners, shadows, states, icons and words.

| | |
|---|---|
| Source | [TaskFlow prototype](https://claude.ai/artifact/JHAfMfGzh38TPwbUxT88Uq) (Claude Design) |
| Readable version | [Shared Design System artifact](https://claude.ai/artifact/4zUvciXm9VzMEwfAUf1rQ3) |
| Files | `shared-design/` in the Qless repository: this file, `tokens.css`, `antd-theme.js`, `fonts/` |
| Version | 1.0, 30 December 2026 |

**For designers:** read sections 1 to 6. **For developers:** also read 7 and 8.

---

## 1. Principles

1. **Grey interface, one colour.** The interface is neutral. The brand colour marks the one main action in a view, the selected item and links. Nothing else is coloured unless it carries meaning (status, error).
2. **Weight before size.** Most text is 14px. Hierarchy comes from weight and colour more than size.
3. **Hairlines, not shadows.** Surfaces are told apart by a 1px hairline. Only things that float get a shadow.
4. **One step: 4px.** Every size, gap and padding is a multiple of 4px.
5. **Both themes, always.** Design and check every screen in light and dark. Components use tokens and never name a theme's colour.
6. **Accessible by default.** WCAG 2.2 AA: text ≥ 4.5:1, controls and focus rings ≥ 3:1, keyboard focus always visible.

---

## 2. Colour

### Shared neutrals (all projects)
Token names follow shadcn, so code written for shadcn works unchanged. Values are `oklch`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | Page |
| `foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Text and icons. At 10% it is the hairline around cards, dialogs and menus |
| `card` / `popover` | `oklch(1 0 0)` | `oklch(0.205 0 0)` | Cards; dialogs, menus, toasts |
| `secondary` / `muted` / `accent` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Quiet fills, hover, selected menu item |
| `muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` | Secondary text on background, card, popover. On solid `muted` use `foreground` |
| `border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` | Dividers, decorative outlines |
| `input` | `oklch(0.64 0 0)` | `oklch(1 0 0 / 35%)` | Borders of anything you type in or pick from (≥ 3:1) |
| `ring` | `oklch(0.556 0 0)` | `oklch(0.556 0 0)` | Focus ring, unless a project sets its brand colour as the ring |
| `destructive` | `oklch(0.49 0.2 27.325)` | `oklch(0.83 0.1 22.216)` | Errors, overdue, delete. Always beside a word or icon |

Five values are darker (or lighter in dark) than shadcn's own, so they meet WCAG AA: `destructive` (both themes), `input` (both themes) and `ring` (light). Keep them if shadcn is updated.

### Project colours (each project sets its own)

| Project | `primary` (light) | `primary` (dark) | Notes |
|---|---|---|---|
| TaskFlow | `oklch(0.205 0 0)` (near black) | `oklch(0.922 0 0)` | Fully neutral |
| Qless | `#2F54EB` (blue) | `#2F54EB` buttons, `#85A5FF` text | Also keeps its status colours (success green, warning gold, info blue) and page ground `#F4F6FB` |
| PaisaTrack | set by the PaisaTrack team | | Add a row here |

Rules for any project colour:
- `primary` text on white must reach 4.5:1, and white text on `primary` must reach 4.5:1.
- Pair each background with its own text token: `primary` with `primary-foreground`, `card` with `card-foreground`.
- Status colours (success, warning, info) are allowed only for status, and always with a word or icon.

---

## 3. Type

**Geist** is the only typeface (SIL Open Font License, files in `fonts/`). Self-host it; don't load it from a third party.

| Style | Size / line | Weight | Use | Tailwind |
|---|---|---|---|---|
| App name | 18 / 28 | 600 | The product name in the header | `text-lg font-semibold` |
| Page title | 24 / 32 | 500 | One per page | `text-2xl font-medium` |
| Section / dialog title | 16 / 24 | 500 | Card, dialog and column titles | `text-base font-medium` |
| Label | 14 / 20 | 500 | Field labels, buttons, item titles | `text-sm font-medium` |
| Body | 14 / 20 | 400 | Descriptions, field values, menu items | `text-sm` |
| Phone field | 16 / 24 | 400 | Field values below 768px, so phones don't zoom in | `text-base md:text-sm` |
| Badge | 12 / 16 | 500 | Badges, due dates, times | `text-xs font-medium` |
| Hint | 12 / 16 | 400 | Tooltips, menu group labels, help text | `text-xs` |

- Weights are 400 and 500. Use 600 only for the app name and for **big numbers** on dashboards (stat values, ticket codes). Never 700.
- Sizes are 12, 14, 16, 18 and 24 only. Big numbers on dashboards may be 28 or larger.
- Use tabular digits (`font-variant-numeric: tabular-nums`) for numbers that update or line up.

---

## 4. Space, corners and shadows

### Spacing: 4px steps
| Step | px | Use |
|---|---|---|
| 0.5 | 2 | Between a title and its description |
| 1 | 4 | Inside badges, menus, card headers |
| 1.5 | 6 | Between an icon and its label |
| 2 | 8 | Between controls; between a label and its field |
| 2.5 | 10 | Side padding of buttons and fields |
| 3 | 12 | Card padding (compact), between cards in a list |
| 4 | 16 | Page padding on phones, card and dialog padding, between columns and grid items |
| 5 | 20 | Between fields in a form; badge height |
| 6 | 24 | Page padding on desktop, between page sections |
| 8 | 32 | Button, field and select height |
| 9 | 36 | Large button |

### Corners
| Token | px | Use |
|---|---|---|
| `radius-sm` | 6 | Keyboard hints, tiny chips |
| `radius-md` | 8 | Menu items, tooltips, small icon buttons, nav items |
| `radius-lg` | 10 | **Buttons, fields, selects**, menus |
| `radius-xl` | 14 | **Cards, columns, dialogs, drawers** |
| `radius-4xl` | 26 (pill) | **Badges and tags** |

### Shadows
Surfaces are separated by a hairline (`foreground` at 10%), not by shadow.

| Token | Value | Use |
|---|---|---|
| `shadow-md` | `0 4px 6px -1px rgb(0 0 0 / .1), 0 2px 4px -2px rgb(0 0 0 / .1)` | Menus, select lists, popovers |
| `shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / .1), 0 4px 6px -4px rgb(0 0 0 / .1)` | Dialogs, drawers, a card being dragged |

---

## 5. Components and states

### Buttons
| Variant | Looks like | Use |
|---|---|---|
| Default (primary) | Solid `primary` | The one main action in a view |
| Outline | `input` border, `background` fill | Secondary actions, Cancel |
| Ghost | No border, `muted` fill on hover | Toolbar and row actions, Clear filters |
| Destructive | Solid `destructive` | Delete, only inside a confirmation |
| Link | Text in `primary` | Navigation inside sentences |

Height 32 (large 36, small icon 28), padding 10, radius 10, label 14/500, icon 16px with a 6px gap. Start every button with a verb and repeat it in the confirmation ("Delete task").

### Fields
Height 32, padding 10, radius 10, `input` border. The label sits above (14/500) with 8px between. Help or error text sits under the field (12px). Required fields show a red asterisk. Optional fields get no marker.

### Badges and tags
Pill, 20px tall, 8px side padding, 12/500 text, an optional 12px icon. Status is never colour alone: always a word, usually an icon too.

### Cards, dialogs, drawers
Radius 14, 1px hairline, no shadow (cards), padding 16 (12 for compact cards), title 16/500. Dialogs and drawers float, so they get `shadow-lg`. A dialog's footer holds Cancel (outline) on the left of the main action.

### States
| State | Rule |
|---|---|
| Hover | A `muted` fill, or the component's own colour at 80–90% |
| Keyboard focus | A solid 2px ring (≥ 3:1) with a soft 3px halo of the ring colour at about 30–50%. Never remove it |
| Pressed | Buttons move down 1px |
| Error | `destructive` border and ring, and the message under the field |
| Disabled | 50% opacity |
| Loading | Skeletons in the shape of the content; a spinner only inside a button |
| Empty | Say what will appear here, and give the next step |
| Motion | 100–150ms fades. With reduced motion on, nothing moves |

---

## 6. Icons and words

### Icons
- **Lucide** only (`lucide-react`), line style, **2px stroke**.
- **16px** in buttons, menus and fields; **12px** inside a badge or next to a date. Otherwise they match the text size.
- Icons take the colour of the text around them.
- An icon-only button needs an `aria-label` and a tooltip. Decorative icons are `aria-hidden`.
- No emoji, no filled or two-tone icon sets.

### Words
- **Sentence case** everywhere: "New task", not "New Task".
- Buttons start with a verb. Confirmations repeat it: "Delete task" / "Delete task?".
- Say what happened and what to do next: "Task saved. Your current filters are hiding it."
- No exclamation marks, no emoji, no internal jargon ("Waiting now", not "Queue depth").

### Logos
Each project has its own mark or none. TaskFlow writes its name in Geist 600. Qless uses its Q mark beside the name in Geist 600.

---

## 7. Using it in code

### Projects on shadcn/ui and Tailwind (TaskFlow)
1. Add components with the shadcn CLI (style `base-nova`, base colour `neutral`).
2. Paste `tokens.css` into the app stylesheet. It defines every token as a CSS variable, in `:root` (light) and `.dark`.
3. Override `--primary`, `--primary-foreground` and optionally `--ring` with your project colour.
4. Style with token classes: `bg-card`, `text-muted-foreground`, `rounded-lg`, `p-3`. No raw colours.

### Projects on Ant Design (Qless)
1. Copy `fonts/` and the two `@font-face` rules from `tokens.css`.
2. Spread `sharedAntdTokens` from `antd-theme.js` into your `ConfigProvider` theme, then set your brand colour on top:
   ```js
   import { sharedAntdTokens, sharedAntdComponents } from './antd-theme';
   const theme = {
     token: { ...sharedAntdTokens, colorPrimary: '#2F54EB' },
     components: sharedAntdComponents,
   };
   ```
3. Use Lucide icons through one small wrapper that makes each icon `1em` wide with a 2px stroke, so icons follow the font size like AntD's did. Qless's wrapper is `Frontend/src/design-system/icons.jsx`.
4. Add the pressed and focus rules from section 5 to your global CSS (Qless: `Frontend/src/index.css`).

### Mapping between libraries
| Shared name | shadcn | Ant Design token |
|---|---|---|
| Body size 14 | `text-sm` | `fontSize: 14` |
| Control height 32 / 36 / 28 | `h-8` / `h-9` / `h-7` | `controlHeight` / `controlHeightLG` / `controlHeightSM` |
| `radius-lg` 10 | `rounded-lg` | `borderRadius` |
| `radius-xl` 14 | `rounded-xl` | `borderRadiusLG` |
| `radius-md` 8 | `rounded-md` | `borderRadiusSM` |
| Title weight 500 | `font-medium` | `fontWeightStrong: 500` |
| `shadow-md` / `shadow-lg` | `shadow-md` / `shadow-lg` | `boxShadowSecondary` / `boxShadow` |
| Motion 100 / 150ms | `duration-100` / `duration-150` | `motionDurationFast` / `motionDurationMid` |

---

## 8. Changing this system

- This file is the reference. If a project needs something new, add it here first (a short pull request), then build it.
- Don't add colours, sizes or components of your own in a project. If nothing fits, use the closest token.
- Keep shadcn's token names, so shadcn code and docs keep working.
- Record each change in the log below.

### Checklist for a new screen
1. Every colour, size, corner and shadow comes from a token.
2. One main (primary) button in the view.
3. Text is 12/14/16/18/24, weights 400/500.
4. Icons are Lucide, 16px in controls, with labels for icon-only buttons.
5. Loading, empty and error states are designed.
6. Checked in light and dark, at 320px wide, and with the keyboard only.

### Change log
| Version | Date | Change |
|---|---|---|
| 1.0 | 30 Dec 2026 | First shared version, taken from the TaskFlow prototype. Adds page title 24, page padding 24 on desktop, 600 for big numbers, and the Ant Design mapping. Qless adopted it. |
