# Wapsi website

One-page static site (HTML, CSS, JavaScript). No build step, no dependencies, no backend.

```bash
python3 -m http.server 3000   # preview at http://localhost:3000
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

## Review before release

Production uses [Cloudflare Workers](https://wapsi-site.ukasha-ghufran482.workers.dev/). Keep review work on a branch off current main. Obtain explicit owner approval before a production merge or deployment.

See [content notes](CONTENT-NOTES.md) for product claims and [the screenshot register](SCREENSHOTS.md) for image provenance. Preserve the logo, founder photo, dark theme, orange and green accents, Poppins headings and Inter body text. Prefer native CSS and JavaScript.

Check Chromium at 320, 390, 768, 1024, 1366 and 1920 CSS pixels. Also try a short laptop viewport. Compare screenshots before and after.

- Test the menu, anchors, skip link, keyboard focus and all contact destinations without sending messages.
- Move the pointer and scroll the hero. Verify the header pause control and reduced motion.
- Scroll through all six steps in both directions. Pin only when the panel fits. Verify free exit, direct selection, arrow keys, Previous, Next, Play, Pause and cancellation by user input.
- Sample document width **during** each transition. Only the decision table should scroll sideways.
- Check status highlights, image zoom, Escape, focus return, calculator and FAQ. Check console and request failures.
- Disable JavaScript and confirm navigation and all stages remain readable.
