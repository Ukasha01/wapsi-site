# Wapsi website

One-page static site (HTML, CSS, JavaScript). No build step, no dependencies, no backend.

```bash
python3 -m http.server 8000   # preview at http://localhost:8000
python3 tools/check.py        # local links, files, screenshot metadata and canonical URL
```

## Editing

| Change | Where |
|---|---|
| Text | `index.html` |
| Colours and spacing | tokens at the top of `styles.css` |
| Logo | replace `assets/brand/wapsi-emblem.webp` and `wapsi-wordmark.webp`, then update their `width`/`height` |
| Screenshots | replace the file and its `-small` version in `assets/screens/`, then update `assets/screens.json`, its `alt`, `width`, `height` and `data-caption` in `index.html`, and `SCREENSHOTS.md` |
| Founder photo | `assets/founder-ukasha.webp` |
| Site address | search for `wapsi-site.ukasha-ghufran482.workers.dev` in `index.html`, `robots.txt`, `sitemap.xml` |

If the decision-table screenshot changes, update the row positions (`.row-hl` in `index.html`, height in `styles.css`), the `data-rows` values and the corresponding summaries in `script.js`.

## Deployment

**Netlify:** publish directory `.`, no build command. Add `[skip netlify]` to a commit message to stop that commit using a deploy.

**Cloudflare Pages:** connect the repository, framework preset "None", leave the build command empty, output directory `/`. `_headers` is read by both hosts.

See `CONTENT-NOTES.md` before changing any claim.
