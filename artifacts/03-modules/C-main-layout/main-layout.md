# Main layout

Status: deferred

Post-login contextual mock. Tokens and shell components come from `artifacts/03-modules/B-design-system/`. Sample KPI and table values are labeled **(mẫu)** and are not a feature spec. Pre-login screens are not on `main-layout.html`.

## Regions

Left sidebar (~16rem on `lg+`, collapsible to an icon rail via `ds-sidebar--collapsed` and `ds-sidebar__toggle`), top bar over the main column, scrollable content area below the top bar. Narrow view stacks sidebar above content via `ds-shell`.

Top bar shows page title, notifications (sample), and user chip only — no locale switcher and no global order/PO quick-search in this mock.

## Navigation

Grouped illustrative menu: **Tổng quan**, **Nền tảng**, **Con người**, **Sản xuất–KD**, **Tài chính**, **Lãnh đạo**. **Trang chủ** is active. One concrete row under Nền tảng: **Người dùng & Phân quyền**. Other module names are muted placeholders. Real module names are appended later via `mod_layout_nav_add`.

**Sidebar foot** (pinned): **Cài đặt** and **Đăng xuất** — sample actions, not a feature spec. Icons use `ds-nav-item__icon`; logout uses `ds-nav-item--danger`.

**Collapse:** `ds-sidebar__toggle` in the header toggles `ds-sidebar--collapsed` (icon rail on `lg+`). Menu text sits in `ds-nav-item__label` so labels hide when collapsed; use `title` on items for tooltips.

**Group accordion:** each `ds-nav-group--collapsible` has a `ds-nav-group__trigger` (label + chevron). Toggle adds `ds-nav-group--closed` and hides `ds-nav-group__panel`. When the sidebar rail is collapsed, group headers hide and all item icons stay visible.

## Context

Sample dashboard in the content area: three KPI cards and one table with two sample rows. Caption states data is illustrative only.