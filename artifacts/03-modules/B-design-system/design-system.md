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

Open [`catalog.html`](catalog.html) in a browser. It inlines `theme.css` and loads `@tailwindcss/browser@4`. Do not `@import` a local file in preview HTML.

Flow previews use the same inline pattern as the catalog. After a design-system edit, resync every `ui-preview/*.html` from `theme.css`.
