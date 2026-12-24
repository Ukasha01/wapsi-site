"""Static checks: python3 tools/check.py"""
import json, re, sys, html
from html.parser import HTMLParser
from pathlib import Path
R = Path(__file__).resolve().parent.parent
page = (R / "index.html").read_text()
shots = json.loads((R / "assets/screens.json").read_text())
errors, ids, refs, imgs = [], [], [], []

class P(HTMLParser):
    stack = []
    def handle_starttag(self, tag, a):
        a = dict(a)
        if "id" in a: ids.append(a["id"])
        for k in ("src", "href"):
            if k in a: refs.append(a[k])
        if tag == "img": imgs.append(a)
        refs.extend(x.split()[0] for x in a.get("srcset", "").split(",") if x)
        if tag not in ("meta", "link", "img", "input", "br"): self.stack.append(tag)
    def handle_endtag(self, tag):
        if not self.stack or self.stack.pop() != tag: errors.append(f"unbalanced </{tag}> line {self.getpos()[0]}")
P().feed(page)
errors += [f"duplicate id {i}" for i in set(ids) if ids.count(i) > 1]
for r in refs + re.findall(r"url\(([^)]+)\)", (R / "styles.css").read_text()):
    if r.startswith("#") and r[1:] and r[1:] not in ids: errors.append(f"broken anchor {r}")
    elif not r.startswith(("#", "http", "mailto:")) and not (R / r).is_file(): errors.append(f"missing file {r}")
for i in imgs:
    src = i.get("src", "")
    if "screens/" in src:
        s = shots[Path(src).stem]
        if i["alt"] != s["alt"]: errors.append(f"alt differs from register: {src}")
print("\n".join(errors) or f"OK: {len(refs)} references, {len(imgs)} images, {len(shots)} screenshots")
sys.exit(bool(errors))
