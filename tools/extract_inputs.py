#!/usr/bin/env python3
"""Extract module input files to markdown for the module-design pipeline.

Every file except ``manifest.yaml`` is renamed to snake_case first
(``A B.xlsx`` and ``a-b.xlsx`` become ``a_b.xlsx``). File bytes are not
edited. ``.docx``, ``.xlsx``, and ``.csv`` then gain a sibling ``.md`` with
the same stem. That file starts with ``source`` and ``source_sha256``. A
``.md`` with no ``source`` front matter is used as itself. PDF, PPTX, images,
``.doc``, and ``.xls`` are listed and not extracted.

``manifest.yaml`` in the same directory is the link: original name, working
markdown name, both hashes, and ``extract_status``.

Usage:
    python tools/extract_inputs.py <inputs-dir>
    python tools/extract_inputs.py <inputs-dir> --decide keep
    python tools/extract_inputs.py <inputs-dir> --decide regenerate

Exit codes:
    0  manifest is current, or the directory is absent
    2  two files would share one snake_case name, two originals share a stem,
       or a user-written .md shares a stem
    3  one or more files failed to extract
    4  an extracted .md changed while its original did not; pass --decide

``--decide`` applies only while the original hash is unchanged. A changed
original is extracted again and overwrites the working markdown.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import io
import re
import sys
import unicodedata
from datetime import date, datetime
from pathlib import Path

W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
ORIGINAL_SUFFIXES = {".docx", ".xlsx", ".csv"}
SKIP_SUFFIXES = {
    ".pdf",
    ".pptx",
    ".ppt",
    ".xls",
    ".doc",
    ".docm",
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
}
EXIT_OK = 0
EXIT_CONFLICT = 2
EXIT_FAILED = 3
EXIT_HAND = 4


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    return sha256_bytes(path.read_bytes())


def fold_ascii(text: str) -> str:
    text = text.replace("đ", "d").replace("Đ", "D")
    decomposed = unicodedata.normalize("NFKD", text)
    return "".join(ch for ch in decomposed if not unicodedata.combining(ch))


def snake_case_name(filename: str) -> str:
    suffix = Path(filename).suffix.lower()
    stem = fold_ascii(Path(filename).stem)
    stem = re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", stem)
    stem = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1_\2", stem)
    stem = stem.lower()
    stem = re.sub(r"[^a-z0-9]+", "_", stem)
    stem = re.sub(r"_+", "_", stem).strip("_")
    if not stem:
        stem = "file"
    return f"{stem}{suffix}"


def rename_to(path: Path, new_name: str) -> Path:
    dest = path.with_name(new_name)
    if path.name == new_name:
        return path
    same_file = dest.exists() and path.resolve() == dest.resolve()
    if dest.exists() and not same_file:
        raise FileExistsError(new_name)
    if same_file:
        temporary = path.with_name(f".{path.stem}.snake-tmp")
        path.rename(temporary)
        temporary.rename(dest)
        return dest
    path.rename(dest)
    return dest


def set_front_matter_source(path: Path, new_source: str) -> tuple[str, str]:
    before = sha256_file(path)
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        return before, before
    end = text.find("\n---\n", 4)
    if end < 0:
        return before, before
    lines: list[str] = []
    changed = False
    for line in text[4:end].splitlines():
        key, sep, _raw = line.partition(":")
        if sep and key.strip() == "source":
            updated = f"source: {yaml_quote(new_source)}"
            changed = changed or updated != line
            lines.append(updated)
        else:
            lines.append(line)
    if not changed:
        return before, before
    path.write_text("---\n" + "\n".join(lines) + text[end:], encoding="utf-8", newline="\n")
    return before, sha256_file(path)


def normalize_input_names(directory: Path) -> tuple[list[str], set[str]]:
    notes: list[str] = []
    files = [
        path
        for path in directory.iterdir()
        if path.is_file() and path.name != "manifest.yaml" and not path.name.startswith(".")
    ]
    groups: dict[str, list[tuple[Path, str]]] = {}
    for path in files:
        target = snake_case_name(path.name)
        groups.setdefault(target.lower(), []).append((path, target))

    blocked: set[str] = set()
    renames: list[tuple[Path, str]] = []
    for group in groups.values():
        if len(group) > 1:
            names = " ".join(sorted(path.name for path, _target in group))
            notes.append(f"conflict: {names}")
            blocked.update(path.name for path, _target in group)
            continue
        path, target = group[0]
        if path.name != target:
            renames.append((path, target))

    rename_map: dict[str, str] = {}
    for path, target in renames:
        old_name = path.name
        rename_to(path, target)
        rename_map[old_name] = target
        notes.append(f"renamed: {old_name} -> {target}")

    hash_updates: dict[str, tuple[str, str]] = {}
    for path in list(directory.iterdir()):
        if not path.is_file() or path.suffix.lower() != ".md" or path.name.startswith("."):
            continue
        if path.name in blocked:
            continue
        matter = read_front_matter(path)
        if not matter:
            continue
        source = matter.get("source", "")
        if source not in rename_map:
            continue
        before, after = set_front_matter_source(path, rename_map[source])
        if before != after:
            hash_updates[path.name] = (before, after)

    manifest_path = directory / "manifest.yaml"
    rows = load_manifest(manifest_path)
    changed_manifest = False
    for row in rows:
        original = row.get("original", "")
        if original in rename_map:
            row["original"] = rename_map[original]
            changed_manifest = True
        working = row.get("working", "")
        if working in rename_map:
            row["working"] = rename_map[working]
            working = row["working"]
            changed_manifest = True
        update = hash_updates.get(working)
        if update and row.get("extracted_sha256") == update[0]:
            row["extracted_sha256"] = update[1]
            changed_manifest = True
    if changed_manifest:
        manifest_path.write_text(dump_manifest(rows), encoding="utf-8", newline="\n")
    return notes, blocked


def yaml_quote(value: str) -> str:
    return '"' + value.replace("\\", "\\\\").replace('"', '\\"') + '"'


def read_front_matter(path: Path) -> dict[str, str] | None:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        return None
    end = text.find("\n---\n", 4)
    if end < 0:
        return None
    block = text[4:end]
    found: dict[str, str] = {}
    for line in block.splitlines():
        if not line.strip() or line.strip().startswith("#"):
            continue
        key, sep, raw = line.partition(":")
        if not sep:
            continue
        found[key.strip()] = raw.strip().strip('"').strip("'")
    return found


def front_matter(source_name: str, source_hash: str) -> str:
    return (
        "---\n"
        f"source: {yaml_quote(source_name)}\n"
        f"source_sha256: {yaml_quote(source_hash)}\n"
        "---\n\n"
    )


def load_manifest(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        return []
    text = path.read_text(encoding="utf-8")
    rows: list[dict[str, str]] = []
    current: dict[str, str] | None = None
    for line in text.splitlines():
        if line.startswith("  - "):
            if current:
                rows.append(current)
            current = {}
            rest = line[4:]
            if rest.strip():
                key, sep, raw = rest.partition(":")
                if sep:
                    current[key.strip()] = raw.strip().strip('"')
            continue
        if current is None or not line.startswith("    "):
            continue
        key, sep, raw = line.strip().partition(":")
        if sep:
            current[key.strip()] = raw.strip().strip('"')
    if current:
        rows.append(current)
    return rows


def dump_manifest(rows: list[dict[str, str]]) -> str:
    keys = (
        "original",
        "working",
        "kind",
        "source_sha256",
        "extracted_sha256",
        "extract_status",
        "error",
    )
    lines = ["files:"]
    if not rows:
        lines.append("  []")
        return "\n".join(lines) + "\n"
    for row in rows:
        first = True
        for key in keys:
            prefix = "  - " if first else "    "
            first = False
            lines.append(f"{prefix}{key}: {yaml_quote(row.get(key, ''))}")
    return "\n".join(lines) + "\n"


def escape_cell(value: str) -> str:
    return value.replace("|", "\\|").replace("\n", " ").strip()


def markdown_table(rows: list[list[str]]) -> str:
    if not rows:
        return ""
    width = max(len(row) for row in rows)
    padded = [row + [""] * (width - len(row)) for row in rows]
    header = padded[0]
    lines = [
        "| " + " | ".join(escape_cell(cell) for cell in header) + " |",
        "| " + " | ".join("---" for _ in header) + " |",
    ]
    for row in padded[1:]:
        lines.append("| " + " | ".join(escape_cell(cell) for cell in row) + " |")
    return "\n".join(lines)


def heading_level(paragraph) -> int | None:
    style = paragraph.style
    if style is not None and style.name:
        match = re.match(r"Heading\s+([1-6])$", style.name.strip(), re.IGNORECASE)
        if match:
            return int(match.group(1))
    p_pr = paragraph._p.pPr
    if p_pr is not None and p_pr.outlineLvl is not None and p_pr.outlineLvl.val is not None:
        return min(6, int(p_pr.outlineLvl.val) + 1)
    return None


def style_list_marker(paragraph) -> str | None:
    style = paragraph.style
    if style is None or not style.name:
        return None
    name = style.name.lower()
    if "bullet" in name:
        return "- "
    if "number" in name:
        return "1. "
    if name.startswith("list"):
        return "- "
    return None


def list_marker(paragraph) -> str | None:
    p_pr = paragraph._p.pPr
    if p_pr is None or p_pr.numPr is None:
        return None
    ilvl_el = p_pr.numPr.ilvl
    ilvl = int(ilvl_el.val) if ilvl_el is not None and ilvl_el.val is not None else 0
    indent = "  " * ilvl
    num_id_el = p_pr.numPr.numId
    if num_id_el is None or str(num_id_el.val) in {"0", "None"}:
        return None
    try:
        numbering = paragraph.part.numbering_part._element
        num = None
        for child in numbering.findall(f"{W_NS}num"):
            if child.get(f"{W_NS}numId") == str(num_id_el.val):
                num = child
                break
        abstract_id = num.find(f"{W_NS}abstractNumId").get(f"{W_NS}val")
        abstract = None
        for child in numbering.findall(f"{W_NS}abstractNum"):
            if child.get(f"{W_NS}abstractNumId") == abstract_id:
                abstract = child
                break
        fmt = "bullet"
        for lvl in abstract.findall(f"{W_NS}lvl"):
            if lvl.get(f"{W_NS}ilvl") == str(ilvl):
                fmt = lvl.find(f"{W_NS}numFmt").get(f"{W_NS}val")
                break
        if fmt == "bullet":
            return f"{indent}- "
        return f"{indent}1. "
    except Exception:
        return f"{indent}- "


def paragraph_has_image(paragraph) -> bool:
    xml = paragraph._p.xml
    return "w:drawing" in xml or "w:pict" in xml or "a:blip" in xml


def extract_docx(path: Path) -> str:
    from docx import Document
    from docx.table import Table
    from docx.text.paragraph import Paragraph

    document = Document(str(path))
    blocks: list[str] = []
    for child in document.element.body.iterchildren():
        if child.tag == f"{W_NS}p":
            paragraph = Paragraph(child, document)
            text = paragraph.text.strip()
            image = paragraph_has_image(paragraph)
            if not text and not image:
                continue
            level = heading_level(paragraph)
            if level is not None and text:
                blocks.append("#" * level + " " + text)
            else:
                marker = list_marker(paragraph) or style_list_marker(paragraph)
                if text:
                    blocks.append((marker or "") + text)
            if image:
                blocks.append("Image omitted.")
        elif child.tag == f"{W_NS}tbl":
            table = Table(child, document)
            rows = [[cell.text for cell in row.cells] for row in table.rows]
            rendered = markdown_table(rows)
            if rendered:
                blocks.append(rendered)
    if not blocks:
        return "(empty)\n"
    return "\n\n".join(blocks) + "\n"


def cell_text(value) -> str:
    if value is None:
        return ""
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    if isinstance(value, datetime):
        return value.isoformat(sep=" ")
    if isinstance(value, date):
        return value.isoformat()
    return str(value)


def is_formula(value) -> bool:
    return isinstance(value, str) and value.startswith("=")


def extract_xlsx(path: Path) -> str:
    from openpyxl import load_workbook

    values_book = load_workbook(path, data_only=True, read_only=True)
    formula_book = load_workbook(path, data_only=False, read_only=True)
    sections: list[str] = []
    try:
        formula_by_title = {sheet.title: sheet for sheet in formula_book.worksheets}
        for value_sheet in values_book.worksheets:
            formula_sheet = formula_by_title.get(value_sheet.title)
            value_rows = [list(row) for row in value_sheet.iter_rows(values_only=True)]
            formula_rows = (
                [list(row) for row in formula_sheet.iter_rows(values_only=True)] if formula_sheet is not None else []
            )
            width = 0
            for row in value_rows + formula_rows:
                width = max(width, len(row))
            if width == 0:
                continue
            rendered_rows: list[list[str]] = []
            uncached = 0
            for index in range(max(len(value_rows), len(formula_rows))):
                values = value_rows[index] if index < len(value_rows) else []
                formulas = formula_rows[index] if index < len(formula_rows) else []
                rendered: list[str] = []
                for column in range(width):
                    cached = values[column] if column < len(values) else None
                    formula = formulas[column] if column < len(formulas) else None
                    if is_formula(formula):
                        if cached is None or (isinstance(cached, str) and cached.startswith("=")):
                            uncached += 1
                            rendered.append("")
                        else:
                            rendered.append(cell_text(cached))
                    else:
                        rendered.append(cell_text(cached if cached is not None else formula))
                rendered_rows.append(rendered)
            meaningful = any(any(cell.strip() for cell in row) for row in rendered_rows)
            if not meaningful and uncached == 0:
                continue
            if meaningful:
                while rendered_rows and not any(cell.strip() for cell in rendered_rows[-1]):
                    rendered_rows.pop()
                while rendered_rows and not any(cell.strip() for cell in rendered_rows[0]):
                    rendered_rows.pop(0)
            title = str(value_sheet.title).replace("\n", " ").strip() or "Sheet"
            body = [f"## {title}", ""]
            body.append(markdown_table(rendered_rows) if meaningful and rendered_rows else "(no cached values)")
            if uncached:
                body.append("")
                if uncached == 1:
                    body.append("1 formula cell had no cached value and was left blank.")
                else:
                    body.append(f"{uncached} formula cells had no cached value and were left blank.")
            sections.append("\n".join(body))
    finally:
        values_book.close()
        formula_book.close()
    if not sections:
        return "(empty)\n"
    return "\n\n".join(sections) + "\n"


def extract_csv(path: Path) -> str:
    raw = path.read_bytes()
    text = None
    for encoding in ("utf-8-sig", "utf-8", "cp1258"):
        try:
            text = raw.decode(encoding)
            break
        except UnicodeDecodeError:
            continue
    if text is None:
        raise ValueError("csv is not utf-8 or cp1258")
    rows = [[cell for cell in row] for row in csv.reader(io.StringIO(text))]
    while rows and not any(cell.strip() for cell in rows[-1]):
        rows.pop()
    while rows and not any(cell.strip() for cell in rows[0]):
        rows.pop(0)
    if not rows:
        return "(empty)\n"
    return markdown_table(rows) + "\n"


def extract_original(path: Path) -> str:
    suffix = path.suffix.lower()
    if suffix == ".docx":
        return extract_docx(path)
    if suffix == ".xlsx":
        return extract_xlsx(path)
    if suffix == ".csv":
        return extract_csv(path)
    raise ValueError(f"unsupported original {suffix}")


def row(
    original: str,
    working: str,
    kind: str,
    source_hash: str,
    extracted_hash: str,
    status: str,
    error: str = "",
) -> dict[str, str]:
    return {
        "original": original,
        "working": working,
        "kind": kind,
        "source_sha256": source_hash,
        "extracted_sha256": extracted_hash,
        "extract_status": status,
        "error": error,
    }


def previous_for(existing: list[dict[str, str]], original: str) -> dict[str, str] | None:
    for item in existing:
        if item.get("original") == original:
            return item
    return None


def write_working(path: Path, source_name: str, source_hash: str, body: str) -> str:
    path.write_text(front_matter(source_name, source_hash) + body, encoding="utf-8", newline="\n")
    return sha256_file(path)


def classify_directory(directory: Path, decide: str | None) -> tuple[list[dict[str, str]], list[str]]:
    rename_notes, blocked = normalize_input_names(directory)
    manifest_path = directory / "manifest.yaml"
    existing = load_manifest(manifest_path)
    files = sorted(
        (
            path
            for path in directory.iterdir()
            if path.is_file()
            and path.name != "manifest.yaml"
            and not path.name.startswith(".")
            and path.name not in blocked
        ),
        key=lambda path: path.name.lower(),
    )
    by_stem: dict[str, list[Path]] = {}
    skipped: list[Path] = []
    for path in files:
        suffix = path.suffix.lower()
        if suffix in ORIGINAL_SUFFIXES or suffix == ".md":
            by_stem.setdefault(path.stem.lower(), []).append(path)
        else:
            skipped.append(path)

    notes: list[str] = list(rename_notes)
    results: list[dict[str, str]] = []

    for stem in sorted(by_stem):
        group = by_stem[stem]
        originals = [path for path in group if path.suffix.lower() in ORIGINAL_SUFFIXES]
        markdowns = [path for path in group if path.suffix.lower() == ".md"]
        if len(originals) > 1 or (originals and markdowns and not extracted_pair(originals, markdowns)):
            names = " ".join(path.name for path in originals + markdowns)
            notes.append(f"conflict: {names}")
            for path in originals + markdowns:
                digest = sha256_file(path)
                results.append(
                    row(path.name, "", path.suffix.lower().lstrip("."), digest, "", "conflict", f"same stem as {names}")
                )
            continue
        if originals:
            results.append(sync_original(originals[0], markdowns[0] if markdowns else None, existing, decide, notes))
            continue
        if len(markdowns) == 1:
            path = markdowns[0]
            matter = read_front_matter(path)
            if matter and matter.get("source"):
                notes.append(f"failed: {path.name}: original {matter.get('source')} is missing")
                prior = previous_for(existing, matter.get("source", ""))
                results.append(
                    row(
                        matter.get("source", ""),
                        path.name,
                        Path(matter.get("source", "")).suffix.lower().lstrip("."),
                        prior.get("source_sha256", "") if prior else "",
                        sha256_file(path),
                        "failed",
                        f"original {matter.get('source')} is missing",
                    )
                )
            else:
                digest = sha256_file(path)
                notes.append(f"native: {path.name}")
                results.append(row(path.name, path.name, "md", digest, digest, "native"))
            continue
        names = " ".join(path.name for path in markdowns)
        notes.append(f"conflict: {names}")
        for path in markdowns:
            digest = sha256_file(path)
            results.append(row(path.name, "", "md", digest, "", "conflict", f"same stem as {names}"))

    for path in skipped:
        digest = sha256_file(path)
        kind = path.suffix.lower().lstrip(".") or "file"
        notes.append(f"skipped: {path.name}")
        results.append(row(path.name, "", kind, digest, "", "skipped", "stored only; not extracted"))

    for name in sorted(blocked):
        path = directory / name
        digest = sha256_file(path)
        kind = path.suffix.lower().lstrip(".") or "file"
        results.append(row(path.name, "", kind, digest, "", "conflict", "snake_case name already used"))

    results.sort(key=lambda item: (item["original"].lower(), item["working"].lower()))
    return results, notes


def extracted_pair(originals: list[Path], markdowns: list[Path]) -> bool:
    if len(originals) != 1 or len(markdowns) != 1:
        return False
    matter = read_front_matter(markdowns[0])
    if not matter:
        return False
    return matter.get("source") == originals[0].name


def sync_original(
    original: Path,
    working: Path | None,
    existing: list[dict[str, str]],
    decide: str | None,
    notes: list[str],
) -> dict[str, str]:
    source_hash = sha256_file(original)
    kind = original.suffix.lower().lstrip(".")
    working_name = original.stem + ".md"
    prior = previous_for(existing, original.name)
    prior_status = prior.get("extract_status", "") if prior else ""
    prior_source = prior.get("source_sha256", "") if prior else ""
    prior_extracted = prior.get("extracted_sha256", "") if prior else ""

    if working is not None and prior and prior_source == source_hash and prior_status in {"ok", "hand_edit"}:
        current = sha256_file(working)
        if current == prior_extracted:
            notes.append(f"kept: {working_name}")
            return row(original.name, working_name, kind, source_hash, current, "ok")
        if decide == "keep":
            notes.append(f"kept: {working_name}")
            return row(original.name, working_name, kind, source_hash, current, "ok")
        if decide != "regenerate":
            notes.append(f"hand_edit: {working_name}")
            return row(original.name, working_name, kind, source_hash, prior_extracted, "hand_edit")

    target = original.with_name(working_name)
    try:
        body = extract_original(original)
        extracted_hash = write_working(target, original.name, source_hash, body)
    except Exception as exc:
        message = str(exc) or exc.__class__.__name__
        notes.append(f"failed: {original.name}: {message}")
        kept_hash = sha256_file(target) if target.exists() else ""
        return row(
            original.name,
            working_name if target.exists() else "",
            kind,
            prior_source,
            kept_hash or prior_extracted,
            "failed",
            message,
        )
    notes.append(f"wrote: {working_name}")
    return row(original.name, working_name, kind, source_hash, extracted_hash, "ok")


def exit_code(results: list[dict[str, str]]) -> int:
    statuses = {item["extract_status"] for item in results}
    if "conflict" in statuses:
        return EXIT_CONFLICT
    if "failed" in statuses:
        return EXIT_FAILED
    if "hand_edit" in statuses:
        return EXIT_HAND
    return EXIT_OK


def status_line(code: int) -> str:
    return {
        EXIT_OK: "ok",
        EXIT_CONFLICT: "conflict",
        EXIT_FAILED: "failed",
        EXIT_HAND: "hand_edit",
    }[code]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Extract module inputs to markdown.")
    parser.add_argument("inputs_dir", help="Directory of original documents. Absent is a no-op.")
    parser.add_argument(
        "--decide",
        choices=("keep", "regenerate"),
        help="Resolve extracted markdown that was edited while the original hash is unchanged.",
    )
    args = parser.parse_args(argv)
    directory = Path(args.inputs_dir)
    if not directory.exists():
        print("INPUTS_STATUS absent")
        return EXIT_OK
    if not directory.is_dir():
        print(f"failed: {directory} is not a directory")
        print("INPUTS_STATUS failed")
        return EXIT_FAILED
    try:
        results, notes = classify_directory(directory, args.decide)
    except (OSError, ValueError) as exc:
        print(f"failed: manifest.yaml: {exc}")
        print("INPUTS_STATUS failed")
        return EXIT_FAILED
    (directory / "manifest.yaml").write_text(dump_manifest(results), encoding="utf-8", newline="\n")
    for note in notes:
        print(note)
    code = exit_code(results)
    print(f"INPUTS_STATUS {status_line(code)}")
    return code


if __name__ == "__main__":
    sys.exit(main())
