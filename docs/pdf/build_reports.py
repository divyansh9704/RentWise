#!/usr/bin/env python3
"""Build the two RentWise / HomeBase reports as polished PDFs.

Pipeline:
  Markdown -> semantic HTML (BeautifulSoup post-processing) -> styled A4 HTML
  -> Chromium print-to-PDF (Playwright) -> cover + body merge, outline, metadata.

Run:  python docs/pdf/build_reports.py
Deps: markdown, beautifulsoup4, pypdf, pymupdf (optional previews), playwright-core, Chrome.
"""
from __future__ import annotations

import html
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import markdown
from bs4 import BeautifulSoup, NavigableString, Tag
from pypdf import PdfReader, PdfWriter

HERE = Path(__file__).resolve().parent
DOCS = HERE.parent
PROJECT = DOCS.parent
BUILD = HERE / "_build"
PRINT_JS = HERE / "print_pdf.cjs"
NODE = shutil.which("node") or "node"

CHROME_CANDIDATES = [
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
]

BODY_CSS = r"""
@page { size: A4; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body {
  margin: 0; padding: 0; color: #1e293b;
  font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
  font-size: 10.2pt; line-height: 1.55;
}
.content { max-width: 100%; }
p { margin: 0 0 2.8mm; orphans: 3; widows: 3; }
strong { color: #0b1220; font-weight: 600; }
a { color: __ACCENT__; text-decoration: none; }
h1, h2, h3 { font-family: 'Segoe UI Semibold', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; color: #0b1220; }
h2 {
  font-size: 16pt; line-height: 1.25; margin: 8mm 0 3.5mm; padding-bottom: 2.2mm;
  border-bottom: 1.6pt solid __ACCENT__; break-after: avoid; letter-spacing: -0.2px;
}
h2:first-of-type { margin-top: 2mm; }
h3 { font-size: 11.6pt; margin: 5.5mm 0 1.6mm; break-after: avoid; }
.content h3::before {
  content: ''; display: inline-block; width: 2.2mm; height: 2.2mm; margin-right: 2mm;
  background: __ACCENT2__; border-radius: 0.6mm; vertical-align: 0.1em;
}
ul, ol { margin: 0 0 3.5mm; padding-left: 5mm; }
li { margin-bottom: 1.3mm; break-inside: avoid; }
li > p { margin-bottom: 1mm; }
table {
  width: 100%; border-collapse: separate; border-spacing: 0; margin: 3mm 0 5.5mm;
  font-size: 8.8pt; line-height: 1.45; border: 0.6pt solid #e2e8f0; border-radius: 2mm;
  break-inside: auto;
}
thead { display: table-header-group; }
th {
  background: #0b1220; color: #f8fafc; text-align: left; font-weight: 600;
  font-size: 7.6pt; letter-spacing: 0.4px; text-transform: uppercase;
  padding: 2.3mm 2.6mm; vertical-align: bottom;
}
th:first-child { border-top-left-radius: 2mm; }
th:last-child { border-top-right-radius: 2mm; }
td { padding: 2.1mm 2.6mm; border-top: 0.5pt solid #e2e8f0; vertical-align: top; word-wrap: break-word; }
tbody tr:nth-child(even) td { background: #f8fafc; }
tr { break-inside: avoid; }
code {
  font-family: 'Cascadia Mono', 'Consolas', monospace; font-size: 8.1pt;
  background: #f1f5f9; color: #334155; border: 0.4pt solid #e2e8f0;
  border-radius: 0.8mm; padding: 0.2mm 1mm;
}
blockquote {
  margin: 4mm 0 5mm; padding: 3.2mm 4mm; background: #fffbeb;
  border-left: 1mm solid #d97706; border-radius: 0 2mm 2mm 0;
  color: #78350f; font-size: 9.6pt; break-inside: avoid;
}
blockquote p { margin: 0; }
hr { display: none; }

.doc-meta {
  margin: 0 0 7mm; padding: 2mm 5mm; background: #f8fafc;
  border: 0.6pt solid #e2e8f0; border-radius: 2.5mm;
}
.doc-meta .row {
  display: grid; grid-template-columns: 33mm 1fr; gap: 4mm; align-items: baseline;
  padding: 2mm 0; border-bottom: 0.4pt solid #e2e8f0;
}
.doc-meta .row:last-child { border-bottom: none; }
.doc-meta .k {
  font-size: 7pt; letter-spacing: 0.8px; text-transform: uppercase;
  color: #64748b; font-weight: 600;
}
.doc-meta .v { font-size: 9.2pt; color: #1e293b; }
.doc-meta .v code { font-size: 8pt; }

table.tbl-before-after td:nth-child(2) { background: #fff8f8; }
table.tbl-before-after td:nth-child(3) { background: #f4fdf7; }
table.tbl-verify td:last-child { background: #f4fdf7; color: #166534; font-weight: 600; }
table.tbl-verify td:first-child { font-weight: 600; color: #0b1220; }

.tag {
  display: inline-block; font-size: 6.8pt; font-weight: 700; letter-spacing: 0.5px;
  padding: 0.3mm 1.5mm; border-radius: 0.8mm; margin-right: 1.4mm;
  text-transform: uppercase; vertical-align: 0.2mm;
}
.tag-before { background: #fee2e2; color: #b91c1c; }
.tag-after { background: #dcfce7; color: #15803d; }

.lbl {
  display: inline-block; font-size: 7pt; font-weight: 700; letter-spacing: 0.4px;
  text-transform: uppercase; padding: 0.2mm 1.4mm; border-radius: 0.8mm; margin-right: 1.6mm;
}
.lbl-idea { background: #eff6ff; color: #1d4ed8; }
.lbl-why { background: #f5f3ff; color: #6d28d9; }
.lbl-builds { background: #ecfeff; color: #0e7490; }
.lbl-effort { background: #fefce8; color: #a16207; }
.lbl-risk { background: #fef2f2; color: #b91c1c; }

.idea-card {
  break-inside: avoid; padding: 3.6mm 4.2mm 2.6mm; margin: 0 0 4mm;
  border: 0.6pt solid #e2e8f0; border-left: 1.2mm solid __ACCENT__;
  border-radius: 0 2.5mm 2.5mm 0; background: #fcfdfd;
}
.idea-card h3 { margin: 0 0 2.2mm; font-size: 11.4pt; }
.idea-card h3::before { display: none; }
.idea-card p { font-size: 9.5pt; margin-bottom: 1.5mm; }
.idea-card p:last-child { margin-bottom: 0; }

.badge {
  display: inline-block; font-size: 7.2pt; font-weight: 700;
  padding: 0.5mm 1.8mm; border-radius: 1mm; letter-spacing: 0.4px;
}
.badge-p0 { background: #fee2e2; color: #b91c1c; }
.badge-p1 { background: #ffedd5; color: #c2410c; }
.badge-p2 { background: #e0f2fe; color: #0369a1; }
.badge-p3 { background: #f1f5f9; color: #475569; }

.toc-page { break-after: page; position: relative; }
.toc-kicker {
  font-size: 8pt; letter-spacing: 2.2px; text-transform: uppercase;
  color: __ACCENT__; font-weight: 700; margin: 2mm 0 2mm;
}
.toc-title {
  font-family: 'Segoe UI Semibold', 'Segoe UI', sans-serif; font-size: 26pt;
  letter-spacing: -0.6px; margin: 0 0 5mm; color: #0b1220;
}
.toc-list { display: flex; flex-direction: column; }
a.toc-item {
  display: flex; align-items: baseline; color: inherit; padding: 0.9mm 0;
  text-decoration: none; break-inside: avoid;
}
a.toc-item.lvl3 { padding-left: 7mm; }
.toc-name { font-size: 9.2pt; color: #1e293b; font-weight: 600; line-height: 1.4; }
a.toc-item.lvl3 .toc-name { font-size: 8.6pt; font-weight: 400; color: #475569; }
.toc-leader { flex: 1; border-bottom: 0.4pt dotted #cbd5e1; margin: 0 2mm 1.2mm; min-width: 6mm; }
.toc-pg { font-size: 9pt; font-weight: 700; color: __ACCENT__; font-variant-numeric: tabular-nums; min-width: 6mm; text-align: right; }
.toc-note { margin-top: 7mm; font-size: 8pt; color: #94a3b8; }
"""

COVER_CSS = r"""
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
.cover {
  position: relative; width: 210mm; height: 297mm; overflow: hidden;
  background: #0b1220; color: #e2e8f0;
}
.cover .grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.07) 1px, transparent 1px);
  background-size: 11mm 11mm;
}
.glow { position: absolute; border-radius: 50%; }
.g1 {
  width: 125mm; height: 125mm; right: -32mm; top: -28mm;
  background: radial-gradient(circle at center, __ACCENT__ 0%, transparent 68%);
  opacity: 0.55;
}
.g2 {
  width: 155mm; height: 155mm; left: -48mm; bottom: -58mm;
  background: radial-gradient(circle at center, __ACCENT2__ 0%, transparent 70%);
  opacity: 0.33;
}
.watermark {
  position: absolute; right: -8mm; bottom: 34mm; font-size: 230pt; font-weight: 800;
  line-height: 1; color: rgba(255, 255, 255, 0.035); letter-spacing: -10px;
}
.inner {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  padding: 19mm 19mm 15mm;
}
.topline {
  display: flex; justify-content: space-between; align-items: center;
  padding-bottom: 4mm; border-bottom: 0.6pt solid rgba(148, 163, 184, 0.22);
  font-size: 7.6pt; letter-spacing: 2.2px; text-transform: uppercase; color: #94a3b8;
}
.topline .brand { color: #e2e8f0; font-weight: 600; }
.hero { margin-top: 34mm; }
.kicker {
  font-size: 8.2pt; letter-spacing: 2.6px; text-transform: uppercase;
  color: __ACCENT2__; font-weight: 700; margin-bottom: 6mm;
}
h1 {
  margin: 0; font-size: 50pt; line-height: 0.99; letter-spacing: -1.6px;
  font-weight: 700; color: #f8fafc;
}
.rule { width: 24mm; height: 2mm; background: __ACCENT__; border-radius: 1mm; margin: 9mm 0 6mm; }
.sub { margin: 0; max-width: 132mm; font-size: 12.2pt; line-height: 1.55; color: #94a3b8; }
.highlights { list-style: none; padding: 0; margin: 12mm 0 0; }
.highlights li {
  position: relative; padding-left: 6mm; margin-bottom: 2.6mm;
  font-size: 9.7pt; color: #cbd5e1;
}
.highlights li::before {
  content: ''; position: absolute; left: 0; top: 1.6mm;
  width: 2.2mm; height: 2.2mm; border-radius: 50%; background: __ACCENT2__;
}
.spacer { flex: 1; }
.stats { display: flex; gap: 3mm; margin-bottom: 9mm; }
.stat {
  flex: 1; padding: 3.2mm 3.4mm; border-radius: 2.5mm;
  background: rgba(255, 255, 255, 0.045);
  border: 0.6pt solid rgba(148, 163, 184, 0.22);
}
.stat b { display: block; font-size: 15.5pt; color: #ffffff; line-height: 1.1; }
.stat span {
  display: block; margin-top: 1.2mm; font-size: 6.9pt; letter-spacing: 0.6px;
  text-transform: uppercase; color: #94a3b8;
}
.meta {
  display: grid; grid-template-columns: 1fr 1fr; gap: 3.4mm 8mm;
  padding-top: 6mm; border-top: 0.6pt solid rgba(148, 163, 184, 0.2);
}
.meta .wide { grid-column: 1 / -1; }
.meta .k {
  display: block; font-size: 6.9pt; letter-spacing: 1px; text-transform: uppercase;
  color: #7c8ba1; margin-bottom: 0.8mm;
}
.meta .v { font-size: 8.9pt; color: #e2e8f0; }
.foot {
  display: flex; justify-content: space-between; margin-top: 8mm;
  font-size: 7.4pt; letter-spacing: 0.4px; color: #8194ad;
}
"""

REPORTS = [
    {
        "slug": "fixes",
        "src": DOCS / "FIXES_REPORT.md",
        "out": DOCS / "RentWise-Fixes-and-Optimization-Report.pdf",
        "doc_title": "RentWise / HomeBase - Fixes & Optimization Report",
        "header_left": "FIXES &amp; OPTIMIZATION REPORT",
        "footer_right": "8 November 2026",
        "cover": {
            "accent": "#0f766e",
            "accent2": "#2dd4bf",
            "kicker": "ENGINEERING REMEDIATION · POST-AUDIT",
            "title": "Fixes &amp;<br>Optimization<br>Report",
            "subtitle": (
                "A verified, end-to-end remediation pass across the React frontend, "
                "Spring Boot backend, FastAPI AI service, and data platform \u2014 with no "
                "change to UI, UX, or intended behavior."
            ),
            "doc_no": "REPORT 01 · 2026",
            "watermark": "01",
            "highlights": [
                "Fresh-database boot unblocked at the V12 migration",
                "Seven authorization and IDOR gaps closed",
                "All plaintext secrets removed from tracked files",
            ],
            "stats": [
                ("20/20", "Backend tests"),
                ("0", "Lint warnings"),
                ("30/30", "Frontend tests"),
                ("16/16", "AI tests"),
                ("0", "Plaintext secrets"),
            ],
            "meta": [
                ("Date", "8 November 2026", False),
                ("Status", "Complete \u2014 every verification suite green", False),
                (
                    "Scope",
                    "React frontend · Spring Boot backend · FastAPI AI service · "
                    "data, dbt &amp; analytics · infrastructure",
                    True,
                ),
            ],
        },
    },
    {
        "slug": "roadmap",
        "src": DOCS / "UNIQUE_FEATURES_ROADMAP.md",
        "out": DOCS / "RentWise-Unique-Feature-Roadmap.pdf",
        "doc_title": "RentWise / HomeBase - Unique Feature Roadmap",
        "header_left": "UNIQUE FEATURE ROADMAP",
        "footer_right": "8 November 2026",
        "cover": {
            "accent": "#b45309",
            "accent2": "#f59e0b",
            "kicker": "PRODUCT STRATEGY · PROPOSAL",
            "title": "Unique Feature<br>Roadmap",
            "subtitle": (
                "Twenty-four differentiated product ideas that compound the True Cost, "
                "commute, ranking, and concierge engines \u2014 prioritized by impact, "
                "differentiation, effort, and data readiness."
            ),
            "doc_no": "REPORT 02 · 2026",
            "watermark": "02",
            "highlights": [
                "P0 \u2014 True Cost Lock, Commute Reality Score, Negotiation Copilot",
                "P1 \u2014 Scam detector, Lease Explainer, Smart Alerts",
                "A suggested 90-day delivery sequence, shipped behind feature flags",
            ],
            "stats": [
                ("24", "Feature ideas"),
                ("4", "Priority tiers"),
                ("7", "P0 + P1 bets"),
                ("0", "Implemented"),
            ],
            "meta": [
                ("Date", "8 November 2026", False),
                ("Status", "Proposal only \u2014 nothing implemented", False),
                (
                    "Horizon",
                    "90-day suggested sequence · 24 ideas across 4 tiers · "
                    "prioritized by impact, differentiation, effort, and data readiness",
                    True,
                ),
            ],
        },
    },
]


# ---------------------------------------------------------------------------
# Markdown -> HTML
# ---------------------------------------------------------------------------

LIST_START = re.compile(r"^(\s*)([-*+]|\d+\.)\s+")


def normalize_list_breaks(text: str) -> str:
    """Ensure a list that follows a paragraph starts on its own block.

    CommonMark keeps ``Text:`` and an immediately following ``- item`` in the
    same paragraph, which renders as a run-on line in print.
    """
    out = []
    for line in text.splitlines():
        if LIST_START.match(line) and out:
            prev = out[-1]
            if (
                prev.strip()
                and not LIST_START.match(prev)
                and not prev.rstrip().endswith("|")
                and not prev.lstrip().startswith(">")
            ):
                out.append("")
        out.append(line)
    return "\n".join(out)


def convert_markdown(path: Path):
    text = normalize_list_breaks(path.read_text(encoding="utf-8"))
    md = markdown.Markdown(
        extensions=[
            "tables",
            "fenced_code",
            "sane_lists",
            "attr_list",
            "md_in_html",
            "def_list",
            "toc",
        ],
        extension_configs={"toc": {"permalink": False, "toc_depth": "1-3"}},
    )
    body = md.convert(text)
    return BeautifulSoup(body, "html.parser"), md.toc_tokens


def flatten_toc(tokens):
    entries = []

    def walk(items):
        for tok in items:
            if tok.get("level") in (2, 3):
                entries.append(
                    {
                        "level": tok["level"],
                        "id": tok["id"],
                        "name": html.unescape(re.sub(r"<[^>]+>", "", tok["name"])).strip(),
                    }
                )
            walk(tok.get("children", []))

    walk(tokens)
    return entries


def extract_doc_meta(soup: BeautifulSoup):
    """Pull the leading bold-label metadata lines into structured items.

    Markdown keeps adjacent ``**Date:** ...`` lines inside a single paragraph, so
    one paragraph may yield several label/value pairs.
    """
    items = []
    for el in [c for c in soup.contents if isinstance(c, Tag)]:
        if el.name != "p":
            break
        strongs = el.find_all("strong", recursive=False)
        if not strongs or not strongs[0].get_text(strip=True).endswith(":"):
            break

        label = None
        nodes = []
        for node in list(el.contents):
            if (
                isinstance(node, Tag)
                and node.name == "strong"
                and node.get_text(strip=True).endswith(":")
            ):
                if label is not None:
                    items.append((label, "".join(str(n) for n in nodes).strip()))
                label = node.get_text(strip=True).rstrip(":").strip()
                nodes = []
            elif label is not None:
                nodes.append(node)
        if label is not None:
            items.append((label, "".join(str(n) for n in nodes).strip()))
        el.decompose()
    return items


def humanize_date(value: str) -> str:
    match = re.fullmatch(r"\s*(\d{4})-(\d{2})-(\d{2})\s*", value)
    if not match:
        return value
    months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ]
    year, month, day = (int(part) for part in match.groups())
    return f"{day} {months[month - 1]} {year}"


def build_meta_panel(soup: BeautifulSoup, items):
    if not items:
        return
    panel = soup.new_tag("div")
    panel["class"] = "doc-meta"
    for label, value in items:
        if label.lower() == "date":
            value = humanize_date(value)
        row = soup.new_tag("div")
        row["class"] = "row"
        k = soup.new_tag("span")
        k["class"] = "k"
        k.string = label
        wrapped = BeautifulSoup(f'<span class="v">{value}</span>', "html.parser").span
        row.append(k)
        row.append(wrapped)
        panel.append(row)
    soup.insert(0, panel)


def style_tables(soup: BeautifulSoup):
    for table in soup.find_all("table"):
        classes = list(table.get("class", []))
        header = [th.get_text(" ", strip=True) for th in table.find_all("th")]
        if "Before" in header and "After" in header:
            classes.append("tbl-before-after")
        if header and header[0].lower() == "suite":
            classes.append("tbl-verify")
        if classes:
            table["class"] = classes
        if "Priority" in header:
            idx = header.index("Priority")
            for tr in table.select("tbody tr"):
                cells = tr.find_all("td")
                if idx < len(cells):
                    strong = cells[idx].find("strong")
                    if strong and re.fullmatch(r"P[0-3]", strong.get_text(strip=True)):
                        strong["class"] = ["badge", f"badge-{strong.get_text(strip=True).lower()}"]


def style_labels(soup: BeautifulSoup):
    labels = {
        "Before": ("tag", "tag-before", "Before"),
        "After": ("tag", "tag-after", "After"),
        "Idea": ("lbl", "lbl-idea", "Idea"),
        "Why unique": ("lbl", "lbl-why", "Why unique"),
        "Builds on": ("lbl", "lbl-builds", "Builds on"),
        "Effort": ("lbl", "lbl-effort", "Effort"),
        "Risk": ("lbl", "lbl-risk", "Risk"),
    }
    for strong in soup.find_all("strong"):
        text = strong.get_text(strip=True).rstrip(":").strip()
        if text not in labels or strong.parent.name not in ("p", "li"):
            continue
        base, modifier, display = labels[text]
        span = soup.new_tag("span")
        span["class"] = [base, modifier]
        span.string = display
        strong.replace_with(span)


def split_labelled_paragraphs(soup: BeautifulSoup):
    """Split a paragraph holding several label pills into one paragraph per pill."""
    for p in list(soup.find_all("p")):
        pills = p.find_all("span", class_="lbl", recursive=False)
        if len(pills) < 2:
            continue
        chunks = []
        current = []
        for node in list(p.contents):
            if isinstance(node, Tag) and node.name == "span" and "lbl" in (node.get("class") or []):
                if current:
                    chunks.append(current)
                current = [node]
            else:
                current.append(node)
        if current:
            chunks.append(current)

        new_ps = []
        for chunk in chunks:
            has_content = any(
                isinstance(n, Tag)
                or (isinstance(n, NavigableString) and str(n).strip())
                for n in chunk
            )
            if not has_content:
                continue
            new_p = soup.new_tag("p")
            for node in chunk:
                new_p.append(node.extract())
            new_ps.append(new_p)
        for new_p in new_ps:
            p.insert_before(new_p)
        p.decompose()


def wrap_idea_cards(soup: BeautifulSoup):
    for h3 in list(soup.find_all("h3")):
        siblings = []
        node = h3.next_sibling
        while node is not None and not (isinstance(node, Tag) and node.name in ("h2", "h3")):
            siblings.append(node)
            node = node.next_sibling
        paragraphs = [s for s in siblings if isinstance(s, Tag) and s.name == "p"]
        labelled = sum(1 for p in paragraphs if p.find("span", class_="lbl"))
        if len(paragraphs) >= 4 and labelled >= 3:
            card = soup.new_tag("div")
            card["class"] = "idea-card"
            h3.insert_before(card)
            card.append(h3.extract())
            for sib in siblings:
                card.append(sib.extract())


def prepare_content(src: Path):
    soup, tokens = convert_markdown(src)
    first_h1 = soup.find("h1")
    if first_h1:
        first_h1.decompose()
    for hr in soup.find_all("hr"):
        hr.decompose()
    meta_items = extract_doc_meta(soup)
    build_meta_panel(soup, meta_items)
    style_tables(soup)
    style_labels(soup)
    split_labelled_paragraphs(soup)
    wrap_idea_cards(soup)
    return soup.decode_contents(), flatten_toc(tokens)


# ---------------------------------------------------------------------------
# HTML assembly
# ---------------------------------------------------------------------------

def render_cover(report):
    cfg = report["cover"]
    accent, accent2 = cfg["accent"], cfg["accent2"]
    css = COVER_CSS.replace("__ACCENT__", accent).replace("__ACCENT2__", accent2)
    stats = "".join(
        f'<div class="stat"><b>{html.escape(v)}</b><span>{html.escape(l)}</span></div>'
        for v, l in cfg["stats"]
    )
    meta = "".join(
        f'<div class="{"wide" if wide else ""}"><span class="k">{html.escape(k)}</span>'
        f'<span class="v">{v}</span></div>'
        for k, v, wide in cfg["meta"]
    )
    highlights = "".join(f"<li>{html.escape(h)}</li>" for h in cfg["highlights"])
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{html.escape(report['doc_title'])}</title>
<style>{css}</style></head>
<body>
<div class="cover">
  <div class="grid"></div><div class="glow g1"></div><div class="glow g2"></div>
  <div class="watermark">{html.escape(cfg['watermark'])}</div>
  <div class="inner">
    <div class="topline">
      <span class="brand">RENTWISE / HOMEBASE</span>
      <span>{html.escape(cfg['doc_no'])}</span>
    </div>
    <div class="hero">
      <div class="kicker">{html.escape(cfg['kicker'])}</div>
      <h1>{cfg['title']}</h1>
      <div class="rule"></div>
      <p class="sub">{html.escape(cfg['subtitle'])}</p>
      <ul class="highlights">{highlights}</ul>
    </div>
    <div class="spacer"></div>
    <div class="stats">{stats}</div>
    <div class="meta">{meta}</div>
    <div class="foot">
      <span>Prepared for the RentWise / HomeBase engineering team</span>
      <span>Confidential · Internal</span>
    </div>
  </div>
</div>
</body></html>"""


def render_toc(entries, numbers):
    rows = []
    for i, entry in enumerate(entries):
        cls = "toc-item lvl3" if entry["level"] == 3 else "toc-item"
        pg = numbers.get(i)
        pg_text = str(pg) if pg else ""
        rows.append(
            f'<a class="{cls}" href="#{html.escape(entry["id"], quote=True)}">'
            f'<span class="toc-name">{html.escape(entry["name"])}</span>'
            f'<span class="toc-leader"></span>'
            f'<span class="toc-pg">{pg_text}</span></a>'
        )
    return f"""<section class="toc-page">
  <div class="toc-kicker">Document navigation</div>
  <h1 class="toc-title">Contents</h1>
  <div class="toc-list">{''.join(rows)}</div>
  <div class="toc-note">Page numbers refer to the printed document. Confidential — prepared for internal engineering use.</div>
</section>"""


def render_body(report, content, entries, numbers):
    accent, accent2 = report["cover"]["accent"], report["cover"]["accent2"]
    css = BODY_CSS.replace("__ACCENT__", accent).replace("__ACCENT2__", accent2)
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{html.escape(report['doc_title'])}</title>
<style>{css}</style></head>
<body><main class="content">
{render_toc(entries, numbers)}
{content}
</main></body></html>"""


# ---------------------------------------------------------------------------
# Rendering + page-number discovery
# ---------------------------------------------------------------------------

def norm(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def detect_page_numbers(pdf_path: Path, entries):
    reader = PdfReader(str(pdf_path))
    pages = []
    for page in reader.pages:
        try:
            pages.append(norm(page.extract_text() or ""))
        except Exception:
            pages.append("")

    start = 0
    for i, text in enumerate(pages):
        if "page numbers refer to the printed document" in text:
            start = i + 1

    result = {}
    for i, entry in enumerate(entries):
        key = norm(entry["name"])
        found = None
        if key:
            for j in range(start, len(pages)):
                if key in pages[j]:
                    found = j + 1
                    break
        if found is None and key:
            words = key.split()
            prefix = " ".join(words[:6])
            if len(words) > 6 and prefix:
                for j in range(start, len(pages)):
                    if prefix in pages[j]:
                        found = j + 1
                        break
        result[i] = found
    return result, len(reader.pages)


def print_pdf(html_path: Path, pdf_path: Path, mode: str, cfg_path: Path):
    proc = subprocess.run(
        [NODE, str(PRINT_JS), str(html_path), str(pdf_path), mode, str(cfg_path)],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"PDF render failed:\n{proc.stdout}\n{proc.stderr}")


def add_outline(writer: PdfWriter, entries, numbers):
    parents = {}
    for i, entry in enumerate(entries):
        page = numbers.get(i)
        if not page:
            continue
        index = page  # cover occupies merged page 0, so body page N -> index N
        if entry["level"] == 2:
            parents[i] = writer.add_outline_item(entry["name"], index)
        else:
            parent = None
            for k in range(i - 1, -1, -1):
                if entries[k]["level"] == 2 and k in parents:
                    parent = parents[k]
                    break
            writer.add_outline_item(entry["name"], index, parent=parent)


def build_report(report, chrome_path: Path):
    slug = report["slug"]
    work = BUILD / slug
    work.mkdir(parents=True, exist_ok=True)

    content, entries = prepare_content(report["src"])
    cover_html = work / "cover.html"
    cover_pdf = work / "cover.pdf"
    body_html = work / "body.html"
    body_pdf = work / "body.pdf"
    cfg_path = work / "print.json"

    print_cfg = {
        "chromePath": str(chrome_path),
        "headerLeft": report["header_left"],
        "headerRight": "RENTWISE / HOMEBASE",
        "footerLeft": "Confidential — Internal engineering document",
        "footerRight": report["footer_right"],
    }
    cfg_path.write_text(json.dumps(print_cfg), encoding="utf-8")

    cover_html.write_text(render_cover(report), encoding="utf-8")
    print_pdf(cover_html, cover_pdf, "cover", cfg_path)

    numbers = {}
    body_pages = 0
    for _attempt in range(3):
        body_html.write_text(render_body(report, content, entries, numbers), encoding="utf-8")
        print_pdf(body_html, body_pdf, "body", cfg_path)
        detected, body_pages = detect_page_numbers(body_pdf, entries)
        if detected == numbers:
            break
        numbers = detected

    writer = PdfWriter()
    writer.append(str(cover_pdf))
    writer.append(str(body_pdf))
    add_outline(writer, entries, numbers)
    writer.add_metadata(
        {
            "/Title": report["doc_title"],
            "/Author": "RentWise / HomeBase Engineering",
            "/Subject": report["cover"]["subtitle"],
            "/Creator": "RentWise report pipeline",
            "/Producer": "Chromium + pypdf",
        }
    )
    report["out"].parent.mkdir(parents=True, exist_ok=True)
    with open(report["out"], "wb") as fh:
        writer.write(fh)

    found = sum(1 for v in numbers.values() if v)
    print(
        f"[{slug}] {report['out'].name}: {len(entries)} TOC entries, "
        f"{found} page refs resolved, {body_pages + 1} pages total, "
        f"{report['out'].stat().st_size / 1024:.0f} kB"
    )
    return report["out"], numbers


def preview(pdf_path: Path, out_dir: Path):
    try:
        import pymupdf  # type: ignore
    except Exception:
        print("  (preview skipped: pymupdf unavailable)")
        return
    out_dir.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(str(pdf_path))
    picks = [0, 1, 2]
    if doc.page_count > 4:
        picks.append(min(4, doc.page_count - 1))
    for idx in sorted(set(picks)):
        if idx >= doc.page_count:
            continue
        page = doc.load_page(idx)
        pix = page.get_pixmap(dpi=110)
        target = out_dir / f"{pdf_path.stem}-p{idx + 1}.png"
        pix.save(str(target))


def find_chrome():
    for candidate in CHROME_CANDIDATES:
        if candidate.exists():
            return candidate
    return None


def main():
    chrome = find_chrome()
    if chrome is None:
        sys.exit("No Chrome/Edge installation found for PDF rendering.")

    BUILD.mkdir(parents=True, exist_ok=True)
    outputs = []
    numbers_by_slug = {}
    for report in REPORTS:
        out, numbers = build_report(report, chrome)
        outputs.append(out)
        numbers_by_slug[report["slug"]] = numbers

    if os.environ.get("PREVIEW", "1") != "0":
        for out in outputs:
            preview(out, BUILD / "preview")

    if os.environ.get("KEEP_BUILD") != "1":
        shutil.rmtree(BUILD, ignore_errors=True)

    print("Done:")
    for out in outputs:
        print(" ", out)


if __name__ == "__main__":
    main()
