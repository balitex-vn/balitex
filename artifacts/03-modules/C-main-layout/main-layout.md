# Main layout

Status: deferred

Post-login contextual mock — **Concept 1 “Xưởng”**, matching the implemented app shell (`src/components/layout/*`, `src/pages/dashboard-page.tsx`). Tokens and shell components come from `artifacts/03-modules/B-design-system/` (`theme.css`; the app reads the same values from `src/globals.css`). Sample names and numbers are illustrative and not a feature spec. Pre-login screens are not on `main-layout.html`. Design-system changelog: 2026-12-07 re-sync (BCM-9).

## Regions

Desktop (`md+`): **icon rail** (68px, `ds-rail`, paper-sunk) · **sub-nav** (236px, `ds-subnav`, from `xl`) · **sheet** (`ds-shell-main`: 8px margin, 14px radius, paper card) holding the **top bar** (`ds-topbar--app`) and a scrollable content area. Below `md` the rail and sub-nav are hidden: `ds-mobile-header` on top and the `ds-tabbar` at the bottom.

Top bar shows a breadcrumb (`parent › page`), the notification bell (chàm dot) and page actions only. No page-title block, no user chip, no locale switcher, no global order/PO quick-search; quick search is the rail foot button and the `/` key.

## Navigation

**Rail — 7 business blocks** (from `navBlocks`): **Hôm nay** (inbox via `/dashboard`; block may show “Sắp có” until released), **Con người** (`/hr`, `/catalog`, …), **Sản xuất**, **Vật tư**, **Tài chính**, **Báo cáo**, **Hệ thống**. Unreleased blocks are dimmed with “Sắp có”. Rail foot: quick search (`/`) and user menu (not a separate “today” shortcut). Count badge on Hôm nay when inbox items exist.

**Sub-nav per block.** Hôm nay: Cần xử lý (7), Phê duyệt, Bất thường chấm công, Sắp đến hạn, Để biết, Đã xử lý, plus “Nhịp chuyền hôm nay” bars. Con người: Hồ sơ nhân sự, Chấm công / Ngày công & phép / Lộ trình / Đánh giá / Tính lương (Sắp có), saved views with colored dots. Hệ thống: Người dùng & Phân quyền and the sample rows from the module previews. Module names follow the technical overview (M01–M13).

**User menu** (`ds-user-menu`): avatar opens a panel with name and role, theme Sáng / Tối, language VI / EN and Đăng xuất. On mobile the avatar sits in the header.

**Mobile tab bar:** Hôm nay (badge), Nhân sự, Vật tư (Sắp có), Thêm.

## Context

Content is the **“Cần xử lý”** inbox: serif greeting with a one-paragraph situation summary, five day counters, then a list grouped by Cần duyệt, Bất thường chấm công, Sắp đến hạn, Để biết, and a preview panel (leave details, employee card, impact on the line, **Duyệt A** / **Từ chối R**, keyboard footer J K A R). Mobile shows the same requests as cards with Từ chối / Duyệt buttons. `main-layout.html` shows desktop, the 390px phone frame and the user menu.
