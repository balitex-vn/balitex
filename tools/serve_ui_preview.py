#!/usr/bin/env python3
"""Serve a ui-preview folder so links between HTML screens open.

Cursor's built-in HTML preview (file+.vscode-resource.vscode-cdn.net) returns
"not found" for a link to another HTML file, even when that file is on disk.
The hrefs in the preview are already relative and correct. Open the printed
http URL in a browser (or pass --open).

Usage:
    python tools/serve_ui_preview.py artifacts/03-modules/M02-organization/ui-preview
    python tools/serve_ui_preview.py path/to/ui-preview --port 8765 --no-open
"""

from __future__ import annotations

import argparse
import functools
import http.server
import socket
import webbrowser
from pathlib import Path


def free_port(host: str, start: int, attempts: int = 20) -> int:
    for port in range(start, start + attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind((host, port))
            except OSError:
                continue
            return port
    raise SystemExit(f"No free port in {start}..{start + attempts - 1}")


def serve_root(ui_preview: Path) -> Path:
    """Directory that still contains every relative link on a screen file."""
    module_dir = ui_preview.parent
    artifact_root = module_dir.parent
    if (module_dir / "features").is_dir() and artifact_root.is_dir():
        return artifact_root
    return ui_preview


def entry_urls(ui_preview: Path, serve_at: Path, base: str) -> list[str]:
    urls = []
    try:
        prefix = ui_preview.resolve().relative_to(serve_at.resolve()).as_posix()
    except ValueError:
        prefix = ""
    hub = ui_preview / "index.html"
    if hub.is_file():
        urls.append(f"{base}/{prefix}/index.html" if prefix else f"{base}/index.html")
    for child in sorted(ui_preview.iterdir()):
        if child.is_dir() and (child / "index.html").is_file():
            urls.append(
                f"{base}/{prefix}/{child.name}/index.html" if prefix else f"{base}/{child.name}/index.html"
            )
    return urls


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="Path to a module ui-preview directory")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument(
        "--open",
        dest="open_browser",
        action=argparse.BooleanOptionalAction,
        default=True,
        help="Open the hub URL in the system browser (default: open)",
    )
    args = parser.parse_args()

    ui_preview = args.root.resolve()
    if not ui_preview.is_dir():
        raise SystemExit(f"Not a directory: {ui_preview}")
    if ui_preview.name != "ui-preview" and not (ui_preview / "index.html").is_file():
        raise SystemExit(f"Pass a ui-preview directory: {ui_preview}")

    root = serve_root(ui_preview)
    port = free_port(args.host, args.port)
    base = f"http://{args.host}:{port}"
    urls = entry_urls(ui_preview, root, base)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
    server = http.server.ThreadingHTTPServer((args.host, port), handler)

    print(f"Serving {root}")
    print("Cursor's built-in HTML preview cannot follow links to other HTML files.")
    print("Use one of these URLs:")
    if urls:
        for url in urls:
            print(f"  {url}")
    else:
        print(f"  {base}/")
    print("Stop with Ctrl+C.")

    if args.open_browser and urls:
        webbrowser.open(urls[0])

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()