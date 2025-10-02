# ConvertHTMLinfography

This repository packages the "In-Depth Beauty & Cosmetics Market Study 2026" infographic into a reproducible HTML + PDF workflow.

## Project structure

- `public/index.html` – the original infographic adapted for local usage.
- `public/main.js` – Chart.js configuration powering each visualisation.
- `public/print.css` – print-oriented overrides to keep the design crisp on paper/PDF.
- `scripts/generate-pdf.mjs` – Puppeteer script that exports the infographic to PDF.
- `dist/` – output directory for generated assets (ignored by git).

## Prerequisites

- Node.js 18 or newer (needed for Puppeteer v22).

## Quick start (no developer tools required)

If you just want the infographic as-is:

1. Download the repository:
   - On GitHub, press the green **Code** button and choose **Download ZIP**.
   - Extract the ZIP on your computer (Windows lets you right-click → *Extract All...*).
2. Open the extracted folder and double-click `public/index.html`. The infographic loads in your browser exactly like the online preview.
3. To print or export as PDF from the browser, press **Ctrl/Cmd + P** and choose the *Save as PDF* destination. The bundled `public/print.css` keeps spacing and colours tuned for A3 output.

This approach skips Node.js completely—you only need a modern browser such as Chrome, Edge, or Firefox.

## Automated PDF generation (optional)

If you prefer a scripted export (for consistent PDF output or automation):

1. Install dependencies:
   ```bash
   npm install
   ```
2. Generate the PDF:
   ```bash
   npm run build:pdf
   ```

The command opens the local HTML file in a headless Chromium session, waits until the charts are rendered, and saves an A3 portrait PDF at `dist/beauty-market-study.pdf`.

If you need to tweak the layout for print, edit `public/print.css` and re-run the command.

> **Tip for Windows users**: If the `git` command is missing, install [Git for Windows](https://git-scm.com/downloads). Alternatively, the ZIP download described above gives you all the files without touching Git.
