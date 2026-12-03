# Main layout

Status: deferred

Post-login contextual mock. Tokens and shell components come from `artifacts/03-modules/B-ui-design-system/`. Sample KPI and table values are labeled **(mẫu)** and are not a feature spec. Pre-login screens are not on `main-layout.html`.

## Regions

Left sidebar (~15rem on `lg+`), top bar over the main column, scrollable content area below the top bar. Narrow view stacks sidebar above content via `ds-shell`.

## Navigation

Grouped illustrative menu: **Nền tảng**, **Con người**, **Sản xuất–KD**, **Tài chính**, **Lãnh đạo**. **Trang chủ** is active. One concrete row under Nền tảng: **Người dùng & Phân quyền**. Other module names are muted placeholders. Real module names are appended later via `mod_layout_nav_add`.

## Context

Sample dashboard in the content area: three KPI cards and one table with two sample rows. Caption states data is illustrative only.