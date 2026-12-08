#!/usr/bin/env python3
"""Sync ui-preview HTML and design docs with React prototype (living map)."""
from __future__ import annotations

import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SNIPPETS = ROOT / "B-design-system" / "snippets" / "ds-crud-components.css"
MODULES = ROOT


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8")


def write(p: Path, text: str) -> None:
    p.write_text(text, encoding="utf-8")


def inject_snippet_css(html: str) -> str:
    snippet = read(SNIPPETS)
    if "ds-crud-panel" in html:
        return html
    anchor = "  .ds-mobile-card {"
    if anchor not in html:
        raise ValueError("ds-mobile-card anchor missing")
    return html.replace(anchor, snippet + "\n" + anchor, 1)


def replace_between(text: str, start: str, end: str, new: str) -> str:
    i = text.index(start)
    j = text.index(end, i)
    return text[:i] + new + text[j:]


def sync_users_html() -> None:
    p = MODULES / "M01-auth-rbac" / "ui-preview" / "auth" / "users.html"
    html = inject_snippet_css(read(p))
    start = '<section class="ds-card ds-frame">'
    end = """      </section>
<section class="ds-card ds-frame">
        <div class="ds-meta ds-meta--inset">
          <span><strong>Feature</strong> auth</span>
          <span><strong>Node</strong> Tài khoản</span>
          <span><strong>Operation</strong> POST /users</span>"""
    body = """<section class="ds-card ds-frame">
        <div class="ds-meta ds-meta--inset">
          <span><strong>Feature</strong> auth</span>
          <span><strong>Route</strong> <code class="ds-mono text-xs">/users</code></span>
        </div>
        <h2 class="ds-heading">Tài khoản hệ thống</h2>
        <p class="ds-subheading">Khớp <code class="ds-mono text-xs">UsersPage</code> + <code class="ds-mono text-xs">CrudDataTable</code> trên <code class="ds-mono text-xs">system-users</code>. RBAC tĩnh: một <code class="ds-mono text-xs">role</code> / tài khoản; không có màn phân quyền động.</p>
        <div class="rounded-lg border border-border overflow-hidden bg-background">
          <div class="ds-page--app min-h-[26rem]">
            <header class="ds-topbar ds-topbar--app">
              <nav class="ds-crumb" aria-label="Breadcrumb"><span>Hệ thống</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg><b>Tài khoản hệ thống</b></nav>
            </header>
            <main class="ds-shell-content ds-stack ds-gap-2">
              <h2 class="sr-only">Tài khoản hệ thống</h2>
              <div class="ds-crud-panel">
                <div class="ds-crud-toolbar">
                  <div class="ds-crud-toolbar__filters">
                    <div class="ds-crud-search">
                      <svg class="ds-crud-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                      <input class="ds-crud-search__input" type="search" placeholder="Tìm theo mã, tên, trạng thái" aria-label="Tìm kiếm bảng" />
                    </div>
                  </div>
                  <div class="ds-crud-toolbar__actions">
                    <button type="button" class="ds-facet-btn"><span class="hidden sm:inline">Cột</span></button>
                    <button type="button" class="ds-btn ds-btn--primary ds-btn--sm h-8 text-xs"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg> Thêm</button>
                  </div>
                </div>
                <div class="ds-crud-scroll">
                  <table class="ds-crud-table">
                    <thead>
                      <tr>
                        <th class="ds-crud-th">Tên đăng nhập</th>
                        <th class="ds-crud-th">Họ tên</th>
                        <th class="ds-crud-th">Email</th>
                        <th class="ds-crud-th">Vai trò</th>
                        <th class="ds-crud-th">Trạng thái</th>
                        <th class="ds-crud-th">Nhân viên liên kết</th>
                        <th class="ds-crud-th ds-crud-th--actions">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr class="ds-crud-tr">
                        <td class="ds-crud-td font-medium">admin</td>
                        <td class="ds-crud-td">Nguyễn Văn An</td>
                        <td class="ds-crud-td">nguyen.van.an@balitex.vn</td>
                        <td class="ds-crud-td"><span class="ds-crud-badge ds-crud-badge--ok">Giám đốc</span></td>
                        <td class="ds-crud-td"><span class="ds-crud-badge ds-crud-badge--ok">Hoạt động</span></td>
                        <td class="ds-crud-td">Nguyễn Văn An</td>
                        <td class="ds-crud-td ds-crud-td--actions"><button type="button" class="ds-menu-trigger" aria-label="Menu thao tác"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></td>
                      </tr>
                      <tr class="ds-crud-tr">
                        <td class="ds-crud-td font-medium">hoang.thu.ha</td>
                        <td class="ds-crud-td">Hoàng Thu Hà</td>
                        <td class="ds-crud-td">hoang.thu.ha@balitex.vn</td>
                        <td class="ds-crud-td">Nhân sự</td>
                        <td class="ds-crud-td"><span class="ds-crud-badge ds-crud-badge--ok">Hoạt động</span></td>
                        <td class="ds-crud-td">Hoàng Thu Hà</td>
                        <td class="ds-crud-td ds-crud-td--actions"><button type="button" class="ds-menu-trigger" aria-label="Menu thao tác"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div class="ds-crud-pagination"><p class="ds-crud-pagination__meta">4 bản ghi</p></div>
              </div>
            </main>
          </div>
        </div>
      </section>
"""
    html = replace_between(html, start, end, body)
    write(p, html)
    print("users.html")


def sync_sign_in_html() -> None:
    p = MODULES / "M01-auth-rbac" / "ui-preview" / "auth" / "sign-in.html"
    html = read(p)
    old = """        <div class="rounded-lg border border-border overflow-hidden bg-background">
          <div class="flex min-h-[28rem] flex-col items-center justify-center px-4 py-10">
            <article class="ds-card ds-stack w-full max-w-md shadow-ds-dialog">
              <div class="flex flex-col items-center gap-2 text-center">
                <div class="ds-logo">
                  <span class="ds-logo__mark">B</span>
                  <span class="ds-logo__wordmark">Balitex ERP</span>
                </div>
                <h2 class="ds-heading text-base">Đăng nhập hệ thống</h2>
                <p class="ds-caption">Chỉ dành cho người có tài khoản (không cấp cho công nhân).</p>
              </div>
              
              
              <form class="ds-form w-full max-w-none">
                <div class="ds-field">
                  <label class="ds-label" for="user-default">Tên đăng nhập</label>
                  <input class="ds-input" id="user-default" value="nguyen.van.a"  />
                </div>
                <div class="ds-field">
                  <label class="ds-label" for="pass-default">Mật khẩu</label>
                  <input class="ds-input" id="pass-default" type="password" value="••••••••"  />
                  
                </div>
                <div class="ds-form-actions w-full flex-col items-stretch gap-3 pt-2">
                  <button type="button" class="ds-btn ds-btn--primary ds-btn--lg w-full">Đăng nhập</button>
                </div>
              </form>
              <p class="ds-hint text-center">Access TTL: 15 phút · Refresh: 8 giờ, xoay mỗi lần dùng</p>
            </article>
          </div>
        </div>"""
    new = """        <div class="rounded-lg border border-border overflow-hidden bg-background">
          <div class="grid min-h-[32rem] lg:grid-cols-2">
            <section class="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex" style="background:linear-gradient(160deg,#2a2825 0%,#1a1917 70%)">
              <div>
                <div class="ds-logo">
                  <span class="ds-logo__mark bg-primary-foreground text-primary">B</span>
                  <span class="ds-logo__wordmark text-primary-foreground">Balitex ERP</span>
                </div>
                <p class="mt-12 max-w-md font-serif text-3xl leading-snug">Nền tảng nhân sự và vận hành cho xưởng may Balitex.</p>
                <ul class="mt-8 space-y-4 text-sm text-primary-foreground/80">
                  <li><strong class="text-primary-foreground">Hồ sơ nhân sự</strong> — hồ sơ lõi, đối soát CCCD mẫu.</li>
                  <li><strong class="text-primary-foreground">Chấm công và phép</strong> — bản demo (Sắp có trên shell).</li>
                  <li><strong class="text-primary-foreground">Lộ trình và đánh giá</strong> — bản demo (Sắp có).</li>
                </ul>
              </div>
              <p class="text-xs text-primary-foreground/70">Balitex · Prototype frontend</p>
            </section>
            <motionless class="relative flex items-center justify-center bg-card p-8">
              <button type="button" class="absolute right-6 top-6 ds-btn ds-btn--outline ds-btn--sm">VI · EN</button>
              <div class="w-full max-w-[26rem]">
                <p class="text-[13px] font-semibold text-cham">Cổng nhân sự</p>
                <h2 class="mt-2 font-serif text-2xl font-medium">Đăng nhập</h2>
                <p class="mt-1 text-sm text-muted-foreground">Đăng nhập để xem bản demo</p>
                <form class="ds-form mt-8 w-full max-w-none">
                  <div class="ds-field">
                    <label class="ds-label" for="user-default">Tên đăng nhập</label>
                    <input class="ds-input" id="user-default" value="admin" placeholder="admin" />
                  </div>
                  <div class="ds-field">
                    <label class="ds-label" for="pass-default">Mật khẩu</label>
                    <input class="ds-input" id="pass-default" type="password" value="balitex" />
                  </div>
                  <div class="ds-form-actions w-full flex-col items-stretch gap-3 pt-2">
                    <button type="button" class="ds-btn ds-btn--primary ds-btn--lg w-full">Đăng nhập</button>
                  </div>
                </form>
                <p class="ds-hint mt-4 text-center">Tài khoản demo: admin / balitex (điền sẵn).</p>
              </div>
            </motionless>
          </div>
        </div>"""
    new = new.replace("<motionless", "<div").replace("</motionless>", "</div>")
    if old not in html:
        raise ValueError("sign-in block not found")
    html = html.replace(old, new, 1)
    sub = html.find("<p class=\"ds-subheading\">Gửi username")
    html = re.sub(
        r"<p class=\"ds-subheading\">Gửi username và password;[^<]*</p>",
        "<p class=\"ds-subheading\">Khớp <code class=\"ds-mono text-xs\">login-page.tsx</code>: layout 2 cột (brand + form), <strong>LocaleSwitcher</strong> góc phải, không shell.</p>",
        html,
        count=1,
    )
    write(p, html)
    print("sign-in.html")


def sync_catalog_html() -> None:
    src = MODULES / "M04-employee" / "ui-preview" / "employee-profile" / "employees-list.html"
    dst = MODULES / "M02-organization" / "ui-preview" / "catalog.html"
    html = read(src)
    html = re.sub(r"<title>[^<]+</title>", "<title>M02 — Danh mục (/catalog)</title>", html)
    html = html.replace("M04 employee", "M02 organization")
    html = html.replace("employee-profile — Hồ sơ lõi", "catalog — Danh mục")
    html = html.replace("employees-list.html", "catalog.html")
    start = '<section class="ds-card ds-frame">'
    end = "    </main>\n  </body>"
    body = r"""<section class="ds-card ds-frame">
  <div class="ds-meta ds-meta--inset"><span><strong>Route</strong> <code class="ds-mono text-xs">/catalog</code></span><span><strong>Component</strong> catalog-page.tsx</span></div>
  <h2 class="ds-heading">Danh mục tổ chức</h2>
  <p class="ds-subheading">Một trang, bốn tab phân đoạn: <strong>Cơ cấu</strong> (cây + bảng đơn vị) · <strong>Cấp bậc</strong> · <strong>Chức danh</strong> · <strong>Ca làm việc</strong>. Tab Cơ cấu lọc bảng theo nút chọn trên cây.</p>
  <div class="rounded-lg border border-border overflow-hidden bg-background">
    <div class="ds-page--app min-h-[32rem]">
      <header class="ds-topbar ds-topbar--app">
        <nav class="ds-crumb" aria-label="Breadcrumb"><span>Hệ thống</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg><b>Danh mục</b></nav>
      </header>
      <main class="ds-shell-content ds-stack ds-gap-2">
        <p class="text-sm text-muted-foreground max-w-3xl">Dữ liệu gốc cho tổ chức, chức danh và ca. Thiết lập trước khi nhập hồ sơ nhân viên.</p>
        <div class="ds-segmented-tabs" role="tablist" aria-label="Catalog tabs">
          <button type="button" class="ds-segmented-tabs__btn ds-segmented-tabs__btn--active" role="tab" aria-selected="true">Cơ cấu</button>
          <button type="button" class="ds-segmented-tabs__btn" role="tab">Cấp bậc</button>
          <button type="button" class="ds-segmented-tabs__btn" role="tab">Chức danh</button>
          <button type="button" class="ds-segmented-tabs__btn" role="tab">Ca làm việc</button>
        </div>
        <div class="grid min-h-0 flex-1 gap-2 lg:grid-cols-[minmax(240px,320px)_1fr]">
          <aside class="ds-org-tree" aria-label="Cây đơn vị">
            <button type="button" class="ds-org-tree__row ds-org-tree__row--selected"><span class="text-faint">▾</span><span class="font-medium">Balitex</span><span class="ds-mono text-xs text-muted-foreground ml-1">CTY</span></button>
            <button type="button" class="ds-org-tree__row" style="padding-left:1.25rem"><span class="text-faint">▸</span> Khối văn phòng</button>
            <button type="button" class="ds-org-tree__row" style="padding-left:2rem">Ban Giám đốc</button>
            <button type="button" class="ds-org-tree__row" style="padding-left:1.25rem"><span class="text-faint">▾</span> Nhà máy 1</button>
            <button type="button" class="ds-org-tree__row" style="padding-left:2rem">Chuyền may 01</button>
            <button type="button" class="ds-org-tree__row" style="padding-left:2rem">Chuyền may 02</button>
          </aside>
          <div class="ds-crud-panel min-h-[360px]">
            <div class="ds-crud-toolbar">
              <div class="ds-crud-toolbar__filters">
                <div class="ds-crud-search">
                  <svg class="ds-crud-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  <input class="ds-crud-search__input" type="search" placeholder="Tìm theo mã, tên, trạng thái" aria-label="Tìm kiếm" />
                </div>
              </div>
              <div class="ds-crud-toolbar__actions">
                <button type="button" class="ds-btn ds-btn--primary ds-btn--sm h-8 text-xs"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg> Thêm</button>
              </div>
            </div>
            <div class="ds-crud-scroll">
              <table class="ds-crud-table">
                <thead><tr>
                  <th class="ds-crud-th">Mã</th><th class="ds-crud-th">Tên</th><th class="ds-crud-th">Loại</th><th class="ds-crud-th">Đang hoạt động</th><th class="ds-crud-th ds-crud-th--actions">Thao tác</th>
                </tr></thead>
                <tbody>
                  <tr class="ds-crud-tr"><td class="ds-crud-td ds-mono text-xs">NM-01-CH01</td><td class="ds-crud-td">Chuyền may 01</td><td class="ds-crud-td">Tổ / chuyền</td><td class="ds-crud-td"><span class="ds-crud-badge ds-crud-badge--ok">Có</span></td><td class="ds-crud-td ds-crud-td--actions"><button type="button" class="ds-menu-trigger" aria-label="Menu"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></td></tr>
                  <tr class="ds-crud-tr"><td class="ds-crud-td ds-mono text-xs">NM-01-CH02</td><td class="ds-crud-td">Chuyền may 02</td><td class="ds-crud-td">Tổ / chuyền</td><td class="ds-crud-td"><span class="ds-crud-badge ds-crud-badge--ok">Có</span></td><td class="ds-crud-td ds-crud-td--actions"><button type="button" class="ds-menu-trigger" aria-label="Menu"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <p class="ds-hint">Preview chi tiết từng tab: <a class="text-cham" href="org-units/org-unit-tree.html">org-units</a> · <a class="text-cham" href="positions/job-grades.html">job-grades</a> · <a class="text-cham" href="positions/positions-list.html">positions-list</a>.</p>
      </main>
    </div>
  </div>
</section>
"""
    html = replace_between(html, start, end, body)
    write(dst, html)
    print("catalog.html")


def patch_permission_index() -> None:
    p = MODULES / "M01-auth-rbac" / "ui-preview" / "permission" / "index.html"
    html = read(p)
    banner = """        <div class="ds-alert ds-alert--warn">
          <p><strong>Chưa có trong app prototype</strong> — màn hình dưới đây theo <code class="ds-mono text-xs">features/permission/feature.md</code> (RBAC động). App hiện tại dùng <code class="ds-mono text-xs">can()</code> tĩnh và quản lý tài khoản tại <code class="ds-mono text-xs">/users</code> only.</p>
        </div>
"""
    if "Chưa có trong app prototype" not in html:
        html = html.replace(
            '<p class="ds-subheading">Thứ tự dependency:',
            banner + '        <p class="ds-subheading">Thứ tự dependency:',
            1,
        )
    write(p, html)
    print("permission/index.html")


def patch_employee_detail_primary() -> None:
    p = MODULES / "M04-employee" / "ui-preview" / "employee-profile" / "employee-detail.html"
    html = read(p)
    old_crumb = "<span>Hồ sơ nhân sự</span>"
    html = html.replace(old_crumb, "<span>Con người</span>", 3)
    old_name = "Trần Quốc Bảo"
    html = html.replace(old_name, "Nguyễn Thị Lan", 1)
    old_code_line = '<p class="ds-caption">Mã <span class="ds-mono">BL-0001</span> · Tài khoản M01: <span class="ds-mono">bao.tq</span> (mẫu)</p>'
    new_code_line = '<p class="ds-caption">Mã <span class="ds-mono">BL-0001</span> · Dialog trên <code class="ds-mono text-xs">/hr</code> (không đổi route)</p>'
    if old_code_line in html:
        html = html.replace(old_code_line, new_code_line, 1)
    write(p, html)
    print("employee-detail.html (partial)")


def update_app_ui_map() -> None:
    p = MODULES / "APP_UI_MAP.md"
    text = read(p)
    extra = """

## Sync rules (strict)

| Layer | Implemented routes (`src/`) | Not in app yet |
|-------|------------------------------|----------------|
| **UI preview** | Must match rendered React UI (components, copy via `messages.ts` vi, CrudDataTable, dialogs, tabs). | Must match `features/**/feature.md` + design system; mark with alert **Chưa có trong app prototype**. |
| **feature.md `UI` paragraph** | Describe prototype behaviour. | Describe planned API/UI; note static RBAC shortcut if any. |
| **module_overview.md** | List shipped routes and patterns. | Defer permission admin, attendance, etc. |

## Changelog

- **2026-12-08** — Full pass: `employees-list`, `users`, `sign-in`, `catalog.html`, permission hub banner; snippets `B-design-system/snippets/ds-crud-components.css`.
"""
    if "## Sync rules (strict)" not in text:
        text = text.rstrip() + extra
    text = text.replace(
        "| Tab **Ca** | `shifts` CRUD | (no dedicated preview yet) | Mock data only |",
        "| Tab **Ca** | `shifts` CRUD | `catalog.html` (tab Ca) · dialog CRUD in app | Mock data only |",
    )
    text = text.replace(
        "| `/catalog` (tabs) | Yes | Per-feature HTML (split) | **Single page** with 4 tabs: Cơ cấu · Cấp bậc · Chức danh · Ca làm việc (`catalog-page.tsx`) |",
        "| `/catalog` (tabs) | Yes | `M02-organization/ui-preview/catalog.html` (+ per-feature HTML) | **Single page** with 4 tabs: Cơ cấu · Cấp bậc · Chức danh · Ca làm việc (`catalog-page.tsx`) |",
    )
    write(p, text)
    print("APP_UI_MAP.md")


def patch_m02_hub() -> None:
    p = MODULES / "M02-organization" / "ui-preview" / "index.html"
    html = read(p)
    if "catalog.html" not in html:
        html = html.replace(
            "<ul class=\"list-disc pl-5 ds-stack text-sm\">",
            "<ul class=\"list-disc pl-5 ds-stack text-sm\">\n          <li><a class=\"text-cham font-medium\" href=\"catalog.html\">catalog.html</a> — <strong>App /catalog</strong> (4 tab, khớp prototype)</li>",
            1,
        )
    write(p, html)
    print("M02 ui-preview/index.html")


def main() -> None:
    sync_users_html()
    sync_sign_in_html()
    sync_catalog_html()
    patch_permission_index()
    patch_employee_detail_primary()
    update_app_ui_map()
    patch_m02_hub()
    import runpy

    runpy.run_path(str(Path(__file__).with_name("sync_m04_employee_previews.py")), run_name="__main__")


if __name__ == "__main__":
    main()