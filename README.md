# Miftaul Amin — Evidence Board Portfolio

A cybersecurity-practitioner portfolio built as an **evidence board**: an interactive
Evidence Lab showing the original projects (SecMon, KeshWood, Sustota), a
pentest-tool arsenal, experience timeline, and training record.

Content is based on the Dec-2025 CV plus the SC-200 badge and CENTRI Blue Team
Junior Analyst certificate (2026) — no claims beyond those documents.

## Run locally

No build step. Open `index.html` in a browser, or serve the folder:

```powershell
cd R:\coding\project\miftaulamin-portfolio
python -m http.server 8000
# then visit http://localhost:8000
```

## Structure

- `index.html` — hero evidence board, lab, arsenal, experience, training, contact
- `styles.css` — paper/cork theme, stamps, pins, animations, reduced-motion support
- `script.js` — interactive board, lab modules, flag system, scroll reveals

## Notes

- Lab embeds load the original projects; where a site blocks embedding, a real
  screenshot poster is shown instead. Nothing is uploaded through this page.
- SecMon links to the real desktop application:
  https://github.com/miftaulamin/SecMon (Windows, authorized use only).

Deploy anywhere static: Cloudflare Pages, Vercel, Netlify, or GitHub Pages.
