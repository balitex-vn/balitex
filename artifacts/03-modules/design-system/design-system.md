# Design system

Status: accepted

Visual language for flow previews and for the later UI. Follows the locked **P-frontend-style** bullet: Tailwind CSS 4. It does not choose a stack row. Feature HTML composes the `ds-*` classes in [`theme.css`](theme.css) and does not add a color, a type size, a radius, or a one-off class.

`theme.css` is the only source. It is a Tailwind CSS 4 stylesheet: `@import "tailwindcss"`, one `@theme` block, and `@layer components`. A Vite app copies that file into the CSS entry. React components use the same `ds-*` class names. Later polish changes `@theme` values. Feature pages do not restyle themselves.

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
| shadow | `shadow-ds-card` | subtle card shadow |

## Components

| Class | Use |
|-------|-----|
| `ds-page` | Page shell |
| `ds-banner` | Locked pipeline banner (top of preview frames) |
| `ds-meta` | Feature id, node, operation |
| `ds-topbar` | Title row |
| `ds-main` | Centered content width |
| `ds-card` / `ds-panel` | Surfaces |
| `ds-form` / `ds-field` / `ds-label` / `ds-input` / `ds-select` | Forms |
| `ds-hint` / `ds-error` | Field help and validation |
| `ds-btn` + `ds-btn--primary` / `--ghost` / `--danger` | Actions; buttons inside `ds-form` stay content-width (`self-start`) |
| `ds-table-wrap` / `ds-table` / `ds-th` / `ds-td` | Data tables |
| `ds-badge` + variants | Status chips |
| `ds-alert` + variants | Inline messages |
| `ds-spec` | Mono spec line under a frame |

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

Flow previews use the same inline pattern as the catalog.