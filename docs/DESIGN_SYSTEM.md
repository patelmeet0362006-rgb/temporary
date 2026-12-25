# RetailIQ Design System — Burgundy & Champagne

Approved brand direction for all 17 pages. Light theme by default.

Slogan: **Every sale. Every shelf. One pulse.**

## 1. Color

| Role | Token | Hex | Used for |
| --- | --- | --- | --- |
| Warm White (canvas) | `--color-canvas` | `#FAF8F4` | App background, landing paper, auth canvas |
| Surface | `--color-surface` | `#FFFFFF` | Cards, tables, drawers, inputs |
| Surface muted | `--color-surface-muted` | `#FBF8F3` | Table headers, footers, quiet panels |
| Rail | `--color-rail` | `#F2ECE2` | Segmented control track, skeleton base |
| Line | `--color-line` | `#E8DDD0` | Card borders, dividers |
| Line strong | `--color-line-strong` | `#D6C7AE` | Input borders, secondary button borders |
| Deep Burgundy | `--color-burgundy` / `--color-ink` | `#7D2435` | Headings, numbers, sidebar rail, selected states, brand buttons |
| Burgundy hover | `--color-burgundy-hover` / `--color-ink-hover` | `#641B2A` | Hover/pressed burgundy |
| Burgundy deep | `--color-burgundy-deep` | `#561622` | Gradients, overlays, dark anchors |
| Burgundy soft / border | `--color-burgundy-soft` / `--color-burgundy-border` | `#F8EAEC` / `#EBCBD0` | Subtle burgundy tints |
| Coral Red | `--color-coral` | `#E64B55` | Accent dots, highlights, markers, focus-adjacent details |
| Coral fill | `--color-coral-deep` | `#C73A45` | **Primary buttons/actions** (white label, ≥ 4.5:1 contrast) |
| Coral hover / press | `--color-coral-press` | `#B02F39` | Hover/pressed primary action |
| Coral soft / border | `--color-coral-soft` / `--color-coral-border` | `#FDECEC` / `#F6C6C9` | Selected cards (e.g. "Sellable" condition), soft highlights |
| Champagne | `--color-champagne` | `#E9D8B8` | Selected nav pill, hero mark bars, champagne gradient band, chart ticks |
| Champagne hover | `--color-champagne-hover` | `#DFCBA4` | Hover on champagne surfaces |
| Champagne soft / border | `--color-champagne-soft` / `--color-champagne-border` | `#F7EFE1` / `#E2D1B2` | AI surfaces, empty-state icon tiles, notices, rule lines |
| Champagne ink | `--color-champagne-ink` | `#6B5220` | Text/icons on champagne, AI accent text, AI button fill |
| Champagne deep | `--color-champagne-deep` | `#B08D4F` | Expense bars/series in charts, small accents |

Reading text scale (warm neutrals): `--color-ink-soft` `#4A3B3F` (body), `--color-ink-muted` `#6E5C60` (secondary), `--color-ink-faint` `#A39396` (placeholder). On burgundy surfaces: `--color-on-ink` `#FFFFFF`, `--color-on-ink-muted` `#E9D2D6`.

Status colors (functional, reserved for state — not decoration):

| State | Text | Soft | Border |
| --- | --- | --- | --- |
| Positive | `#1F6B4A` (`positive`) | `#F0F7F2` | `#C4E3D0` |
| Warning | `#8A5A12` (`warning`) | `#FBF3E4` | `#EFD9AF` |
| Danger | `#A62E37` (`danger`) | `#FCEEEF` | `#F3C6C9` |

Rules
- Never introduce a new hue per page. Everything derives from the tokens in `src/index.css` (`@theme`).
- Coral fill (`coral-deep`) is for the **primary action** of a screen; burgundy fill is for strong secondary/brand actions; champagne fill marks AI/highlight actions.
- Every color pairing used for text meets WCAG AA (coral fill #C73A45 on white text = 5.0:1; burgundy on warm white > 8:1; champagne-ink on champagne-soft > 6:1).
- The landing page keeps its own `.hp` token scope (`src/components/landing/landing.css`) mapped 1:1 to this palette.

## 2. Typography

- **Headings / display**: Plus Jakarta Sans (weights 500–800), tight tracking (`-0.02em` to `-0.03em`), used via `font-[var(--font-display)]` or the base `h1–h4` rule.
- **Body, forms, tables, figures**: Inter (400–700), `font-sans`. Figures use `tabular-nums` (`font-[var(--font-mono)]` resolves to Inter) so columns of numbers align.
- Only these two families are loaded (Google Fonts link in `index.html`).
- Body text 13–14px with relaxed leading; minimum 11px only for uppercase micro labels, never for paragraphs.

## 3. Shape, depth, spacing

- Radii: `--radius-control: 8px` (buttons/inputs), `--radius-card: 12px`, `--radius-panel: 16px`.
- Shadows: `--shadow-card` (resting), `--shadow-lift`, `--shadow-panel` (drawers/modals), `--shadow-coral` (primary CTA glow). All tinted burgundy, never neutral black.
- Spacing: Tailwind scale; cards `p-4 sm:p-5`; section gap `space-y-5`; page paddings `px-4 sm:px-6 py-5 sm:py-6`.
- Layout priority: flexbox first, grid for KPI strips / two-column workspaces / tables. No floats, no absolute positioning except decorative accents and overlays.
- Full-bleed page headers: title (24px semibold burgundy) + one-line subtitle, actions right-aligned on `sm+`.

## 4. Signature elements

1. **Burgundy ledger spine (sidebar)** — deep burgundy rail with faint champagne ledger grid, champagne uppercase section labels, and a champagne pill for the active item (burgundy text + burgundy dot; AI item swaps the dot/icon to coral). Mobile drawer slides in with the same surface.
2. **Champagne rule** — `.rule-champagne` utility and gradient hairlines under the top bar / CTA band.
3. **Barcode mark** — burgundy tile with five champagne bars (landing nav/hero/footer) and the Ledger Pulse product mark (champagne tile on dark surfaces, burgundy tile on light) with a champagne/coral decision node.
4. **Counter Rhythm** — the landing hero's Scan → Bill → Shelf → Insight stage and the "Every sale. Every shelf. One pulse." beat.

## 5. Components (`src/components/ui`)

| Component | Notes |
| --- | --- |
| `Button` | Variants: `primary` (coral fill), `brand` (burgundy fill), `accent` (champagne), `secondary`, `ai` (bronze), `danger`, `ghost`, `inverted`. Sizes sm/md/lg. Hover lifts 1px, active presses 0.985 scale; disabled blocks motion. |
| `Card` | White surface + champagne-neutral border + card shadow. |
| `SummaryStrip` | Hairline-divided KPI strip; tones default/positive/warning/danger/accent/ai. |
| `SegmentedControl` | Sliding white pill on a rail; spring 520/40/0.7; icon-only mode with `aria-label`. |
| `StatusLabel` | Icon + text for success/warning/danger/neutral. |
| `ConfirmDialog` | Animated modal (MotionDialog) with danger/primary confirm, focus trap, Escape, scroll lock. |
| `EmptyState` / `ErrorState` / `SuccessBanner` / `ReadOnlyRoleBanner` / `DrawerShell` | `StateFeedback.tsx`; `PageChrome.tsx` re-exports them so pages have one source of truth. |
| `LoadingStates` | `ListSkeleton`, `PanelSkeleton`, `InlineLoading` for pages without bespoke skeletons. |
| `RetailIQLogo` / `RetailIQMark` | Ledger Pulse brand mark; `variant="dark"` for burgundy surfaces. |

Tables share `TABLE_HEAD_ROW_CLASS`, `AI_TABLE_HEAD_ROW_CLASS`, `TABLE_BODY_CLASS`, `TABLE_ROW_HOVER_CLASS` from `DataTable.tsx`. AI surfaces use champagne tokens (`AI_TABLE_HEAD_ROW_CLASS`, champagne-soft cards, champagne-ink text) to stay visually separated from real business records.

## 6. Motion system

Motion library: `motion` (Framer Motion successor) through `MotionProvider` (`LazyMotion` + `domAnimation` + `MotionConfig reducedMotion="user"`). CSS keyframes are used only for brand intro/landing loops and the skeleton shimmer.

| Motion | Spec |
| --- | --- |
| Easing | Enter/settle: `cubic-bezier(0.22, 1, 0.36, 1)`; playful pops (qty tick, confirmation check): `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| Page transition | `PageTransition`: fade + 6px rise, 180ms. No exit animation so navigation feels instant. |
| Cards / sections | `Reveal`: 14px rise + fade on scroll into view, 340ms, stagger ≤ 80ms total, `once`. |
| KPI numbers | `AnimatedNumber`: counts to value in ≤ 550ms, re-runs on value change; renders final value immediately for reduced motion. |
| Charts | Chart.js easeOutQuart 550–600ms + fade/rise wrapper; respects reduced motion. |
| Drawers | `MotionDrawer`: panel slides 100% → 0 in 240ms, backdrop fades 160ms, exit mirrors enter, focus trap. |
| Modals | `MotionDialog`: fade + 0.98 scale + 6px rise in 200ms. |
| Dropdowns / toggles | `SegmentedControl` spring pill. |
| POS cart | Row enter fade/rise 180ms, exit slide 14px; quantity tick pops 1.35 → 1. |
| Bill confirmation | Card enters, coral→champagne→positive rule sweeps, check "stamps" with spring, stock rows stagger 40ms. |
| Banners | `SuccessBanner` fades/slides in 220ms. |
| Scanner | Coral scan beam sweeps continuously inside the camera frame (paused with reduced motion). |
| Landing | Brand bar rise, hero stagger, slogan beat, CounterStage rhythm timeline, whileInView reveals; all guarded by `prefers-reduced-motion`. |

Guidelines
- Animations never block input, billing, or navigation; no animation exceeds ~600ms except ambient landing loops.
- Reduced motion: `MotionConfig reducedMotion="user"` disables transform/layout animations for `m.*`; CSS blocks guard custom keyframes; `AnimatedNumber` and chart `animation` flags check `useReducedMotion()`.
- No decorative animation on every element — motion is reserved for entrances, state changes, and feedback.

## 7. Accessibility

- Focus is always visible: global `:focus-visible` outline in coral-deep on light surfaces; `outline-champagne` on burgundy surfaces.
- Overlays trap focus, close on Escape, restore focus to the trigger, and lock background scroll (`useFocusTrap`, `useEscapeKey`).
- All icon-only buttons have `aria-label`; stateful controls expose `aria-pressed`, `aria-expanded`, `aria-current="page"`.
- Validation errors are announced with `role="alert"` and linked via `aria-invalid`.
- Color is never the only status signal — every status has an icon and label.
- Contrast: body 4.5:1+, large headings 3:1+, UI boundaries 3:1+ against adjacent surfaces.

## 8. Page inventory (17)

Public: Landing `/`, Login `/login`, Sign Up `/signup`, Forgot Password `/forgot-password`.
Workspace: Dashboard `/dashboard`, Product Management `/products`, Inventory Management `/inventory`, Customer Management `/customers`, POS Billing `/pos`, Sales Returns `/sales-returns`, Supplier Management `/suppliers`, Purchase Management `/purchases`, Purchase Returns `/purchase-returns`, Expense Management `/expenses`, Sales Reports `/reports`, AI Insights `/ai-insights`, Settings `/settings`.
