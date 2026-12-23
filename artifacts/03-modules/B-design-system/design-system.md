# Design system

Status: accepted

Visual language for flow previews and for the app UI: **Concept 1 “Xưởng”** — warm paper, ink actions, one chàm (indigo) accent. Follows the locked **P-frontend-style** bullet: Tailwind CSS 4. It does not choose a stack row. Feature HTML composes the `ds-*` classes in [`theme.css`](theme.css) and does not add a color, a type size, a radius, or a one-off class.

**One vocabulary, two files.** `theme.css` (preview) and `src/globals.css` (app) use the **same token names and values** (`background`, `foreground`, `card`, `sunk`, `cham`, …). When one changes, change the other and re-sync (see Changelog). `theme.css` is the only source for the previews: a Tailwind CSS 4 stylesheet with `@import "tailwindcss"`, a `:root` / `.dark` variable block (mirrors `globals.css`), one `@theme inline` mapping, and `@layer components`. The app uses shadcn/base-ui primitives plus the same tokens; `ds-*` classes are the preview-side names for the same patterns.

## Tokens

Color tokens are CSS variables with a light and a dark value (`.dark` on `<html>`). Use the Tailwind utility on the right; never a raw hex or a default palette step (no `teal-*`, `violet-*`, `sky-*`, …).

| Token | Utility | Light | Dark | Use |
|-------|---------|-------|------|-----|
| `--background` | `bg-background` | `#fbfaf8` | `#141312` | Page paper |
| `--sunk` | `bg-sunk` | `#f4f2ee` | `#100f0e` | Rail, wells, selected cells |
| `--card` | `bg-card` | `#ffffff` | `#1b1a18` | Cards, dialogs, popovers, inputs |
| `--border` | `border-border` | `#e8e5df` | `#2c2a27` | Primary border |
| `--line-subtle` | `border-line-subtle` | `#f1eee9` | `#242220` | Hairlines, table rows |
| `--foreground` | `text-foreground` | `#1a1917` | `#eeebe5` | Main text (ink) |
| `--ink-soft` | `text-ink-soft` | `#45423d` | `#cfcac1` | Secondary strong text |
| `--muted-foreground` | `text-muted-foreground` | `#77736b` | `#9c978e` | Secondary text |
| `--faint` | `text-faint` | `#a8a39a` | `#6e6a63` | Group labels, placeholders |
| `--primary` | `bg-primary` | `#1a1917` | `#eeebe5` | Primary button = ink |
| `--primary-foreground` | `text-primary-foreground` | `#fbfaf8` | `#141312` | Text on ink |
| `--cham` | `text-cham` `bg-cham` `border-cham` | `#2f4fa2` | `#8fa6ee` | Chàm — the only accent: selection, links, count badge, focus |
| `--cham-soft` | `bg-cham-soft` | `#edf1fb` | `#1f2638` | Chàm tint (info badge, active row) |
| `--ring` | `ring-ring` | `#2f4fa2` | `#8fa6ee` | Focus ring (chàm) |
| `--success` | `text-success` | `#2f7a4f` | `#7cc49a` | Success |
| `--success-soft` | `bg-success-soft` | `#eaf3ec` | `#1b2a21` |  |
| `--warning` | `text-warning` | `#9a5b00` | `#e3b060` | Warning |
| `--warning-soft` | `bg-warning-soft` | `#fbf1de` | `#2e2516` |  |
| `--destructive` | `text-destructive` | `#b13a2f` | `#f08a7e` | Error, delete |
| `--destructive-soft` | `bg-destructive-soft` | `#fbe9e6` | `#33201d` |  |
| `--neutral` | `text-neutral` | `#6f6a62` | `#a39e95` | Neutral status |
| `--neutral-soft` | `bg-neutral-soft` | `#f1efeb` | `#262422` |  |

App-only aliases kept for shadcn compatibility (present in both files so values match, not used by previews): `secondary-foreground`, `accent-foreground`, `destructive-foreground`, `sidebar*`, `chart-1…5`, `shadow-soft`, `shadow-elevated`, `gradient-brand`.

**Fonts** — Inter (UI, 13px base, `font-sans`), **Newsreader** (serif: display titles, greeting, big numbers — `font-serif`), JetBrains Mono (codes, ids, paths — `font-mono`). Loaded from Google Fonts in previews.

**Radius** — `--radius: 0.75rem`; `rounded-sm` 4px (`radius − 8px`), `rounded-md` 8px (`− 4px`), `rounded-lg` 12px, `rounded-xl` 16px. Sheet/phone frames use 14px / 28px literals.

**Elevation** — `shadow-e1` `0 1px 2px rgb(26 25 23 / .06)` (cards, buttons, inputs) · `shadow-e2` (menus, popovers) · `shadow-e3` (dialogs).

Spacing steps (use `ds-gap-2xs` … `ds-gap-md` or matching Tailwind gap): **2xs** label→control, **xs** between buttons, **sm** between fields / dialog header→body, **md** dialog padding and table cell padding (`ds-th` / `ds-td` horizontal `px-4`, vertical `py-2`).

**Icons** — Lucide (the app uses `lucide-react`), stroke 1.75, 16px (`ds-icon`); rail icons 20px at stroke 1.5. Inline SVG snippets in [`icon-glyphs.md`](icon-glyphs.md).

## Components

| Class | Use |
|-------|-----|
| `ds-logo` / `ds-logo__mark` / `ds-logo__wordmark` | App mark — ink tile with a serif “B” |
| `ds-kicker` / `ds-display` / `ds-title` / `ds-heading` / `ds-body` / `ds-subheading` / `ds-caption` / `ds-mono` | Type scale: kicker 11.5px caps · display serif 30 · title serif 22 · heading 15 semibold · body 13 · mono 12 |
| `ds-page` | Page shell (paper background) |
| `ds-banner` | Locked pipeline banner (ink) |
| `ds-meta` | Feature id, node, operation |
| `ds-topbar` | Title / toolbar row; `ds-topbar--app` = app top bar (breadcrumb `ds-crumb` + actions) |
| `ds-main` | Centered content width |
| `ds-card` / `ds-panel` | Surfaces |
| `ds-form` / `ds-field` / `ds-label` / `ds-input` / `ds-select` / `ds-textarea` / `ds-check` | Forms; inputs 38px, chàm focus ring |
| `ds-combobox` + `__control` / `__value` / `__placeholder` / `__input` / `__panel` / `__filter` / `__filter-input` / `__list` / `__option` / `__empty` | Filterable dropdown (long lists) |
| `ds-hint` / `ds-error` | Field help and validation |
| `ds-spinner` + `--sm` / `--lg` + `--on-ink` / `--neutral` | Inline progress ring; `--on-ink` on primary (ink) buttons |
| `ds-btn--loading` | Primary (or danger) submit while saving: spinner + label (e.g. **Đang lưu…**), `disabled`, `aria-busy="true"` |
| `ds-busy` / `ds-busy__overlay` / `ds-busy__message` / `ds-busy__hint` | Block dialog or card body during create/save; disable fields under overlay |
| `ds-btn` + `--sm` (28px) / default (32px) / `--lg` (40px) + `--primary` / `--outline` / `--ghost` / `--accent` / `--danger` | `--primary` ink (one per view) · `--outline` bordered paper (secondary; was `--ghost` before 2026-12-07) · `--ghost` transparent (toolbars) · `--accent` chàm (rare) · `--danger` quiet red text; `rounded-md`; form `ds-form-actions`; list `ds-toolbar-actions` |
| `ds-kbd` | Keyboard hint inside buttons and footers (`A`, `R`, `J`, `K`, `/`) |
| `ds-icon-btn` | Icon-only control; pointer; disabled = not-allowed |
| `ds-row-actions` | Row action cell: one action inline, 2+ in `ds-menu` only |
| `ds-menu` / `__panel` / `__item` | More-vert overflow; `--danger` destructive |
| `ds-icon` | Lucide glyphs — copy from [`icon-glyphs.md`](icon-glyphs.md) |
| `ds-table-wrap` / `ds-table` / `ds-th` / `ds-td` / `ds-td--actions` / `ds-tr--selected` / `ds-empty` | Data tables |
| `ds-badge` + `--ok` / `--warn` / `--danger` / `--muted` / `--info` / `--outline` / `--dot` | Status pills (h-5, rounded-full); `--dot` adds a leading dot; `--outline` = “Sắp có” |
| `ds-avatar` + `--sm` / `--lg` + `--h18…--h330` | Initials avatar tinted by name hue |
| `ds-alert` + `--info` / `--warn` / `--danger` | Inline callouts |
| `ds-toast` + `--ok` | Transient toast (not inline alert) |
| `ds-dialog-scene` | Preview wrapper (dashed) around a dialog |
| `ds-dialog` + `__header` / `__body` / `__footer` / `__title` | Confirm / edit dialog; compact footer (`py-2`, buttons `sm`); `ds-dialog--wide` for large forms. Footer primary for create/edit is generic **Save** (locale: Lưu), not context-specific labels (not “Save scope”, “Save role”). Destructive confirm keeps an explicit verb (e.g. Delete). |
| `ds-pagination` / `ds-page-btn` | List pagination; active page = ink |
| `ds-steps` / `ds-step` | Usage-scenario strip on flow previews |
| `ds-frame` | One screen block in a preview |
| `ds-spec` | Mono spec line under a frame |

### App chrome (Concept 1)

Layout from `src/components/layout/*`; full mock in [`../C-main-layout/main-layout.html`](../C-main-layout/main-layout.html).

| Class | Use |
|-------|-----|
| `ds-page--app` | Full-height app column |
| `ds-shell` / `ds-shell-main` / `ds-shell-content` | Row: rail · sub-nav · **sheet** (`ds-shell-main`: margin 8px, radius 14px, paper card) |
| `ds-rail` + `__logo` / `__item` / `__item--active` / `__item--soon` / `__badge` / `__foot` | 68px icon rail on `sunk`, ≥ `md`. **7 blocks**: Hôm nay · Con người · Sản xuất · Vật tư · Tài chính · Báo cáo · Hệ thống (`navBlocks` in `src/lib/auth/navigation.ts`). Active = white tile with border; count badge = chàm; unreleased blocks `--soon` (dimmed, “Sắp có”). Foot: quick search + user menu |
| `ds-subnav` + `__title` / `__meta` / `__find` / `__item` / `__item--active` / `__item--soon` / `__count` / `__section` / `__dot` | 236px per-block sub-navigation, ≥ `xl`. Serif block title, module codes, “Tìm nhanh /”, items with counts, saved views (`__dot`), unreleased items with an outline “Sắp có” badge |
| `ds-pulse` / `__row` / `__bar` | “Nhịp chuyền hôm nay” mini bars in the Hôm nay sub-nav (green full, amber short) |
| `ds-topbar--app` / `ds-crumb` | Breadcrumb (`parent › **page**`) on the left; bell (chàm dot) and optional actions on the right. No page-title block, no user chip |
| `ds-user-menu` | Avatar button (rail foot on desktop, header on mobile) that opens `ds-menu__panel`: name/role, theme Sáng/Tối, language VI/EN, Đăng xuất |
| `ds-mobile-header` / `ds-tabbar` + `__item` / `__item--active` / `__item--soon` / `__badge` | < `md`: header (avatar, search, bell) and 4-tab bottom bar (Hôm nay · Nhân sự · Vật tư (soon) · Thêm) |

### “Cần xử lý” inbox pattern

Home screen of the app (`src/pages/dashboard-page.tsx`, `src/components/inbox/*`).

| Class | Use |
|-------|-----|
| `ds-day` / `ds-display` / `ds-day__summary` | Greeting (serif) + one-paragraph situation summary with bold facts |
| `ds-stats` / `ds-stat` (+ `--bad` red, `--warn` amber) | Five day counters (serif numbers): Có mặt, Nghỉ phép, Vắng, Đi muộn, Tăng ca |
| `ds-inbox` / `ds-inbox__list` / `__group` | Two columns: list (groups **Cần duyệt**, **Bất thường chấm công**, **Sắp đến hạn**, **Để biết**) and preview |
| `ds-inbox__item` (+ `--selected`, `--read`) / `__title` / `__meta` / `__quote` / `__side` / `__dot` / `__icon` (+ `--bad`, `--warn`) | List row: avatar or status icon, bold name + action, meta line, optional quote, right side date/badge, unread chàm dot; selected = chàm-soft + 2px chàm left bar |
| `ds-preview` / `__title` / `__card` / `__foot` / `ds-kv` / `ds-weekdots` | Right panel: type badge + status badge, serif title, **Duyệt (A)** primary + **Từ chối (R)** outline, detail card, employee card, impact-on-line card, keyboard-hint footer (J/K move, A approve, R reject) |
| `ds-mobile-card` | Mobile row: one card per request with Từ chối / Duyệt buttons |

Keyboard: `A` approve, `R` reject, `J`/`K` next/previous, `/` quick search.

### Loading (create / save)

Use on **POST**, **PUT**, or **PATCH** while the client waits for the API.

1. **Primary button** — Add `ds-btn--loading`, `disabled`, and `aria-busy="true"`. Put `ds-spinner ds-spinner--sm ds-spinner--on-ink` before the label. Label becomes a progressive verb in locale (**Đang lưu…**, **Đang tạo…**, **Saving…**), not the idle **Lưu** / **Save**.
2. **Secondary actions** — Outline cancel/back in the same footer: `disabled` while loading. Do not leave a second active control that could double-submit.
3. **Dialog or wide form** — On the element with `ds-dialog__body` (or a `ds-card` that wraps a full-page create form), add `ds-busy`. Insert `ds-busy__overlay` as the last child with `ds-spinner`, `ds-busy__message`, and optional `ds-busy__hint`. Set `disabled` on inputs, selects, textareas, and combobox triggers under that body.
4. **Destructive confirm** — Same button pattern on `ds-btn--danger` with `ds-spinner--neutral` or default spinner (inherits ink).
5. **After response** — Remove loading classes, re-enable fields, then toast success or show inline `ds-error` / `ds-alert` on failure. Flow previews show loading as its own frame before success or error frames.

Production hooks the same classes from mutation `isPending` (React Query, etc.); static HTML demonstrates the busy markup only.

### Filterable dropdown (`ds-combobox`)

Use for **long or searchable option lists** (org unit, employee, list-page filters). Use native `ds-select` when there are about **eight options or fewer** and labels are short.

**Default — typeahead (search on the visible field):** put `ds-combobox__input` inside `ds-combobox__control`. The user types in that **one** field only; the panel below is a filtered `ds-combobox__list` with **no** extra search row. Use `data-ds-combobox-mode="typeahead"` in static previews (also the script default). Standard for **filter dropdowns** on list screens and for employee/org pickers.

**List-toolbar filter (typeahead on catalog / list screens):** comboboxes in a list `.ds-topbar` that narrow the table use `data-ds-combobox-variant="list-filter"` on the root (still `data-ds-combobox-mode="typeahead"`). **Do not** add an “All” row in the option list. Cleared state = empty filter value and the input shows only its `placeholder`, written as the **all** label for that dimension (e.g. “All statuses” / “Tất cả đơn vị” / “Mọi trạng thái”) — not a generic field name like “Status…”. No committed text in the field when the filter is inactive. When the user **commits an option** or the input holds **typed text** while filtering, show `ds-combobox__clear` as the **rightmost** control in `ds-combobox__control` (after `ds-combobox__chevron`): icon-only ×, `type="button"`, `data-ds-combobox-clear`, `aria-label` for clear filter. Clicking × clears the committed value and input text, closes the panel, and hides × again. Entity pickers on forms (employee, org unit, optional “Unassigned”) omit `list-filter` and omit the × control — they keep click-to-edit typeahead only.

**Alternate — panel filter (avoid for new UI):** button trigger with `ds-combobox__value` / placeholder; opening the panel reveals a separate `ds-combobox__filter-input` above the list. Do not add a second search field when the trigger can be an input — use typeahead instead.

**Interaction (typeahead — implement in app and mirror in preview script):**

- **Focus or click** the field (or its control): **clear all text** in the input, open the panel, show the full list (then narrow as the user types). Do not require a separate “search” input.
- **Close without choosing** (blur, Escape, click outside): restore the last **committed** selection label in the input; underlying value unchanged.
- **Choose an option:** commit value + label, close, show label in the input.
- Match typed text case-insensitively against primary label and optional meta (code); no matches → `ds-combobox__empty`.
- Highlight keyboard/hover focus with `ds-combobox__option--active`; committed row uses `ds-combobox__option--selected`.
- `ds-combobox__clear` on **panel-filter** button triggers and on **list-filter** typeahead (rightmost). Other typeahead pickers do not use ×.
- Roles: `combobox` on the input trigger, `listbox` on the list, `option` on each row; `aria-expanded` on open/close.

Wrap in `ds-field` with `ds-label` / `ds-hint` / `ds-error` like other controls.

### Table row actions (`ds-td--actions`)

Put actions in the last column (`ds-td ds-td--actions`). Wrap controls in `ds-row-actions`.

- **Exactly one** permitted action for the row (e.g. edit-only list): show that control directly — `ds-icon-btn` for icon actions, or `ds-btn ds-btn--ghost ds-btn--sm` for a text label. Do **not** show a more-vert menu.
- **Two or more** actions: show **only** the more-vert trigger (`ds-menu` / `ds-menu-trigger`). List every action inside `ds-menu__panel`; use `ds-menu__item--danger` for destructive items. Do not place a primary action icon beside the menu.

Production `DataTable` uses the same rule in `DataTableRowActions`.

**Static previews:** attach [`ds-combobox-preview.js`](ds-combobox-preview.js) and mark the root with `data-ds-combobox` and `data-ds-combobox-mode="typeahead"` (or `"panel-filter"` only when documenting the legacy layout). List-toolbar filters add `data-ds-combobox-variant="list-filter"` and the × markup in the control. Optional `data-ds-combobox-initial` for a preset filter value. Options use `data-ds-combobox-value` and `data-ds-combobox-label`.

### Preview frame header

Every `ui-preview/<id>.html` page, after `ds-banner`, includes:

```html
<div class="ds-meta">
  <span><strong>Feature</strong> auth</span>
  <span><strong>Node</strong> Login</span>
  <span><strong>Operation</strong> Submit credentials</span>
</div>
```

Replace values from that feature's `feature.md` mục 1.

## Preview

Open [`catalog.html`](catalog.html) in a browser (palette with light/dark toggle, fonts, buttons, badges, kbd, avatar, rail, sub-nav, topbar, user menu, tab bar, inbox pattern, forms, tables, dialogs). It inlines `theme.css` and loads `@tailwindcss/browser@4` plus the Inter / Newsreader / JetBrains Mono fonts. Do not `@import` a local file in preview HTML.

Flow previews use the same inline pattern as the catalog. After a design-system edit, resync every `ui-preview/*.html` from `theme.css`.

App chrome and the “Cần xử lý” pattern are shown at full size in [`../C-main-layout/main-layout.html`](../C-main-layout/main-layout.html). Preview pages that show a post-login screen use the rail + sub-nav + `ds-topbar--app` (frames without a rail show the breadcrumb and an avatar-only `ds-user-menu`).


### Prototype app patterns (M04 · M02 · M01)

Documented in [`../APP_UI_MAP.md`](../APP_UI_MAP.md). In the running app:

- **Employee profile (`/hr`)** — list page; create, edit, and read-only detail use modal `AppDialog` / `DialogFormShell` (`ds-dialog--wide`). **Create/edit** = in-dialog **wizard** (5 segmented tabs, back/next + save); **detail** = six read-only tabs in a fixed-height dialog; list row opens detail; **⋮** row menu when multiple actions exist (`CrudDataTable.alwaysRowMenu`).
- **Organization catalog (`/catalog`)** — seven segmented tabs: structure tree, job grades, job titles, positions (headcount), contract types, education levels, shifts (`catalog-page.tsx`). Field/collection reference: `PROTOTYPE_SCHEMA.md`.
- **Users (`/users`)** — generic CRUD table; full permission admin UI remains preview-only under M01 `permission/`.
- **CRUD list on phone (< `md`)** — `DataTable` / `CrudDataTable` render one card per row instead of the table (`data-table/mobile-cards.tsx`): title, code, up to three label/value fields, ⋯ row menu (chevron when the list has no actions); tap opens the record. Same surface as `ds-mobile-card`. Column headers are not shown, so there is no sort control. The `embedded` variant stays a table.
- **Time & people scaffold** — `/attendance`, `/leave`, `/career`, `/performance`, `/mobile/*` documented in [`../APP_UI_MAP.md`](../APP_UI_MAP.md) (no dedicated `ui-preview` yet).

## Changelog

- **2026-12-23** — CRUD lists render as cards below `md` (`DataTableMobileCards`); desktop tables unchanged. No token value changes.
- **2026-12-18 (e)** — Employee wizard step 5 (attachments): multi-file pick areas with chip list + remove, ID scan tiles, nested row cards for diplomas/contracts; `employee-form.html` preview for tab Tài liệu. No token value changes.
- **2026-12-18 (d)** — Employee form wizard readability: solid `bg-card` panel, clear section headers on `bg-sunk`, default segmented tab contrast, shorter VI tab labels; removed stacked translucent layers. No token value changes.
- **2026-12-18 (c)** — Employee form wizard: sunk “step rail”, softer segmented tabs (ink active state, not chàm), lighter section panels; dialog header chàm hairline toned down; `employee-form.html` preview synced. No token value changes.
- **2026-12-18 (b)** — Mock data + catalog UI: `PROTOTYPE_SCHEMA.md`, `APP_UI_MAP` (7 catalog tabs), `technical_overview` §6.6 ER, M02/M04 module overviews; no token value changes.
- **2026-12-18** — Artifact sync pass: `APP_UI_MAP.md`, `index.yaml` (`layout` accepted, `prototype_ui` date), `main-layout.md` accepted, `theme_synced_hash` refreshed; no token value changes.
- **2026-12-08 (b)** — Full UI sync pass: `sign-in`, `users`, `catalog.html`, employee list/detail touch-ups; permission hub labelled not-in-app; `ds-crud-components.css` snippet.
- **2026-12-08** — Documented prototype dialog/tab/list patterns in `APP_UI_MAP.md`; synced M04 employee-profile `feature.md` and employee UI previews (list ⋮ menu, form scroll dialog frame, detail copy). No token changes.
- **2026-12-07 (BCM-9)** — Re-synced to the implemented Concept 1 “Xưởng”. Tokens renamed to the app vocabulary (`canvas→background`, `surface→card`, `ink→foreground`, `muted→muted-foreground`, `line→border`, `brand→cham`, `danger→destructive`, `ok→success`, `rounded-ds-*→rounded-*`, `shadow-ds-*→shadow-e1/e2/e3`); teal `#0f766e` and the `action-*` colors removed; Newsreader added for display text; `ds-btn--ghost` → `ds-btn--outline` (new transparent `--ghost`, new `--accent`); `ds-spinner--on-brand` → `--on-ink`; added `ds-kbd`, `ds-avatar`, badge variants `--warn/--info/--outline/--dot`; **removed** `ds-sidebar`, `ds-nav*`, `ds-user-chip`, `ds-kpi*`, `ds-section-head`; **added** rail, sub-nav, `ds-topbar--app`, `ds-user-menu`, tab bar, “Cần xử lý” inbox classes; icon set → Lucide at stroke 1.75. Every `ui-preview/**/*.html`, `catalog.html` and `main-layout.html` re-inlined from the new `theme.css`.
- Earlier — teal “Gate B” system (canvas `#f1f5f9`, brand `#0f766e`, Gate B accepted).
