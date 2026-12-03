import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, "..");
const theme = fs.readFileSync(path.join(root, "B-ui-design-system/theme.css"), "utf8");

const body = `
  <body class="ds-page">
    <div class="ds-banner">Main layout mock — số liệu và menu có nhãn (mẫu), không phải spec feature</div>
    <div class="ds-shell">
      <aside class="ds-sidebar" aria-label="Điều hướng module">
        <div class="ds-sidebar__head">
          <div class="ds-logo">
            <span class="ds-logo__mark">B</span>
            <span class="ds-logo__wordmark">Balitex ERP</span>
          </div>
        </div>
        <nav class="ds-nav-group">
          <div class="ds-nav-group__label">Tổng quan</div>
          <div class="ds-nav">
            <a class="ds-nav-item ds-nav-item--active" href="#">Trang chủ</a>
          </div>
        </nav>
        <nav class="ds-nav-group">
          <div class="ds-nav-group__label">Nền tảng</div>
          <div class="ds-nav">
            <a class="ds-nav-item" href="#">Người dùng &amp; Phân quyền</a>
            <span class="ds-nav-item ds-nav-item--sample">Cơ cấu tổ chức (mẫu)</span>
            <span class="ds-nav-item ds-nav-item--sample">Quy trình phê duyệt (mẫu)</span>
          </div>
        </nav>
        <nav class="ds-nav-group">
          <div class="ds-nav-group__label">Con người</div>
          <div class="ds-nav">
            <span class="ds-nav-item ds-nav-item--sample">Nhân sự (mẫu)</span>
            <span class="ds-nav-item ds-nav-item--sample">Chấm công (mẫu)</span>
            <span class="ds-nav-item ds-nav-item--sample">Nghỉ phép (mẫu)</span>
          </div>
        </nav>
        <nav class="ds-nav-group">
          <div class="ds-nav-group__label">Sản xuất–KD</div>
          <div class="ds-nav">
            <span class="ds-nav-item ds-nav-item--sample">Sản xuất (mẫu)</span>
            <span class="ds-nav-item ds-nav-item--sample">Kho (mẫu)</span>
          </div>
        </nav>
        <nav class="ds-nav-group">
          <div class="ds-nav-group__label">Tài chính</div>
          <div class="ds-nav">
            <span class="ds-nav-item ds-nav-item--sample">Kế toán (mẫu)</span>
          </div>
        </nav>
        <nav class="ds-nav-group">
          <div class="ds-nav-group__label">Lãnh đạo</div>
          <div class="ds-nav">
            <span class="ds-nav-item ds-nav-item--sample">Dashboard (mẫu)</span>
          </div>
        </nav>
      </aside>
      <div class="ds-shell-main">
        <header class="ds-topbar">
          <div>
            <div class="ds-kicker">Trang chủ</div>
            <h1 class="ds-title">Tổng quan điều hành</h1>
          </div>
          <div class="ds-toolbar-actions">
            <button type="button" class="ds-btn ds-btn--ghost ds-btn--sm">VI · EN</button>
            <button type="button" class="ds-btn ds-btn--ghost ds-btn--sm">Nguyễn Văn A (mẫu)</button>
          </div>
        </header>
        <main class="ds-shell-content">
          <div class="ds-stack ds-gap-md">
            <p class="ds-caption">Các con số dưới đây là dữ liệu minh họa, không phải số liệu thật từ hệ thống.</p>
            <div class="ds-kpi-grid">
              <article class="ds-card ds-kpi">
                <span class="ds-subheading">Đơn hàng đang chạy (mẫu)</span>
                <span class="ds-kpi__value">128</span>
                <span class="ds-caption">+12% so với tuần trước (mẫu)</span>
              </article>
              <article class="ds-card ds-kpi">
                <span class="ds-subheading">Nhân sự đang làm (mẫu)</span>
                <span class="ds-kpi__value">1.842</span>
                <span class="ds-caption">3 nhà máy (mẫu)</span>
              </article>
              <article class="ds-card ds-kpi">
                <span class="ds-subheading">Tỷ lệ đúng hạn (mẫu)</span>
                <span class="ds-kpi__value">94,2%</span>
                <span class="ds-badge ds-badge--ok">Ổn định (mẫu)</span>
              </article>
            </div>
            <section class="ds-card ds-stack">
              <div>
                <h2 class="ds-heading">Đơn hàng ưu tiên (mẫu)</h2>
                <p class="ds-subheading">Bảng minh họa nhịp cột trong vùng nội dung</p>
              </div>
              <div class="ds-table-wrap">
                <table class="ds-table">
                  <thead>
                    <tr>
                      <th class="ds-th">Mã đơn (mẫu)</th>
                      <th class="ds-th">Khách (mẫu)</th>
                      <th class="ds-th">Chuyền (mẫu)</th>
                      <th class="ds-th">Hạn giao (mẫu)</th>
                      <th class="ds-th">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td class="ds-td ds-mono">PO-24088</td>
                      <td class="ds-td">Công ty ABC (mẫu)</td>
                      <td class="ds-td">Chuyền 3 — Nhà máy Bình Dương</td>
                      <td class="ds-td">15/12/2026</td>
                      <td class="ds-td"><span class="ds-badge ds-badge--ok">Đúng tiến độ (mẫu)</span></td>
                    </tr>
                    <tr>
                      <td class="ds-td ds-mono">PO-24102</td>
                      <td class="ds-td">Thương hiệu XYZ (mẫu)</td>
                      <td class="ds-td">Chuyền 1 — Nhà máy Long An</td>
                      <td class="ds-td">18/12/2026</td>
                      <td class="ds-td"><span class="ds-badge ds-badge--muted">Theo dõi (mẫu)</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  </body>`;

const html = `<!DOCTYPE html>
<html lang="vi">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Balitex ERP — Main layout (sample)</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <style type="text/tailwindcss">
${theme}
    </style>
  </head>
${body}
</html>
`;

fs.writeFileSync(path.join(dir, "main-layout.html"), html, "utf8");