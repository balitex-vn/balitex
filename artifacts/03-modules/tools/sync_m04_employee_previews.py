#!/usr/bin/env python3
"""Sync M04 employee-profile ui-preview HTML with src/ prototype."""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SNIPPETS = ROOT / "B-design-system" / "snippets" / "ds-crud-components.css"
EP = ROOT / "M04-employee" / "ui-preview" / "employee-profile"


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8")


def write(p: Path, text: str) -> None:
    p.write_text(text, encoding="utf-8")


def inject_snippet_css(html: str) -> str:
    snippet = read(SNIPPETS)
    if "ds-detail-grid" in html:
        return html
    anchor = "  .ds-mobile-card {"
    if anchor not in html:
        raise ValueError("ds-mobile-card anchor missing")
    return html.replace(anchor, snippet + "\n" + anchor, 1)


def replace_after_steps(html: str, new_body: str) -> str:
    marker = '</nav>\n      </section>\n      \n'
    i = html.find(marker)
    if i == -1:
        marker = "</nav>\n      </section>\n\n"
        i = html.find(marker)
    if i == -1:
        raise ValueError("steps section end not found")
    i = i + len(marker)
    j = html.rfind("    </main>")
    if j == -1:
        raise ValueError("main end not found")
    return html[:i] + new_body + "\n" + html[j:]


def fix_employees_list() -> None:
    p = EP / "employees-list.html"
    html = read(p)
    html = html.replace("<th class=\"ds-crud-th\">Họ tên</th>", "<th class=\"ds-crud-th\">Tên</th>")
    html = html.replace("<th class=\"ds-crud-th\">Số điện thoại</th>", "<th class=\"ds-crud-th\">Điện thoại</th>")
    old_seg = "  .ds-segmented-tabs {\n    @apply grid w-full max-w-3xl shrink-0 grid-cols-2 gap-0.5 rounded-lg border border-border bg-sunk p-0.5 sm:grid-cols-4;\n  }"
    new_seg = "  .ds-segmented-tabs {\n    @apply grid w-full shrink-0 grid-cols-2 gap-0.5 rounded-lg border border-border bg-sunk p-0.5 sm:grid-cols-3 lg:grid-cols-6;\n  }"
    html = html.replace(old_seg, new_seg)
    if "ds-dialog--xl" not in html:
        html = inject_snippet_css(html)
    write(p, html)
    print("employees-list.html")


DETAIL_BODY = r"""<section class="ds-card ds-frame">
  <div class="ds-meta ds-meta--inset"><span><strong>App</strong> <code class="ds-mono text-xs">EmployeeDetailDialog</code></span><span><strong>Route</strong> <code class="ds-mono text-xs">/hr</code> (không đổi URL)</span></div>
  <h2 class="ds-heading">Dialog chi tiết — tab Định danh</h2>
  <p class="ds-subheading">Khớp <code class="ds-mono text-xs">employee-detail-dialog.tsx</code>: header <code class="ds-mono text-xs">Tên (Mã)</code>, tab segmented 6 cột, panel cuộn, footer <strong>Chỉnh sửa hồ sơ</strong> + <strong>Đóng</strong>. Dữ liệu mẫu BL-0001 từ <code class="ds-mono text-xs">seed.ts</code>.</p>
  <div class="rounded-lg border border-border overflow-hidden bg-background">
    <div class="ds-page--app min-h-[28rem]">
      <header class="ds-topbar ds-topbar--app">
        <nav class="ds-crumb" aria-label="Breadcrumb"><span>Con người</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg><b>Hồ sơ nhân sự</b></nav>
      </header>
      <main class="ds-shell-content relative">
        <p class="ds-hint mb-2">Bảng phía sau (mờ) — <code class="ds-mono text-xs">HrPage</code> + <code class="ds-mono text-xs">CrudDataTable</code>.</p>
        <div class="ds-crud-panel opacity-40" aria-hidden="true">
          <div class="ds-crud-scroll min-h-[8rem]"><table class="ds-crud-table"><thead><tr><th class="ds-crud-th">Mã</th><th class="ds-crud-th">Tên</th><th class="ds-crud-th">Trạng thái</th></tr></thead><tbody><tr><td class="ds-crud-td ds-mono text-xs">BL-0001</td><td class="ds-crud-td">Nguyễn Thị Lan</td><td class="ds-crud-td">Đang làm</td></tr></tbody></table></div>
        </div>
        <div class="ds-scrim"></div>
        <div class="ds-dialog-scene relative z-10 -mt-32 border-0 bg-transparent p-0">
          <div class="ds-dialog ds-dialog--wide ds-dialog--xl mx-auto shadow-e3">
            <div class="ds-dialog-form-header">
              <span class="ds-dialog-form-icon" aria-hidden="true"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg></span>
              <h3 class="ds-dialog__title flex-1">Nguyễn Thị Lan (BL-0001)</h3>
            </div>
            <div class="ds-dialog__body flex min-h-[18rem] flex-col gap-3 pt-1">
              <nav class="ds-segmented-tabs" aria-label="Chi tiết hồ sơ">
                <span class="ds-segmented-tabs__btn ds-segmented-tabs__btn--active">Định danh</span>
                <span class="ds-segmented-tabs__btn">Liên hệ &amp; CCCD</span>
                <span class="ds-segmented-tabs__btn">Vị trí công tác</span>
                <span class="ds-segmented-tabs__btn">Quan hệ lao động</span>
                <span class="ds-segmented-tabs__btn">Lương &amp; bảo hiểm</span>
                <span class="ds-segmented-tabs__btn">Hồ sơ đính kèm</span>
              </nav>
              <div class="ds-detail-panel">
                <div class="ds-detail-grid">
                  <div class="ds-detail-field ds-detail-field--wide"><span class="ds-detail-field__label">Tên</span><span class="ds-detail-field__value text-base">Nguyễn Thị Lan</span></div>
                  <div class="ds-detail-field"><span class="ds-detail-field__label">Tên gọi</span><span class="ds-detail-field__value text-muted-foreground">—</span></div>
                  <div class="ds-detail-field"><span class="ds-detail-field__label">Giới tính</span><span class="ds-detail-field__value">Nữ</span></div>
                  <div class="ds-detail-field"><span class="ds-detail-field__label">Ngày sinh</span><span class="ds-detail-field__value tabular-nums">15/01/1992</span></div>
                  <div class="ds-detail-field"><span class="ds-detail-field__label">Nơi sinh</span><span class="ds-detail-field__value">Nghệ An</span></div>
                  <div class="ds-detail-field"><span class="ds-detail-field__label">Hôn nhân</span><span class="ds-detail-field__value">Độc thân</span></div>
                  <div class="ds-detail-field"><span class="ds-detail-field__label">Quốc tịch</span><span class="ds-detail-field__value">Việt Nam</span></div>
                  <div class="ds-detail-field"><span class="ds-detail-field__label">Dân tộc</span><span class="ds-detail-field__value">Kinh</span></div>
                </div>
              </div>
            </div>
            <div class="ds-dialog__footer">
              <button type="button" class="ds-btn ds-btn--outline"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg> Chỉnh sửa hồ sơ</button>
              <button type="button" class="ds-btn ds-btn--outline">Đóng</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</section>
<section class="ds-card ds-frame">
  <h2 class="ds-heading">Tab Liên hệ &amp; CCCD — che số CCCD</h2>
  <p class="ds-subheading">Hàm <code class="ds-mono text-xs">maskNationalId</code> trong dialog (6 ký tự đầu + •••• + 2 ký tự cuối).</p>
  <div class="rounded-lg border border-border bg-background p-4">
    <div class="ds-detail-panel max-w-3xl">
      <div class="ds-detail-grid">
        <div class="ds-detail-field"><span class="ds-detail-field__label">Số CCCD</span><span class="ds-detail-field__value font-mono">079092••••00</span></div>
        <div class="ds-detail-field"><span class="ds-detail-field__label">Ngày cấp CCCD</span><span class="ds-detail-field__value tabular-nums">10/05/2020</span></div>
        <div class="ds-detail-field ds-detail-field--wide"><span class="ds-detail-field__label">Nơi cấp CCCD</span><span class="ds-detail-field__value">Cục CSQLHC về TTXH</span></div>
        <div class="ds-detail-field"><span class="ds-detail-field__label">Điện thoại</span><span class="ds-detail-field__value tabular-nums">0901000001</span></div>
        <div class="ds-detail-field ds-detail-field--full"><span class="ds-detail-field__label">Chỗ ở hiện tại</span><span class="ds-detail-field__value">KCN VSIP 1, Thuận An, Bình Dương</span></div>
      </div>
    </div>
  </div>
</section>
<section class="ds-card ds-frame">
  <h2 class="ds-heading">Tab Hồ sơ đính kèm</h2>
  <p class="ds-subheading">Bảng 3 cột <code class="ds-mono text-xs">documentType</code> · <code class="ds-mono text-xs">title</code> · <code class="ds-mono text-xs">fileName</code> — không upload trên dialog chi tiết (upload trong form).</p>
  <div class="ds-table-wrap max-w-3xl">
    <table class="ds-table text-sm">
      <thead><tr><th class="ds-th">Loại tài liệu</th><th class="ds-th">Tiêu đề</th><th class="ds-th">Tên file</th></tr></thead>
      <tbody>
        <tr><td class="ds-td">Ảnh CCCD</td><td class="ds-td">Mặt trước</td><td class="ds-td font-mono text-xs">cccd_front.jpg</td></tr>
        <tr><td class="ds-td">Ảnh CCCD</td><td class="ds-td">Mặt sau</td><td class="ds-td font-mono text-xs">cccd_back.jpg</td></tr>
      </tbody>
    </table>
  </div>
  <p class="ds-hint mt-2"><code class="ds-mono text-xs">hr.detail.noDocuments</code> khi không có dòng nào.</p>
</section>
<section class="ds-card ds-frame">
  <h2 class="ds-heading">Mở chỉnh sửa từ footer</h2>
  <p class="ds-subheading"><strong>Chỉnh sửa hồ sơ</strong> đóng dialog chi tiết và mở <code class="ds-mono text-xs">EmployeeFormDialog</code> (mode edit) — xem <a class="text-cham font-medium" href="employee-form.html">employee-form.html</a>. URL legacy <code class="ds-mono text-xs">/hr/:id</code> redirect về <code class="ds-mono text-xs">/hr</code> + state.</p>
</section>
<section class="ds-card ds-frame">
  <div class="ds-alert ds-alert--warn"><p><strong>Chưa có trong app prototype</strong> — che lương theo vai trò (manager vs HR) mô tả trong <code class="ds-mono text-xs">feature.md</code> §6. Prototype hiện hiển thị đủ tab Lương &amp; bảo hiểm cho mọi user đăng nhập.</p></div>
</section>"""


FORM_BODY = r"""<section class="ds-card ds-frame" id="prototype">
  <div class="ds-meta ds-meta--inset"><span><strong>App</strong> <code class="ds-mono text-xs">EmployeeFormDialog</code></span><span><strong>Route</strong> <code class="ds-mono text-xs">/hr</code> + dialog</span></div>
  <h2 class="ds-heading">Tạo hồ sơ — một dialog cuộn</h2>
  <p class="ds-subheading">Khớp <code class="ds-mono text-xs">employee-form-dialog.tsx</code>: sáu <code class="ds-mono text-xs">DialogFormSection</code> (không wizard từng bước), validate toast theo nhóm, nút <strong>Lưu hồ sơ</strong> / <strong>Hủy</strong>.</p>
  <div class="rounded-lg border border-border overflow-hidden bg-background">
    <div class="ds-page--app min-h-[28rem]">
      <header class="ds-topbar ds-topbar--app">
        <nav class="ds-crumb" aria-label="Breadcrumb"><span>Con người</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg><b>Hồ sơ nhân sự</b></nav>
      </header>
      <main class="ds-shell-content">
        <div class="ds-dialog-scene">
          <div class="ds-dialog ds-dialog--wide ds-dialog--xl mx-auto">
            <div class="ds-dialog-form-header">
              <span class="ds-dialog-form-icon ds-dialog-form-icon--primary" aria-hidden="true"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M5 12h14"/><path d="M12 5v14"/></svg></span>
              <div class="min-w-0 flex-1">
                <h3 class="ds-dialog__title">Thêm hồ sơ nhân viên</h3>
                <p class="ds-caption mt-0.5">Cuộn qua từng phần bên dưới. Mã BL-xxxx được cấp tự động khi lưu.</p>
              </div>
            </div>
            <div class="ds-dialog__body max-h-[26rem] space-y-0 overflow-y-auto">
              <p class="ds-hint pb-2">Mã nhân viên (BL-xxxx) được hệ thống cấp tự động khi lưu.</p>
              <motion/div class="ds-form-section">
                <h4 class="ds-form-section-title">Định danh</h4>
                <div class="mt-2 grid gap-3 sm:grid-cols-2">
                  <div class="ds-field sm:col-span-2"><label class="ds-label">Tên <span class="text-destructive">*</span></label><input class="ds-input" value="Bùi Thị Nga" readonly /></div>
                  <div class="ds-field"><label class="ds-label">Giới tính</label><select class="ds-select"><option selected>Nữ</option></select></div>
                  <div class="ds-field"><label class="ds-label">Ngày sinh</label><input class="ds-input" type="date" value="1995-03-20" readonly /></div>
                </motion/div>
              </motion/div>
              <div class="ds-form-section">
                <h4 class="ds-form-section-title">Liên hệ &amp; CCCD</h4>
                <motion/div class="mt-2 grid gap-3 sm:grid-cols-2">
                  <motion/div class="ds-field"><label class="ds-label">Số CCCD <span class="text-destructive">*</span></label><input class="ds-input" value="079092012346" readonly /></motion/div>
                  <div class="ds-field"><label class="ds-label">Điện thoại <span class="text-destructive">*</span></label><input class="ds-input" value="0901000010" readonly /></div>
                </motion/div>
              </motion/div>
              <div class="ds-form-section">
                <h4 class="ds-form-section-title">Vị trí công tác</h4>
                <p class="ds-caption mt-1">Chọn <code class="ds-mono text-xs">orgUnitId</code> → khối/đơn vị/bộ phận chỉ đọc (<code class="ds-mono text-xs">orgPlacementLabels</code>).</p>
                <div class="ds-panel mt-2 text-sm"><p class="text-xs font-medium text-muted-foreground">Thông tin đơn vị (chỉ đọc)</p><div class="mt-2 grid gap-2 sm:grid-cols-3"><motion/div><span class="text-muted-foreground">Khối</span><p>Sản xuất</p></motion/div><div><span class="text-muted-foreground">Đơn vị</span><p>Nhà máy 1</p></div><div><span class="text-muted-foreground">Bộ phận</span><p>Chuyền may 02</p></div></motion/div></motion/div>
              </motion/div>
              <motion/div class="ds-form-section">
                <h4 class="ds-form-section-title">Quan hệ lao động</h4>
                <p class="ds-caption">Trạng thái <strong>Thử việc</strong> / <strong>Nghỉ việc</strong> — khi Nghỉ việc hiện thêm ngày làm cuối &amp; lý do.</p>
              </motion/div>
              <motion/div class="ds-form-section">
                <h4 class="ds-form-section-title">Lương &amp; bảo hiểm</h4>
                <p class="ds-caption">Bắt buộc: tên NH, số TK, lương gross (&gt; 0).</p>
              </motion/div>
              <motion/div class="ds-form-section">
                <h4 class="ds-form-section-title">Hồ sơ đính kèm</h4>
                <p class="ds-caption">File CCCD mặt trước/sau, HĐLĐ — metadata khi lưu prototype.</p>
              </motion/div>
            </motion/div>
            <div class="ds-dialog__footer">
              <button type="button" class="ds-btn ds-btn--outline">Hủy</button>
              <button type="button" class="ds-btn ds-btn--primary min-w-[7.5rem]">Lưu hồ sơ</button>
            </div>
          </motion/div>
        </motion/div>
      </main>
    </motion/div>
  </motion/div>
</section>
<section class="ds-card ds-frame">
  <h2 class="ds-heading">Chỉnh sửa hồ sơ</h2>
  <p class="ds-subheading">Title <code class="ds-mono text-xs">hr.wizard.editTitle</code>, mô tả <code class="ds-mono text-xs">hr.wizard.editingCode</code>, icon bút, nút <strong>Lưu thay đổi</strong>.</p>
  <div class="ds-dialog ds-dialog--wide ds-dialog--xl mx-auto max-w-3xl border border-border shadow-e2">
    <div class="ds-dialog-form-header">
      <span class="ds-dialog-form-icon text-amber-600" aria-hidden="true"><svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></span>
      <div><h3 class="ds-dialog__title">Chỉnh sửa hồ sơ nhân viên</h3><p class="ds-caption">Đang chỉnh sửa mã BL-0001. Thay đổi chỉ được ghi khi bạn bấm Lưu.</p></div>
    </div>
    <div class="ds-dialog__footer"><button class="ds-btn ds-btn--outline">Hủy</button><button class="ds-btn ds-btn--primary">Lưu thay đổi</button></Interaction/div>
  </motion/div>
</section>
<section class="ds-card ds-frame">
  <h2 class="ds-heading">Validation &amp; lưu</h2>
  <p class="ds-subheading">Lỗi nhóm → <code class="ds-mono text-xs">toast.error</code> (vd. <code class="ds-mono text-xs">hr.wizard.error.identity</code>). Thành công → đóng dialog + mở chi tiết nhân viên vừa lưu.</p>
  <div class="ds-toast ds-toast--ok relative ml-auto max-w-md shadow-e1" role="status">Đã tạo hồ sơ nhân viên BL-0024</motion/div>
</section>
<section class="ds-card ds-frame">
  <div class="ds-alert ds-alert--info"><p>Các khung <strong>wizard từng bước</strong> trong bản thiết kế API (<code class="ds-mono text-xs">POST /employees</code>) không khớp app — prototype dùng <strong>một dialog</strong> như trên. Chi tiết trường: <a class="text-cham font-medium" href="../../features/employee-profile/feature.md">feature.md</a>.</p></motion/div>
</section>"""


ARCHIVE_BODY = r"""<section class="ds-card ds-frame">
  <div class="ds-alert ds-alert--warn"><p><strong>Chưa có trong app prototype</strong> — không có màn/dialog &quot;Lưu trữ&quot; riêng. Trong app: đặt <strong>Trạng thái</strong> = <strong>Nghỉ việc</strong> trong <code class="ds-mono text-xs">EmployeeFormDialog</code>; bản ghi biến mất khỏi danh sách (<code class="ds-mono text-xs">rowFilter</code> ẩn <code class="ds-mono text-xs">resigned</code> / <code class="ds-mono text-xs">isActive=false</code>).</p></div>
</section>
<section class="ds-card ds-frame">
  <h2 class="ds-heading">Prototype — nghỉ việc qua form</h2>
  <p class="ds-subheading">Khớp <code class="ds-mono text-xs">employee-form-dialog.tsx</code> khi <code class="ds-mono text-xs">draft.status === &quot;resigned&quot;</code>.</p>
  <div class="rounded-lg border border-border bg-background p-4">
    <div class="grid gap-3 sm:grid-cols-2 max-w-xl">
      <div class="ds-field"><label class="ds-label">Trạng thái</label><select class="ds-select"><option>Đang làm</option><option>Thử việc</option><option selected>Nghỉ việc</option></select></div>
      <div class="ds-field"><label class="ds-label">Ngày làm việc cuối</label><input class="ds-input" type="date" value="2026-11-01" readonly /></motion/div>
      <div class="ds-field sm:col-span-2"><label class="ds-label">Lý do nghỉ</label><input class="ds-input" value="Chuyển công ty" readonly /></div>
    </motion/div>
    <p class="ds-hint mt-3">Sau <strong>Lưu thay đổi</strong>, BL-xxxx không còn trên <a class="text-cham" href="employees-list.html">employees-list.html</a> (23 bản ghi, không tính nghỉ việc).</p>
  </motion/div>
</section>
<section class="ds-card ds-frame">
  <h2 class="ds-heading">Thiết kế tương lai — dialog lưu trữ</h2>
  <p class="ds-subheading">Theo <code class="ds-mono text-xs">feature.md</code> (PATCH / archive) — chưa implement.</p>
  <motion/div class="ds-dialog-scene"><div class="ds-dialog max-w-md"><motion/div class="ds-dialog__header"><h3 class="ds-dialog__title">Xác nhận lưu trữ</h3></motion/div><div class="ds-dialog__body"><p class="ds-body">Lưu trữ <strong>Nguyễn Thị Lan (BL-0001)</strong>? Hồ sơ ẩn khỏi danh sách mặc định.</p></motion/div><div class="ds-dialog__footer"><button class="ds-btn ds-btn--outline">Hủy</button><button class="ds-btn ds-btn--danger">Lưu trữ</button></motion/div></motion/div></motion/div>
</section>"""


def fix_detail_form_archive() -> None:
    for name, body in [
        ("employee-detail.html", DETAIL_BODY),
        ("employee-form.html", FORM_BODY),
        ("employee-archive.html", ARCHIVE_BODY),
    ]:
        p = EP / name
        html = inject_snippet_css(read(p))
        html = replace_after_steps(html, body)
        # fix typos from template
        for bad, good in [
            ("<motion/", "<"),
            ("</motion/", "</"),
            ("</Interaction/", "</"),
        ]:
            html = html.replace(bad, good)
        write(p, html)
        print(name)


def patch_index() -> None:
    p = EP / "index.html"
    html = read(p)
    old = "    <li><a class=\"text-cham hover:underline\" href=\"employee-archive.html\">employee-archive.html</a> — Lưu trữ</li>"
    new = "    <li><a class=\"text-cham hover:underline\" href=\"employee-archive.html\">employee-archive.html</a> — Nghỉ việc / lưu trữ (spec; prototype = status trong form)</li>"
    if old in html:
        html = html.replace(old, new, 1)
    write(p, html)
    print("index.html")


def main() -> None:
    fix_employees_list()
    fix_detail_form_archive()
    patch_index()


if __name__ == "__main__":
    main()