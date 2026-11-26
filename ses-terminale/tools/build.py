"""Inline the shared assets into each lesson/reference so it can be published as a single page.
Usage: python3 tools/build.py <source.html> <out.html>"""
import pathlib, re, sys

src = pathlib.Path(sys.argv[1]).resolve()
root = pathlib.Path(__file__).resolve().parent.parent
html = src.read_text(encoding="utf-8")

def css(m):
    return "<style>\n" + (root / "assets" / m.group(1)).read_text(encoding="utf-8") + "</style>"

def js(m):
    return "<script>\n" + (root / "assets" / m.group(1)).read_text(encoding="utf-8") + "</script>"

html = re.sub(r'<link rel="stylesheet" href="\.\./assets/([\w.-]+\.css)">', css, html)
html = re.sub(r'<script src="\.\./assets/([\w.-]+\.js)"></script>', js, html)
out = pathlib.Path(sys.argv[2])
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding="utf-8")
print(out)
