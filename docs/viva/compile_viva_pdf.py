#!/usr/bin/env python3
"""
Compiles RentWise_Viva_Prep_Doc.md into a publication-grade PDF using Playwright Chromium.
Applies clean typographic hierarchy, custom math styling, table formatting,
and page numbering according to academic publishing standards.
"""

import os
import re
import sys
import markdown
from playwright.sync_api import sync_playwright

WORKSPACE_DIR = r"c:\Users\Divyansh Sharma\Desktop\majorproject"
MD_PATH = os.path.join(WORKSPACE_DIR, "RentWise_Viva_Prep_Doc.md")
PDF_PATH = os.path.join(WORKSPACE_DIR, "RentWise_Viva_Prep_Doc.pdf")

def replace_frac(s: str) -> str:
    """Recursively parses and converts nested \frac{num}{den} into (num / den)."""
    while r'\frac' in s:
        idx = s.find(r'\frac')
        p1 = s.find('{', idx + 5)
        if p1 == -1:
            break
        depth = 1
        i = p1 + 1
        while i < len(s) and depth > 0:
            if s[i] == '{':
                depth += 1
            elif s[i] == '}':
                depth -= 1
            i += 1
        if depth != 0:
            break
        num = s[p1 + 1: i - 1]
        p2 = s.find('{', i)
        if p2 == -1:
            break
        depth = 1
        j = p2 + 1
        while j < len(s) and depth > 0:
            if s[j] == '{':
                depth += 1
            elif s[j] == '}':
                depth -= 1
            j += 1
        if depth != 0:
            break
        den = s[p2 + 1: j - 1]
        num_formatted = replace_frac(num)
        den_formatted = replace_frac(den)
        replacement = f"({num_formatted} / {den_formatted})"
        s = s[:idx] + replacement + s[j:]
    return s

def format_cases(match):
    """Formats LaTeX cases environment into clean multi-line piecewise conditions."""
    body = match.group(1).strip()
    lines = [line.strip() for line in re.split(r'\\\\', body)]
    formatted_lines = []
    for l in lines:
        if not l.strip():
            continue
        parts = [p.strip() for p in l.split('&')]
        if len(parts) >= 2:
            formatted_lines.append(f"{parts[0]}&nbsp;&nbsp;&nbsp;&nbsp;({parts[1]})")
        else:
            formatted_lines.append(l)
    inner = "<br/>&nbsp;&nbsp;".join(formatted_lines)
    return f"&#123;<br/>&nbsp;&nbsp;{inner}"

def format_math_latex(tex: str) -> str:
    """Converts common LaTeX math tokens into clean, readable HTML/Unicode."""
    s = tex.strip()

    # 1. Cases environment: \begin{cases} ... \end{cases}
    s = re.sub(r'\\begin\{cases\}(.*?)\\end\{cases\}', format_cases, s, flags=re.DOTALL)

    # 2. Text and styling commands
    s = re.sub(r'\\text\{([^}]+)\}', r'<span class="math-text">\1</span>', s)
    s = re.sub(r'\\mathbf\{([^}]+)\}', r'<b>\1</b>', s)
    s = re.sub(r'\\mathbb\{I\}', r'<b>I</b>', s)
    s = re.sub(r'\\mathbb\{([^}]+)\}', r'<b>\1</b>', s)
    s = re.sub(r'\\mathcal\{N\}', r'<i>N</i>', s)
    s = re.sub(r'\\mathcal\{([^}]+)\}', r'<i>\1</i>', s)

    # 3. Delimiters (\left and \right) - parse and strip cleanly BEFORE \le / \ge replacements
    s = re.sub(r'\\left\s*\\\{', '{', s)
    s = re.sub(r'\\right\s*\\\}', '}', s)
    s = re.sub(r'\\left\s*\.', '', s)
    s = re.sub(r'\\right\s*\.', '', s)
    s = re.sub(r'\\left\s*([(\[{|])', r'\1', s)
    s = re.sub(r'\\right\s*([)\]}|])', r'\1', s)
    s = re.sub(r'\\left(?![a-zA-Z])', '', s)
    s = re.sub(r'\\right(?![a-zA-Z])', '', s)
    s = s.replace(r'\{', '{').replace(r'\}', '}')

    # 4. Balanced fractions \frac{A}{B}
    s = replace_frac(s)

    # 5. Functions & Symbols using (?![a-zA-Z]) lookahead to avoid mangling words
    replacements = [
        # Trigonometric & common math functions
        (r'\\sin\^2', 'sin²'),
        (r'\\sin2(?![a-zA-Z])', 'sin²'),
        (r'\\sin(?![a-zA-Z])', 'sin'),
        (r'\\cos(?![a-zA-Z])', 'cos'),
        (r'\\tan(?![a-zA-Z])', 'tan'),
        (r'\\atan2(?![a-zA-Z])', 'atan2'),
        (r'\\ln(?![a-zA-Z])', 'ln'),
        (r'\\log(?![a-zA-Z])', 'log'),
        (r'\\max(?![a-zA-Z])', 'max'),
        (r'\\min(?![a-zA-Z])', 'min'),
        (r'\\median(?![a-zA-Z])', 'median'),
        (r'\\mean(?![a-zA-Z])', 'mean'),
        (r'\\clip(?![a-zA-Z])', 'clip'),
        (r'\\round(?![a-zA-Z])', 'round'),
        
        # Operators & relations
        (r'\\cdot', '·'),
        (r'\\times', '×'),
        (r'\\ge(?![a-zA-Z])', '≥'),
        (r'\\le(?![a-zA-Z])', '≤'),
        (r'\\sim', '~'),
        (r'\\approx(?![a-zA-Z])', '≈'),
        (r'\\neq(?![a-zA-Z])', '≠'),
        (r'\\pm(?![a-zA-Z])', '±'),
        (r'\\cap(?![a-zA-Z])', '∩'),
        (r'\\cup(?![a-zA-Z])', '∪'),
        (r'\\nabla(?![a-zA-Z])', '∇'),
        (r'\\rightarrow(?![a-zA-Z])', '→'),
        (r'\\to(?![a-zA-Z])', '→'),
        (r'\\infty(?![a-zA-Z])', '∞'),
        (r'\\forall(?![a-zA-Z])', '∀'),
        (r'\\in(?![a-zA-Z])', '∈'),
        (r'\\sum(?![a-zA-Z])', '∑'),
        
        # Greek letters
        (r'\\Delta(?![a-zA-Z])', 'Δ'),
        (r'\\phi(?![a-zA-Z])', 'φ'),
        (r'\\lambda(?![a-zA-Z])', 'λ'),
        (r'\\sigma(?![a-zA-Z])', 'σ'),
        (r'\\mu(?![a-zA-Z])', 'μ'),
        (r'\\alpha(?![a-zA-Z])', 'α'),
        (r'\\beta(?![a-zA-Z])', 'β'),
        (r'\\gamma(?![a-zA-Z])', 'γ'),
        (r'\\epsilon(?![a-zA-Z])', 'ε'),
        
        # Spacing
        (r'\\quad(?![a-zA-Z])', '&nbsp;&nbsp;'),
        (r'\\qquad(?![a-zA-Z])', '&nbsp;&nbsp;&nbsp;&nbsp;'),
        (r'\\dots(?![a-zA-Z])', '...'),
    ]
    for pattern, rep in replacements:
        s = re.sub(pattern, rep, s)

    # 6. Square root: \sqrt{A} -> √(A)
    s = re.sub(r'\\sqrt\{([^}]+)\}', r'√(\1)', s)

    # 7. Subscripts with braces: _{xyz} -> <sub>xyz</sub>
    s = re.sub(r'_\{([^}]+)\}', r'<sub>\1</sub>', s)
    # Simple subscripts: _x -> <sub>x</sub>
    s = re.sub(r'_([a-zA-Z0-9\+\-]+)', r'<sub>\1</sub>', s)

    # 8. Superscripts with braces: ^{xyz} -> <sup>xyz</sup>
    s = re.sub(r'\^\{([^}]+)\}', r'<sup>\1</sup>', s)
    # Simple superscripts: ^2 -> <sup>2</sup>
    s = re.sub(r'\^([a-zA-Z0-9\+\-]+)', r'<sup>\1</sup>', s)

    # 9. Clean escaped spaces and formatting slashes
    s = s.replace(r'\,', ' ').replace(r'\;', ' ').replace(r'\\', '<br/>').replace(r'\%', '%')

    return s

def preprocess_markdown(content: str) -> str:
    """Preprocesses math blocks and inline formulas before markdown parsing."""
    # 1. Block math: $$ ... $$ -> <div class="math-block">...</div>
    def replace_block_math(match):
        raw = match.group(1)
        formatted = format_math_latex(raw)
        return f'\n\n<div class="math-block">{formatted}</div>\n\n'
    
    content = re.sub(r'\$\$(.*?)\$\$', replace_block_math, content, flags=re.DOTALL)
    
    # 2. Inline math: $ ... $ -> <span class="math-inline">...</span>
    def replace_inline_math(match):
        raw = match.group(1)
        formatted = format_math_latex(raw)
        return f'<span class="math-inline">{formatted}</span>'
    
    content = re.sub(r'(?<!\$)\$(?!\$)(.*?)(?<!\$)\$(?!\$)', replace_inline_math, content)
    
    return content

def compile_markdown_to_html(md_text: str) -> str:
    processed_md = preprocess_markdown(md_text)
    html_body = markdown.markdown(
        processed_md,
        extensions=[
            'tables',
            'fenced_code',
            'sane_lists',
            'toc'
        ]
    )
    
    full_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>RentWise (Homebase / RENTIQ) Major Project Viva Preparation Guide</title>
<style>
  @page {{
    size: A4;
    margin-top: 20mm;
    margin-bottom: 20mm;
    margin-left: 16mm;
    margin-right: 16mm;
  }}

  * {{
    box-sizing: border-box;
  }}

  body {{
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 9pt;
    line-height: 1.45;
    color: #1e293b;
    margin: 0;
    padding: 0;
  }}

  /* Headings */
  h1 {{
    font-size: 17pt;
    font-weight: 700;
    color: #0f172a;
    border-bottom: 2px solid #0284c7;
    padding-bottom: 4pt;
    margin-top: 20pt;
    margin-bottom: 8pt;
    page-break-after: avoid;
    break-after: avoid;
  }}

  /* Force page break before top-level numbered sections except the first */
  h1.section-break {{
    page-break-before: always;
    break-before: page;
  }}

  h2 {{
    font-size: 13pt;
    font-weight: 700;
    color: #0369a1;
    margin-top: 14pt;
    margin-bottom: 6pt;
    page-break-after: avoid;
    break-after: avoid;
  }}

  h3 {{
    font-size: 10.5pt;
    font-weight: 600;
    color: #0f172a;
    margin-top: 10pt;
    margin-bottom: 4pt;
    page-break-after: avoid;
    break-after: avoid;
  }}

  h4 {{
    font-size: 9.5pt;
    font-weight: 600;
    color: #334155;
    margin-top: 8pt;
    margin-bottom: 3pt;
    page-break-after: avoid;
    break-after: avoid;
  }}

  p {{
    margin-top: 0;
    margin-bottom: 6pt;
    text-align: justify;
  }}

  /* Lists */
  ul, ol {{
    margin-top: 2pt;
    margin-bottom: 6pt;
    padding-left: 18pt;
  }}

  li {{
    margin-bottom: 2.5pt;
  }}

  /* Strong / Emphasis */
  strong, b {{
    color: #0f172a;
    font-weight: 600;
  }}

  /* Tables */
  table {{
    width: 100%;
    border-collapse: collapse;
    margin-top: 6pt;
    margin-bottom: 10pt;
    font-size: 8pt;
    line-height: 1.35;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  th, td {{
    border: 1px solid #cbd5e1;
    padding: 4.5pt 6pt;
    text-align: left;
    vertical-align: top;
  }}

  th {{
    background-color: #f1f5f9;
    color: #0f172a;
    font-weight: 600;
    border-bottom: 2px solid #94a3b8;
  }}

  tr:nth-child(even) td {{
    background-color: #f8fafc;
  }}

  /* Math Blocks and Inlines */
  .math-block {{
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-left: 3.5px solid #0284c7;
    border-radius: 3px;
    padding: 6pt 10pt;
    margin: 6pt 0;
    font-family: "Cascadia Code", "Consolas", "Courier New", monospace;
    font-size: 8.5pt;
    color: #0f172a;
    line-height: 1.4;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .math-inline {{
    background-color: #f1f5f9;
    border: 1px solid #e2e8f0;
    border-radius: 2.5px;
    padding: 0.5pt 3pt;
    font-family: "Cascadia Code", "Consolas", monospace;
    font-size: 8.5pt;
    color: #0369a1;
  }}

  .math-text {{
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-weight: 500;
    color: #0f172a;
  }}

  /* Code Blocks */
  pre {{
    background-color: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 3px;
    padding: 6pt 8pt;
    font-family: "Cascadia Code", "Consolas", monospace;
    font-size: 8pt;
    line-height: 1.35;
    color: #0f172a;
    overflow-x: hidden;
    white-space: pre-wrap;
    word-break: break-all;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  code {{
    font-family: "Cascadia Code", "Consolas", monospace;
    font-size: 8pt;
    background-color: #f1f5f9;
    padding: 1pt 3pt;
    border-radius: 2px;
    color: #0f172a;
  }}

  /* Blockquotes / Callout Boxes */
  blockquote {{
    border-left: 3.5px solid #64748b;
    background-color: #f8fafc;
    margin: 6pt 0;
    padding: 6pt 10pt;
    font-size: 8.5pt;
    color: #334155;
    border-radius: 0 3px 3px 0;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  hr {{
    border: none;
    border-top: 1px solid #e2e8f0;
    margin: 12pt 0;
  }}

  /* Prevent page-break issues */
  tr, img, .math-block, pre, blockquote {{
    page-break-inside: avoid;
    break-inside: avoid;
  }}
</style>
</head>
<body>
{html_body}
</body>
</html>"""
    return full_html

def compile_pdf():
    print(f"Reading markdown from: {MD_PATH}")
    if not os.path.exists(MD_PATH):
        print(f"ERROR: File {MD_PATH} not found!")
        sys.exit(1)
        
    with open(MD_PATH, "r", encoding="utf-8") as f:
        md_text = f.read()

    print(f"Read {len(md_text)} characters from markdown.")
    html_content = compile_markdown_to_html(md_text)

    # Temporary HTML file for inspection or rendering
    html_path = os.path.join(WORKSPACE_DIR, "RentWise_Viva_Prep_Doc.html")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html_content)
    print(f"Saved styled HTML to: {html_path} ({len(html_content)} chars)")

    header_template = """
    <div style="font-size: 7.5pt; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #64748b; width: 100%; border-bottom: 0.75px solid #cbd5e1; padding-bottom: 3px; margin: 0 16mm; display: flex; justify-content: space-between; align-items: center;">
      <span style="font-weight: 600; color: #0369a1;">RentWise: AI-Powered Rental Decision Platform</span>
      <span>Major Project Viva Voce Guide &bull; JIIT Noida (CSE)</span>
    </div>
    """

    footer_template = """
    <div style="font-size: 7.5pt; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #64748b; width: 100%; border-top: 0.75px solid #cbd5e1; padding-top: 3px; margin: 0 16mm; display: flex; justify-content: space-between; align-items: center;">
      <span>Authors: Divyansh Sharma, Shubhankar Kumar, Divya Azad &bull; Supervisor: Dr. Tribhuwan Tiwari</span>
      <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
    </div>
    """

    print("Launching Playwright Chromium...")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()
        
        # Load local HTML file
        page.goto(f"file:///{html_path.replace(os.sep, '/')}")
        page.wait_for_load_state("networkidle")

        print("Rendering PDF with custom margins and running headers/footers...")
        page.pdf(
            path=PDF_PATH,
            format="A4",
            margin={
                "top": "22mm",
                "bottom": "22mm",
                "left": "16mm",
                "right": "16mm"
            },
            display_header_footer=True,
            header_template=header_template,
            footer_template=footer_template,
            print_background=True
        )
        browser.close()

    if os.path.exists(PDF_PATH):
        pdf_size = os.path.getsize(PDF_PATH)
        print(f"SUCCESS: Generated PDF at {PDF_PATH}")
        print(f"PDF File Size: {pdf_size:,} bytes")
    else:
        print(f"ERROR: PDF was not generated at {PDF_PATH}")
        sys.exit(1)

if __name__ == "__main__":
    compile_pdf()
