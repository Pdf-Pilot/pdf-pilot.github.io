# PDF Pilot

A production-ready, **100% client-side, private, offline-capable PDF toolkit** built for static hosting on GitHub Pages.

> **Your files never leave your device.** All PDF processing runs directly inside your browser via WebAssembly and Web Workers — no backend, no server, no database, no API keys, and zero file uploads.

---

## Key Features

- **80+ Client-Side PDF Tools** across 8 categories:
  - **Organize**: Merge, Split (ranges, every N pages, bookmarks, target file size), Extract, Delete, Reorder (drag & drop), Rotate, Crop, Resize, Add Blank Pages, Duplicate, Reverse, Interleave (odd/even scans), N-up, Booklet Imposition, Split in Halves, Overlay PDF, Auto-Remove Blank Pages, Auto-Split by Separator Page.
  - **Convert from PDF**: JPG, PNG, WebP (custom DPI), ZIP of images, Text, HTML, Markdown, Basic DOCX, CSV (table coordinate detection), JSON, SVG per page, EPUB (text-based), Extract Embedded Images, Extract Attachments, Extract Links, Extract Fonts List.
  - **Convert to PDF**: Images (JPG, PNG, WebP, BMP, GIF first frame, SVG), Text, HTML (URL-free), Markdown, CSV/Table, EPUB (text-based), Email `.eml` (URL-free). *(Word, Excel, and PowerPoint are honestly shown as "Not available offline".)*
  - **Edit & Annotate**: Add Text, Signature (draw, type, upload), Images, Shapes & Arrows, Highlight/Underline/Strike, Sticky Notes, Freehand Draw, Stamps, Watermark (text/image), Headers & Footers, Page Numbers, Bates Numbering, Background Color, Hyperlinks, Bookmarks/Outlines Editor, Fill Forms, Create Forms, Flatten Forms & Annotations, Edit Metadata, **True Redaction** (permanently strips underlying text), Auto-Redact by Regex, Find & Replace (best-effort with explicit warning), Whiteout.
  - **Security**: AES-256 Password Protect (QPDF WASM), Unlock, Permissions, Sanitize/Remove Hidden Data & JavaScript, Digital Signature Inspector (view-only), Add Visible Signature Box, SHA-256 File Checksum.
  - **Optimize & Repair**: Compress (Ghostscript WASM presets: Screen, eBook, Printer, Custom DPI with before/after comparison), Grayscale, Rasterize, Linearize (Fast Web View), Repair Corrupted PDF, Convert to PDF/A & PDF/X, Remove Annotations, Remove Images, Downsample Images, Reduce to Black & White.
  - **OCR & Smart Tools**: OCR to Searchable PDF & Text (Tesseract.js with English, Hindi, and 10+ languages cached locally), Image OCR, Auto-Deskew Scans, Crop Scan Borders, Visual & Text PDF Diff, PDF Viewer with Search, Text-to-Speech Read-Aloud (Browser `speechSynthesis`), Clickable TOC Generator, Word & Page Statistics, Detect Fonts, Camera Scan to PDF, QR Code Add & Read, Barcode Add.
  - **Utilities**: Page Thumbnails Grid, PDF Info Viewer, Batch Mode (ZIP download), PDF → Images → PDF Round-Trip, Local Split/Merge Presets, File Size Comparison, Recent File Names (stored locally).
- **Zero-Server Privacy & Offline PWA**: Installs as a Progressive Web App and caches all static assets, PDF.js worker, QPDF WASM, Ghostscript WASM, and Tesseract core offline after first load (OCR language `.traineddata` is fetched & cached on first use per language).
- **Bilingual UI**: English and Hindi (`हिन्दी`), dark and light themes, mobile-first and keyboard accessible.
- **No `SharedArrayBuffer` Required**: Uses single-threaded WebAssembly builds inside Web Workers so it runs on GitHub Pages without COOP/COEP headers.

---

## Local Setup & Development

Requires **Node.js 20+** (tested on Node 22).

```bash
npm install
npm run dev
```

`predev` and `prebuild` automatically copy the PDF.js worker, QPDF WASM, Ghostscript WASM, and Tesseract worker/core files from `node_modules` into `public/engines/`.

### Production Build & Subpath Testing

To test locally under a GitHub Pages subpath such as `/pdf-pilot/`:

```powershell
# PowerShell (Windows)
$env:VITE_BASE_PATH="/pdf-pilot/"
npm run build
npm run preview
```

```bash
# Bash / macOS / Linux
VITE_BASE_PATH=/pdf-pilot/ npm run build
npm run preview
```

Then open `http://localhost:4173/pdf-pilot/`.

---

## Deployment to GitHub Pages

### Option 1: Direct Local Deploy (`npm run deploy`)

Deploy directly from your machine to the `gh-pages` branch:

```bash
npm run deploy
```

1. [`scripts/deploy-gh-pages.mjs`](scripts/deploy-gh-pages.mjs) inspects your `git remote get-url origin` (or `public/CNAME`):
   - For `<owner>.github.io` user/organization repositories (such as `Pdf-Pilot/pdf-pilot.github.io`) or custom domains (`public/CNAME`), it automatically builds with `VITE_BASE_PATH=/` and `VITE_SITE_URL=https://pdf-pilot.github.io/` (or your custom domain).
   - For project repositories (`<owner>/<repo>`), it builds with `VITE_BASE_PATH=/<repo>/` and `VITE_SITE_URL=https://<owner>.github.io/<repo>/`.
2. It runs `npm run build` (TypeScript check, Vite bundle, SSR pre-render of all routes, `sitemap.xml`, `robots.txt`, `404.html`, OG PNG cards, and `.nojekyll`) and pushes an orphan commit from `dist/` to the `gh-pages` branch without touching your working tree or `main`.
3. In GitHub repository **Settings → Pages**, set **Source** to **Deploy from a branch**, select **`gh-pages`** and **`/ (root)`**, and click **Save**.
4. Use `npm run deploy:dry` to verify the exact build config, file count, and orphan commit locally without pushing.

### Option 2: Automated GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml))

1. Push to `main` (or `master`).
2. In GitHub repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The workflow automatically detects `<owner>.github.io` / `public/CNAME` vs. subpath repositories, builds `dist/`, and deploys to GitHub Pages.

---

## Open Source Libraries & Licenses

PDF Pilot is built exclusively with free, open-source software. Because Ghostscript WASM is licensed under **AGPL-3.0-or-later**, this project as a whole is distributed under **AGPL-3.0-or-later**. **MuPDF is not used.**

| Library | Role | License | Upstream Source |
| --- | --- | --- | --- |
| **Ghostscript** (`@wasm-zoo/ghostscript`, v10.08.1) | Compression, Grayscale, PDF/A, PDF/X, Downsampling | **AGPL-3.0-or-later** (Wrapper: MIT) | https://github.com/ArtifexSoftware/ghostpdl |
| **QPDF** (`@wasm-zoo/qpdf`, v12.4.3) | AES-256 Encryption, Unlock, Permissions, Linearize, Repair | **Apache-2.0** (Wrapper: MIT) | https://github.com/qpdf/qpdf |
| **PDF.js** (`pdfjs-dist`) | Rendering, Viewer, Thumbnails, Text/Link/Signature inspection | **Apache-2.0** | https://github.com/mozilla/pdf.js |
| **@cantoo/pdf-lib** | Structural PDF edits, Forms, Annotations, Metadata, Outlines | **MIT** | https://github.com/Cantoo-scribe/pdf-lib |
| **Tesseract.js** | Client-side OCR (English, Hindi & more) | **Apache-2.0** | https://github.com/naptha/tesseract.js |
| **JSZip** | ZIP archives & EPUB packaging | **MIT OR GPL-3.0-or-later** | https://github.com/Stuk/jszip |
| **docx** | Basic DOCX generation | **MIT** | https://github.com/dolanmiu/docx |
| **jsPDF** | Supplemental PDF helpers | **MIT** | https://github.com/parallax/jsPDF |
| **qrcode** / **jsQR** / **JsBarcode** | QR generation, QR decoding, 1D barcodes | **MIT / Apache-2.0 / MIT** | https://github.com/soldair/node-qrcode |
| **marked** / **DOMPurify** | Markdown parsing & HTML sanitization | **MIT / Apache-2.0** | https://github.com/markedjs/marked |
| **React, Vite, Tailwind CSS, Zustand, Lucide** | UI framework, bundler, styling, state, icons | **MIT / ISC** | https://github.com/facebook/react |

---

## Known Limitations

- **Office Documents (Word / Excel / PowerPoint to PDF)**: Marked **"Not available offline"**. Accurate `.docx`, `.xlsx`, and `.pptx` layout/pagination cannot be reliably performed client-side without a native office engine such as LibreOffice.
- **Find & Replace Text**: Best-effort overlay replacement. PDFs position glyphs by coordinates rather than flowing paragraphs and often embed subsetted fonts, so replaced text uses standard fonts and will not reflow surrounding text.
- **True Redaction**: Pages containing redaction boxes are permanently rasterized at 200 DPI with opaque black rectangles and stripped of old text/annotations so zero underlying text survives; unmodified pages remain vector.
- **Digital Signature Verification**: View-only inspection of signature metadata, `ByteRange` coverage, PKCS#7 payload size, and signed-data SHA-256 hash. Root Certificate Authority (CA) chain & OCSP/CRL revocation checks require online trust stores and are not performed offline.
- **OCR Language Data**: Tesseract OCR core & worker are precached offline, while per-language `.traineddata.gz` files (e.g., `eng`, `hin`) are downloaded on first use of that language and cached locally thereafter.
- **Large Files & Browser Memory**: Although heavy work runs sequentially page-by-page inside Web Workers with explicit canvas and document cleanup, browser tabs enforce per-tab RAM limits (typically 1–4 GB). Very large or ultra-high-DPI files can still hit device memory limits, in which case splitting or lowering DPI is recommended.
