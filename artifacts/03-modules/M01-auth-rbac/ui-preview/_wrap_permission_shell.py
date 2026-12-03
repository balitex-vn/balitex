"""Wrap permission preview frames in ds-shell + sidebar from main-layout."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LAYOUT = ROOT.parent.parent / "C-main-layout" / "main-layout.html"

NOTIFY_SVG = """<svg class="ds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>"""


def sidebar_snippet() -> str:
    html = LAYOUT.read_text(encoding="utf-8")
    m = re.search(r"(<aside class=\"ds-sidebar\".*?</aside>)", html, re.S)
    if not m:
        raise SystemExit("sidebar not found")
    s = m.group(1)
    s = re.sub(
        r'<a class="ds-nav-item ds-nav-item--active" href="#">',
        '<a class="ds-nav-item" href="#">',
        s,
        count=1,
    )
    s = s.replace(
        '<a class="ds-nav-item" href="#">\n'
        "                <svg class=\"ds-nav-item__icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.85\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/></svg>\n"
        "                <span class=\"ds-nav-item__label\">Người dùng &amp; Phân quyền</span>\n"
        "              </a>",
        '<span class="ds-nav-item ds-nav-item--active" title="Người dùng &amp; Phân quyền">\n'
        "                <svg class=\"ds-nav-item__icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.85\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/></svg>\n"
        "                <span class=\"ds-nav-item__label\">Người dùng &amp; Phân quyền</span>\n"
        "              </span>",
        1,
    )
    return s


def topbar(title: str) -> str:
    return f"""<header class="ds-topbar">
              <div class="ds-topbar__lead">
                <div class="ds-kicker">M01 · Phân quyền</div>
                <h1 class="ds-title">{title}</h1>
              </div>
              <div class="ds-toolbar-actions">
                <button type="button" class="ds-icon-btn" title="Thông báo (mẫu)" aria-label="Thông báo (mẫu)">
                  {NOTIFY_SVG}
                </button>
                <button type="button" class="ds-user-chip">
                  <span class="ds-avatar ds-avatar--sm">NA</span>
                  <span class="truncate">Nguyễn Văn A (mẫu)</span>
                </button>
              </div>
            </header>"""


def wrap_section(section: str, sidebar: str) -> str:
    if "rounded-ds-lg border border-line overflow-hidden bg-canvas" in section:
        return section
    h2m = re.search(r"<h2 class=\"ds-heading\">([^<]+)</h2>", section)
    if not h2m:
        return section
    title = h2m.group(1).strip()
    split = re.split(
        r"(<p class=\"ds-subheading\">.*?</p>\s*)",
        section,
        maxsplit=1,
        flags=re.S,
    )
    if len(split) < 3:
        return section
    head = split[0] + split[1]
    body = split[2].rsplit("</section>", 1)[0].strip()
    wrapped = f"""{head}
        <div class="rounded-ds-lg border border-line overflow-hidden bg-canvas">
          <div class="ds-shell min-h-[26rem] lg:min-h-[28rem]">
            {sidebar}
            <div class="ds-shell-main">
              {topbar(title)}
              <main class="ds-shell-content">
                {body}
              </main>
            </div>
          </div>
        </div>
    
      </section>"""
    return wrapped


def process_file(path: Path, sidebar: str) -> None:
    text = path.read_text(encoding="utf-8")
    main_chunk = text.split("<main", 1)[1].split("</main>", 1)[0]
    sections = re.findall(
        r"(<section class=\"ds-card ds-stack\">.*?</section>)",
        main_chunk,
        re.S,
    )
    if not sections:
        return
    updated = main_chunk
    for sec in sections:
        if "ds-meta ds-meta--inset" not in sec:
            continue
        new_sec = wrap_section(sec, sidebar)
        updated = updated.replace(sec, new_sec, 1)
    new_text = text.replace(main_chunk, updated, 1)
    path.write_text(new_text, encoding="utf-8")
    print("wrapped", path.name)


def main() -> None:
    sb = sidebar_snippet()
    for name in (
        "user-assignments.html",
        "permissions-catalog.html",
        "roles.html",
        "access-check.html",
    ):
        process_file(ROOT / "permission" / name, sb)
    Path(__file__).unlink()


if __name__ == "__main__":
    main()