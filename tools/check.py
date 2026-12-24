"""Static checks: python3 tools/check.py"""
import json, re, sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
R = Path(__file__).resolve().parent.parent
page = (R / "index.html").read_text()
shots = json.loads((R / "assets/screens.json").read_text())
errors, ids, refs, imgs = [], [], [], []

metadata = {}
controls = []
class P(HTMLParser):
    stack = []
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag == "link" and a.get("rel") == "canonical":
            metadata["canonical"] = a["href"]
        if tag == "meta" and "property" in a:
            metadata[a["property"]] = a["content"]
        for attr in ("aria-controls", "aria-labelledby"):
            controls.extend(a.get(attr, "").split())
        if "id" in a: ids.append(a["id"])
        for k in ("src", "href"):
            if k in a: refs.append(a[k])
        if tag == "img": imgs.append(a)
        refs.extend(x.split()[0] for x in a.get("srcset", "").split(",") if x)
        if tag not in ("meta", "link", "img", "input", "br"): self.stack.append(tag)
    def handle_endtag(self, tag):
        if not self.stack or self.stack.pop() != tag: errors.append(f"unbalanced </{tag}> line {self.getpos()[0]}")
parser = P()
parser.feed(page)
if parser.stack:
    errors.append(f"unclosed tags: {parser.stack}")
for target in controls:
    if target not in ids:
        errors.append(f"missing ARIA target: {target}")

home = ET.parse(R / "sitemap.xml").findtext(".//{*}loc")
if home != metadata.get("canonical") or home != metadata.get("og:url"):
    errors.append("canonical and og:url must match the sitemap")
if f"Sitemap: {home}sitemap.xml" not in (R / "robots.txt").read_text().splitlines():
    errors.append("robots.txt points to a different sitemap")
if not home or not metadata.get("og:image", "").startswith(home):
    errors.append("missing or off-site social preview")
else:
    refs.append(metadata["og:image"][len(home):])

# See CONTENT-NOTES.md. Remove this guard when corrected evidence is available.
if "dashboard-overview" in page:
    errors.append("dashboard overview is pending correction")
errors += [f"duplicate id {i}" for i in set(ids) if ids.count(i) > 1]
for r in refs + re.findall(r"url\(([^)]+)\)", (R / "styles.css").read_text()):
    if r.startswith("#") and r[1:] and r[1:] not in ids: errors.append(f"broken anchor {r}")
    elif not r.startswith(("#", "http", "mailto:")) and not (R / r).is_file(): errors.append(f"missing file {r}")
for i in imgs:
    src = i.get("src", "")
    if "screens/" in src:
        s = shots[Path(src).stem]
        if any(i.get(k) != str(s[k]) for k in ("width", "height")):
            errors.append(f"dimensions differ from register: {src}")
        if i["alt"] != s["alt"]: errors.append(f"alt differs from register: {src}")
print("\n".join(errors) or f"OK: {len(refs)} references, {len(imgs)} images, {len(shots)} screenshots")
sys.exit(bool(errors))
