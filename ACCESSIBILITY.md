# Accessibility

Qless targets **WCAG 2.2 level AA**.

| Requirement | How Qless meets it | Checked by |
|---|---|---|
| Text contrast ≥ 4.5:1 (1.4.3) | TaskFlow's tokens already darken `destructive`, `input` and `ring` for AA. Qless blue is `#2f54eb` with white text (5.9:1) in light and `#85a5ff` with dark text in dark; the primary button darkens on hover, and a select placeholder is a step lighter in dark. Badges use shadcn's variants. | axe `color-contrast` on every page, light and dark |
| Non-text contrast ≥ 3:1 (1.4.11) | Field borders use TaskFlow's `input` token (`oklch(0.64 0 0)`), focus uses the `ring` token, chart bars use the primary blue | Token values in `Frontend/src/index.css` |
| Visible focus (2.4.7, 2.4.11) | TaskFlow's focus on every control: a `ring`-coloured border with a 3px ring at 50% | `accessibility-extra.spec.js` (focus ring) |
| Skip link (2.4.1) | "Skip to main content" is the first Tab stop and moves focus to `#main`. Pages have `header`, `nav`, `main` and `aside` landmarks. | `accessibility-extra.spec.js` (keyboard flow) |
| Labels and errors (1.3.1, 3.3.1, 3.3.2, 4.1.3) | Every field has a visible label or an `aria-label`. `FormField` sets `aria-invalid`, `aria-required` and `aria-describedby`. A failed submit focuses the first invalid field, and server errors use `role="alert"`. | axe `label`, and the "form errors are announced" test |
| Target size (2.5.8, plus 44px on touch) | At least 24px everywhere. On touch screens (`pointer: coarse`), buttons, inputs, menu items, tabs and pagination are ≥ 44px. | axe `target-size`, and the 44px test on a phone viewport |
| Text alternatives (1.1.1) | The chart has a caption plus a screen-reader-only data table with the same numbers. Decorative icons and avatars are hidden from assistive tech. | axe; code review |
| Keyboard (2.1.1) | Clickable rows and cards expose a real link or button (the ticket code opens the details; the service name opens the queue). Dialogs trap focus and close with Escape. | Keyboard-only flow test |
| Reflow (1.4.10) | No sideways scrolling at 320px, which is 1280px at 400% zoom. Data tables scroll inside their own container. | Reflow tests on sign-in, dashboard, front desk, provider and customer pages |
| Text spacing (1.4.12) | No clipped text with WCAG's spacing overrides applied | Text-spacing tests |
| Motion (2.3.3) | `prefers-reduced-motion` stops spinners, pulses and transitions | CSS |
| Link purpose (1.4.1) | Links inside sentences are underlined | axe `link-in-text-block` |

## Automated tests

```bash
cd Frontend
npx playwright test e2e/accessibility.spec.js        # axe-core: every page, light + dark
npx playwright test e2e/accessibility-extra.spec.js  # keyboard only, 400% reflow, text spacing
```

Both are part of `npm run test:e2e`, locally and in the (manual) CI workflow.

## Manual screen reader pass (tracked)

Automated tools catch about a third of issues. This checklist is still to be done by a person. Track it as a GitHub issue in this repository: copy this list into an issue titled **"Manual screen reader pass"**.

- [ ] **VoiceOver + Safari (macOS):** sign in, issue a walk-in, call/start/complete as a provider, book and track as a customer
- [ ] **NVDA + Firefox (Windows):** the same flows
- [ ] **VoiceOver (iOS):** customer booking and live tracking on a phone
- [ ] **TalkBack (Android):** customer booking and live tracking on a phone
- [ ] **Live updates:** confirm "It's your turn" and other notifications are announced
- [ ] **Dialogs and drawers:** confirm the ticket dialog, refer dialog and staff drawer are announced and return focus when closed
- [ ] **Waiting-room display:** confirm called tickets can be followed with a screen reader

## Reporting a problem

Open an issue describing the page, what you tried, the assistive technology and browser you used, and what happened.
