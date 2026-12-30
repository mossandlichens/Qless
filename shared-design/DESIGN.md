# Shared Design System

The one design system for every project on the team: **TaskFlow**, **PaisaTrack** and **Qless**, and whatever comes next.

**The source is TaskFlow.** This is the TaskFlow design system: shadcn/ui, style base-nova, colour neutral, with five colour values changed for contrast. Every project uses its components, sizes, spacing, corners, shadows, states, type, icons and words exactly as they are. **The only thing a project may change is its colours.**

| | |
|---|---|
| Source | [TaskFlow prototype](https://claude.ai/artifact/JHAfMfGzh38TPwbUxT88Uq) (Claude Design), design system by Shakthi |
| Readable version | [Shared Design System artifact](https://claude.ai/artifact/4zUvciXm9VzMEwfAUf1rQ3) |
| Files | `shared-design/` in the Qless repository (see section 11) |
| Version | 2.0, 30 December 2026 |

**For designers:** read sections 1 to 9. **For developers:** also read 10 to 12.

---

## 1. The rules

- Take every colour, size, corner and shadow from a token. If nothing fits, use the closest one.
- Keep shadcn's token names. Code written for shadcn then works everywhere.
- Start from a shadcn component before drawing anything new. Add no sizes or components of your own.
- Design and check every screen in both themes.
- A project changes colour tokens only. Everything else in this file is the same in every project.

## 2. Themes

There are two themes, light and dark, with the same token names in both. Components never name a theme's colour; they use the token, and the theme supplies the value.

- In designs, set `data-theme="light"` or `data-theme="dark"` on the root element.
- In shadcn apps, add the class `dark` to `<html>`.
- People choose Light, Dark or System (TaskFlow) or Light and Dark (Qless).

---

## 3. Colour

### TaskFlow's tokens (the default)
Values are `oklch`. These are TaskFlow's, and any project that sets no colours of its own uses them.

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | Page |
| `foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Text and icons. At 10% it draws the hairline around cards, dialogs and menus. Also the tooltip fill |
| `card` | `oklch(1 0 0)` | `oklch(0.205 0 0)` | Cards |
| `popover` | `oklch(1 0 0)` | `oklch(0.205 0 0)` | Dialogs, menus, select lists, toasts |
| `primary` | `oklch(0.205 0 0)` | `oklch(0.922 0 0)` | The one main button in a view, High badge |
| `primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` | Text on primary |
| `secondary` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Secondary badges and counts |
| `muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Hover fill for outline and ghost buttons; at 50% columns and dialog footers |
| `muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` | Descriptions, dates, placeholders on background, card and popover. On solid muted use foreground |
| `accent` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` | Focused menu item, drop target |
| `destructive` | `oklch(0.49 0.2 27.325)` | `oklch(0.83 0.1 22.216)` | Errors, overdue, delete. Always beside a word or icon |
| `border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` | Dividers, decorative outlines, **outline buttons** |
| `input` | `oklch(0.64 0 0)` | `oklch(1 0 0 / 35%)` | Borders of inputs, text areas and selects |
| `ring` | `oklch(0.556 0 0)` | `oklch(0.556 0 0)` | Focus border, with a 3px ring of the same colour at 50% |

`destructive` (both themes), `input` (both themes) and `ring` (light) are darker, or lighter in dark, than shadcn's own values, so they meet WCAG AA. Keep them if shadcn is updated.

### Project colours

| Project | What it changes |
|---|---|
| TaskFlow | Nothing: neutral, as above |
| Qless | `primary` and `ring` → blue `#2F54EB` (text in dark `#85A5FF`); page ground `#F4F6FB`; status colours for token states (green, gold, purple, red, cyan) on tinted badges; selected nav item on a light blue fill |
| PaisaTrack | Set by the PaisaTrack team. Add a row here |

When you change a colour, keep the pairing (`primary` with `primary-foreground`) and the contrast: text ≥ 4.5:1, field borders and focus rings ≥ 3:1.

---

## 4. Type

Geist is the only typeface (SIL Open Font License, files in `fonts/`). Most text is 14px. Hierarchy comes from weight and colour more than size: **500** for titles, labels and buttons, **400** for the rest, and **600** only for the app name.

| Style | Size / line | Weight | Use | Tailwind |
|---|---|---|---|---|
| `app-title` | 18 / 28 | 600, tracking −0.025em | The app name in the header | `text-lg font-semibold tracking-tight` |
| `dialog-title` | 16 / 24 | 500 | Dialog, card and column titles | `text-base font-medium` |
| `task-title` | 14 / 20 | 500 | Item titles, field labels, buttons | `text-sm font-medium` |
| `body-text` | 14 / 20 | 400 | Descriptions, field values, menu items | `text-sm` |
| `phone-field` | 16 / 24 | 400 | Field values below 768px, so phones don't zoom in | `text-base md:text-sm` |
| `badge-text` | 12 / 16 | 500 | Badges and due dates | `text-xs font-medium` |
| `hint-text` | 12 / 16 | 400 | Tooltips and menu group labels | `text-xs` |

## 5. Space, corners and shadows

**Space.** Everything sits on a 4px step (`spacing` = 0.25rem). Use `spacing-2` (8) between controls, `spacing-3` (12) inside and between cards, and `spacing-4` (16) around the page and between columns.

| Step | px | Use |
|---|---|---|
| `spacing-0.5` | 2 | Between a title and its description |
| `spacing-1` | 4 | Inside badges, menus and card headers |
| `spacing-1.5` | 6 | Between an icon and its label |
| `spacing-2` | 8 | Between controls; between a label and its field |
| `spacing-2.5` | 10 | Side padding of buttons and fields |
| `spacing-3` | 12 | Card and column padding; between cards |
| `spacing-4` | 16 | Page and dialog padding; between columns |
| `spacing-5` | 20 | Between fields in a form; badge height |
| `spacing-7` | 28 | Small icon button |
| `spacing-8` | 32 | Height of buttons, fields and selects |
| `spacing-9` | 36 | Large button |

**Corners.** Buttons and fields use `radius-lg`. Cards, columns and dialogs use `radius-xl`. Badges use `radius-4xl`.

| Token | px | Use |
|---|---|---|
| `radius-sm` | 6 | Keyboard hints |
| `radius-md` | 8 | Menu items, tooltips, small icon buttons |
| `radius-lg` | 10 | Buttons, fields, selects, menus |
| `radius-xl` | 14 | Cards, columns, dialogs |
| `radius-4xl` | 26 | Badges |

**Shadows.** Surfaces are separated by a hairline of `foreground` at 10%, not by shadow. Shadows are only for things that float: `shadow-md` for menus and select lists, `shadow-lg` for a dragged card. Dialogs use the hairline only.

---

## 6. Components

These are TaskFlow's shadcn components and the exact look of each. `components.css` has them as plain CSS.

### Button
| Variant | Look | Use |
|---|---|---|
| `default` | Solid `primary`, `primary-foreground` text; hover: primary at 80% | The one main action in a view |
| `outline` | `border` outline on `background`; hover: `muted` fill. Text does not change colour | Cancel, secondary actions |
| `ghost` | No border; hover: `muted` fill | Clear filters, row and toolbar actions |
| `destructive` | `destructive` at 10% fill (20% in dark) with `destructive` text; hover 20% (30%) | Delete, inside a confirmation |
| `link` | Text only | Links in sentences |

Sizes: default 32 high, 10px side padding; `lg` 36; `icon` 32 × 32; `icon-sm` 28 × 28 with `radius-md`. Label 14/500, icon 16px with a 6px gap. Pressed: moves down 1px.

### Input, Textarea, Select
32 high (textarea at least 64 and grows with its text, no drag handle), 10px side padding, `radius-lg`, `input` border, transparent fill (dark: `input` at 30%). No colour change on hover. Placeholder in `muted-foreground`. Select shows a `muted-foreground` chevron; its list is a menu, and the chosen option has a check on the right.

### Field
A label (14/500) above the control, 8px between them. Description and error text sit under the control: description in `muted-foreground`, error in `destructive`. Fields in a form are 16–20px apart.

### Badge
20 high, 8px side padding, `radius-4xl`, 12/500 text, no outline. `default` is primary, `secondary` is grey, `outline` has a `border` line. Optional 12px icon with a 4px gap.

### Card
`radius-xl`, `card` fill, hairline ring, no shadow, **no header bar or divider**. Header (title, description, action) and content share the card's padding: 12px for small cards, 16px for default. Title 14/500 (small) or 16/500. A clickable card turns `muted` at 50% on hover.

### Dialog and Alert Dialog
`popover` fill, `radius-xl`, hairline ring, 16px padding, 16px gap. Title 16/500, description in `muted-foreground`. Overlay: black at 10% with a 4px blur behind. **Footer:** a band across the bottom with a `border` line on top and `muted` at 50%, buttons right-aligned 8px apart (on phones, stacked full width, main action on top). Close: an `icon-sm` ghost button 8px from the top right. Alert dialogs have no icon; the title says what will happen. Max width 24rem for alerts.

### Dropdown Menu and Select list
`popover` fill, `radius-lg`, 4px padding, hairline ring plus `shadow-md`. Items 6px/4px padding, `radius-md`, `accent` on hover or focus, a 16px check on the right for the chosen one.

### Tooltip
`foreground` fill with `background` text, 12px, 6 × 12px padding, `radius-md`. On every icon-only button.

### Toast (Sonner)
`popover` fill, `border` line, `radius` (10), 16px padding, 13px medium text, shadow `0 4px 12px rgb(0 0 0 / .1)`, 356px wide. Short messages after a save or delete.

### Separator
A 1px `border` line.

## 7. States

| State | Rule |
|---|---|
| Hover | A `muted` fill, or the component's own colour at 80% |
| Keyboard focus | A `ring` border with a 3px ring of `ring` at 50% around it. Never remove it |
| Pressed | Buttons move down 1px |
| Error | A `destructive` border and a 3px `destructive` ring at 20%, with the message under the field |
| Disabled | 50% opacity |
| Empty | A dashed `border` box, 24 × 12px padding, `radius-lg`, centred `muted-foreground` text that says what will appear |
| Motion | 100–150ms fades. With reduced motion on, nothing moves |

## 8. Words

- Sentence case everywhere: "New task", not "New Task".
- Start buttons with a verb and repeat it in the confirmation: "Delete task".
- Say what happened and what to do: "Task saved. Your current filters are hiding it."
- No exclamation marks and no emoji.

## 9. Icons

Icons come from **Lucide** (`lucide-react`). They are 16px with a 2px stroke, and 12px inside a badge or beside a date. They take the colour of the text around them. An icon-only button needs an `aria-label` and a Tooltip.

---

## 10. Patterns TaskFlow doesn't have yet

TaskFlow is a single board, so a few things other projects need are not in it. Build them from shadcn's own components with the tokens above, and add them here when you do:

| Need | Use | Look |
|---|---|---|
| Side navigation | shadcn Sidebar | Items 32 high, `radius-md`, 8px padding, 16px icon, 8px gap; the active item medium weight on a fill |
| Page title | — | 24/32, weight 500, with a 14px `muted-foreground` line under it |
| Switching views | shadcn Tabs | A `muted` track with 3px padding; the active item on `background` with `shadow-sm` |
| Data tables | shadcn Table | Plain 40px header row in 14/500, `border` lines between rows, `muted` hover, 8px cell padding |
| On/off settings | shadcn Switch | 32 × 18 track, `primary` when on, `input` when off |
| Big numbers | — | 28px or larger, weight 600 is allowed here, tabular digits |

## 11. Files

| File | For |
|---|---|
| `DESIGN.md` | This reference |
| `tokens.json` | TaskFlow's tokens, unchanged. Each `name` is the CSS variable `--name` |
| `tokens.css` | The same tokens as CSS variables, plus the Geist `@font-face` rules |
| `components.css` | TaskFlow's components as plain CSS (class `tf` on the page) |
| `fonts/` | Geist (latin, latin-ext) and its licence |
| `antd-theme.js` | The components as an Ant Design theme: `sharedAntdTheme({ dark, algorithm, colors })` |
| `antd-overrides.css` | The parts AntD tokens can't reach: destructive tint, headerless cards, dialog footer band, hairline menus, toasts, focus ring |

## 12. Using it in code

**shadcn/ui apps (TaskFlow, new projects).** Add components with the shadcn CLI (style `base-nova`, base colour `neutral`). Put `tokens.css` in the app stylesheet; leave out the numbered `spacing-` tokens, because Tailwind makes those from `spacing`. Change only colour variables.

**Ant Design apps (Qless).** Use `sharedAntdTheme` in `ConfigProvider` with your colours, load `antd-overrides.css` unlayered after AntD, add the Geist `@font-face` rules, and use Lucide icons through a wrapper that sizes them at 1em with a 2px stroke. Give AntD's own controls Lucide icons through `ConfigProvider` (select chevron and check, dialog and drawer close). Qless does all of this in `Frontend/src/design-system/` and `Frontend/src/index.css`.

**Designs and prototypes.** Load `tokens.css` and `components.css`, and wrap the page in `class="tf"`.

### Checklist for a new screen
1. Every colour, size, corner and shadow comes from a token.
2. One `default` (primary) button in the view; Cancel is `outline`; delete is `destructive`.
3. Text is 12, 14, 16 or 18 (24 for a page title); weights 400 and 500.
4. Lucide icons, 16px in controls, labelled when icon-only.
5. Empty, loading and error states are designed.
6. Checked in light and dark, at 320px wide, and with the keyboard only.

### Change log
| Version | Date | Change |
|---|---|---|
| 2.0 | 30 Dec 2026 | TaskFlow is now the source, unchanged: its tokens, component CSS and rules. Projects change colours only. Added exact component specs, the Ant Design overrides and section 10 |
| 1.0 | 30 Dec 2026 | First shared version |
