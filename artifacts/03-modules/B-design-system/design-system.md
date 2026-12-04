# Design system

Status: accepted

Visual language for flow previews and for the later UI. Follows the locked **P-frontend-style** bullet: Tailwind CSS 4. It does not choose a stack row. Feature HTML composes the `ds-*` classes in [`theme.css`](theme.css) and does not add a color, a type size, a radius, or a one-off class.

`theme.css` is the only source. It is a Tailwind CSS 4 stylesheet: `@import "tailwindcss"`, one `@theme` block, and `@layer components`. A Vite app copies that file into the CSS entry. React components use the same `ds-*` class names.

## Tokens

| Token | Tailwind utility | Value |
|-------|------------------|-------|
| canvas | `bg-canvas` | `#f1f5f9` |
| surface | `bg-surface` | `#ffffff` |
| ink | `text-ink` | `#0f172a` |
| muted | `text-muted` | `#64748b` |
| line | `border-line` | `#e2e8f0` |
| brand | `bg-brand` `text-brand` | `#0f766e` |
| brand-hover | `bg-brand-hover` | `#115e59` |
| brand-soft | `bg-brand-soft` | `#ccfbf1` |
| brand-fg | `text-brand-fg` | `#ffffff` |
| danger | `text-danger` `bg-danger` | `#b91c1c` |
| danger-soft | `bg-danger-soft` | `#fee2e2` |
| ok | `text-ok` | `#047857` |
| ok-soft | `bg-ok-soft` | `#d1fae5` |
| radius | `rounded-ds-sm` … `rounded-ds-lg` | 0.375rem … 0.75rem |
| shadow | `shadow-ds-card` `shadow-ds-dialog` `shadow-ds-toast` | card / dialog / toast | action primary | `bg-action-primary-bg` | mint `#d4ebe6`, ink `#0a4d47`, hover fill `#0c645c` |
| action neutral | `bg-action-neutral-bg` | ghost face `#f6f8fa`, ink `#526071` |
| action danger | `bg-action-danger-bg` | soft red face, hover fill `#b42323` |

Spacing steps (use `ds-gap-2xs` … `ds-gap-md` or matching Tailwind gap): **2xs** label→control, **xs** between buttons, **sm** between fields / dialog header→body, **md** dialog padding and table cell padding (`ds-th` / `ds-td` horizontal `px-4`, vertical `py-2`).

## Components

| Class | Use |
|-------|-----|
| `ds-logo` / `ds-logo__mark` / `ds-logo__wordmark` | App mark |
| `ds-kicker` / `ds-title` / `ds-heading` / `ds-body` / `ds-subheading` / `ds-caption` / `ds-mono` | Type scale |
| `ds-page` | Page shell |
| `ds-banner` | Locked pipeline banner |
| `ds-meta` | Feature id, node, operation |
| `ds-topbar` | Title row |
| `ds-main` | Centered content width |
| `ds-card` / `ds-panel` | Surfaces |
| `ds-form` / `ds-field` / `ds-label` / `ds-input` / `ds-select` / `ds-textarea` / `ds-check` | Forms |
| `ds-combobox` + `__control` / `__value` / `__placeholder` / `__input` / `__panel` / `__filter` / `__filter-input` / `__list` / `__option` / `__empty` | Filterable dropdown (long lists) |
| `ds-hint` / `ds-error` | Field help and validation |
| `ds-spinner` + `--sm` / `--lg` + `--on-brand` / `--neutral` | Inline progress ring; brand variant on primary buttons |
| `ds-btn--loading` | Primary (or danger) submit while saving: spinner + label (e.g. **Đang lưu…**), `disabled`, `aria-busy="true"` |
| `ds-busy` / `ds-busy__overlay` / `ds-busy__message` / `ds-busy__hint` | Block dialog or card body during create/save; disable fields under overlay |

| `ds-btn` + `--sm` / `--lg` + `--primary` / `--ghost` / `--danger` | Custom `action-*` tokens (not default Tailwind steps); `rounded-ds-lg`; form `ds-form-actions`; list `ds-toolbar-actions` |
| `ds-icon-btn` | Icon-only control; pointer; disabled = not-allowed |
| `ds-row-actions` | Row action cell: one action inline, 2+ in `ds-menu` only |
| `ds-menu` / `__panel` / `__item` | More-vert overflow; `--danger` destructive |
| `ds-icon` | Balitex glyphs — copy from [`icon-glyphs.md`](icon-glyphs.md) |
| `ds-table-wrap` / `ds-table` / `ds-th` / `ds-td` / `ds-td--actions` / `ds-empty` | Data tables |
| `ds-badge` + variants | Status chips |
| `ds-alert` + variants | Inline callouts |
| `ds-toast` + `--ok` | Transient toast (not inline alert) |
| `ds-dialog-scene` | Preview wrapper (dashed) around a dialog |
| `ds-dialog` + `__header` / `__body` / `__footer` / `__title` | Confirm / edit dialog; compact footer (`py-2`, buttons `sm`); `ds-dialog--wide` for large forms. Footer primary for create/edit is generic **Save** (locale: Lưu), not context-specific labels (not “Save scope”, “Save role”). Destructive confirm keeps an explicit verb (e.g. Delete). |
| `ds-pagination` / `ds-page-btn` | List pagination |
| `ds-steps` / `ds-step` | Usage-scenario strip on flow previews |
| `ds-frame` | One screen block in a preview |
| `ds-spec` | Mono spec line under a frame |
| `ds-page--app` | Full-height app column (banner + shell) |
| `ds-shell` / `ds-sidebar` / `ds-sidebar__body` / `ds-sidebar__foot` / `ds-shell-main` / `ds-shell-content` | Post-login app chrome; scrollable nav body; pinned foot for settings and logout |
| `ds-sidebar--collapsed` / `ds-sidebar__toggle` / `ds-sidebar__head-row` | Sidebar rail (~4.25rem on `lg+`); toggle with `data-ds-sidebar-toggle`; wrap link text in `ds-nav-item__label` |
| `ds-nav-group` / `ds-nav-group--collapsible` / `ds-nav-group__trigger` / `ds-nav-group__panel` / `ds-nav-group--closed` | Accordion menu sections; `data-ds-nav-group-toggle` on trigger |
| `ds-nav` / `ds-nav-item` / `ds-nav-item__icon` / `ds-nav-item__label` / `--danger` | Sidebar items with icons; logout uses `--danger` |
| `ds-topbar__lead` / `ds-user-chip` / `ds-avatar` | Top bar regions and user chip (no locale switcher or global quick-search in app chrome) |
| `ds-kpi-grid` / `ds-kpi` / `ds-kpi--accent` / `ds-section-head` | Sample dashboard tiles on main layout |



### Loading (create / save)

Use on **POST**, **PUT**, or **PATCH** while the client waits for the API.

1. **Primary button** — Add `ds-btn--loading`, `disabled`, and `aria-busy="true"`. Put `ds-spinner ds-spinner--sm ds-spinner--on-brand` before the label. Label becomes a progressive verb in locale (**Đang lưu…**, **Đang tạo…**, **Saving…**), not the idle **Lưu** / **Save**.
2. **Secondary actions** — Ghost cancel/back in the same footer: `disabled` while loading. Do not leave a second active control that could double-submit.
3. **Dialog or wide form** — On the element with `ds-dialog__body` (or a `ds-card` that wraps a full-page create form), add `ds-busy`. Insert `ds-busy__overlay` as the last child with `ds-spinner`, `ds-busy__message`, and optional `ds-busy__hint`. Set `disabled` on inputs, selects, textareas, and combobox triggers under that body.
4. **Destructive confirm** — Same button pattern on `ds-btn--danger` with `ds-spinner--neutral` or default spinner (inherits ink).
5. **After response** — Remove loading classes, re-enable fields, then toast success or show inline `ds-error` / `ds-alert` on failure. Flow previews show loading as its own frame before success or error frames.

Production hooks the same classes from mutation `isPending` (React Query, etc.); static HTML demonstrates the busy markup only.

### Filterable dropdown (`ds-combobox`)

Use for **long or searchable option lists** (org unit parent, employee head, scoped unit in toolbar). Use native `ds-select` when there are about **eight options or fewer** and labels are short.

**Layout (panel filter — default in catalog):** closed trigger shows the selected label (or placeholder). The panel opens below with a **free-text filter** (`ds-combobox__filter-input`) and a scrollable list (`ds-combobox__list`). Option rows may show a secondary line (`ds-combobox__option-meta`) for code or status.

**Layout (type-ahead trigger):** put `ds-combobox__input` in `ds-combobox__control` instead of `ds-combobox__value` so the user types in the closed control; keep the same panel and option classes. Previews may show either layout; production should pick one per field.

**Interaction (implementation, not static preview):**

- Match filter text case-insensitively against primary label and optional meta (code).
- No matches → `ds-combobox__empty` inside the list region.
- Highlight keyboard/hover focus with `ds-combobox__option--active`; selected value uses `ds-combobox__option--selected`.
- Clear selection optional: `ds-combobox__clear` on the trigger when a value is set.
- Roles: `combobox` on the trigger, `listbox` on the list, `option` on each row; `aria-expanded` on open/close.

Wrap in `ds-field` with `ds-label` / `ds-hint` / `ds-error` like other controls.

### Table row actions (`ds-td--actions`)

Put actions in the last column (`ds-td ds-td--actions`). Wrap controls in `ds-row-actions`.

- **Exactly one** permitted action for the row (e.g. edit-only list): show that control directly — `ds-icon-btn` for icon actions, or `ds-btn ds-btn--ghost ds-btn--sm` for a text label. Do **not** show a more-vert menu.
- **Two or more** actions: show **only** the more-vert trigger (`ds-menu` / `ds-menu-trigger`). List every action inside `ds-menu__panel`; use `ds-menu__item--danger` for destructive items. Do not place a primary action icon beside the menu.

Production `DataTable` uses the same rule in `DataTableRowActions`.

**Static previews:** attach [`ds-combobox-preview.js`](ds-combobox-preview.js) and mark the root with `data-ds-combobox` (optional `data-ds-combobox-mode="panel-filter"` or `"typeahead"`, `data-ds-combobox-initial` for a preset value). Options use `data-ds-combobox-value` and `data-ds-combobox-label`.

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

Open [`catalog.html`](catalog.html) in a browser. It inlines `theme.css` and loads `@tailwindcss/browser@4`. Do not `@import` a local file in preview HTML.

Flow previews use the same inline pattern as the catalog. After a design-system edit, resync every `ui-preview/*.html` from `theme.css`.
