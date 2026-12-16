# PDF Toolkit — Launch Checklist, Custom Domain Setup & 90-Day SEO Plan

---

## 1. Custom Domain Setup on GitHub Pages (`CNAME`)

Hosting on a custom domain (e.g., `pdftoolkit.in` or `tools.yourdomain.com`) builds brand trust, earns higher CTR in Indian SERPs, and keeps your URLs portable if you ever switch static hosts.

1. **Create `public/CNAME`**:
   - Put your exact domain on a single line (e.g., `pdftoolkit.in` or `www.pdftoolkit.in`). Vite copies everything in `public/` into `dist/`.
2. **Update Build Base & Site URL**:
   - In [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), set:
     - `VITE_BASE_PATH: /` (root path instead of `/<repo-name>/`)
     - `VITE_SITE_URL: https://pdftoolkit.in/`
3. **Configure DNS Records at Your Registrar**:
   - For an apex domain (`pdftoolkit.in`), add the 4 GitHub Pages `A` records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and `AAAA` records (`2606:50c0:8000::153` through `8003::153`).
   - For a `www` subdomain, add a `CNAME` pointing `www` → `<username>.github.io`.
4. **Enable HTTPS in GitHub Settings → Pages**:
   - Enter your custom domain, wait for DNS check, and enable **Enforce HTTPS**.

---

## 2. Pre-Launch Technical & SEO Checklist

- [ ] Build with the final `VITE_BASE_PATH` and `VITE_SITE_URL` (`npm run build`).
- [ ] Verify `view-source` on `/`, `/merge-pdf/`, `/compress-pdf-to-100kb/`, `/hi/merge-pdf/`, and `/blog/how-to-compress-pdf-without-losing-quality/` shows unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, `hreflang`, OG/Twitter tags, `SoftwareApplication`/`FAQPage`/`BreadcrumbList` JSON-LD, and full H1/H2/FAQ body HTML.
- [ ] Verify `robots.txt` points to the exact `sitemap.xml` URL and `404.html` handles unknown URLs cleanly.
- [ ] Verify `og/*.png` cards return HTTP `200 OK` and pass Open Graph / Twitter Card inspection.
- [ ] Enable optional cookieless analytics by setting `VITE_CF_ANALYTICS_TOKEN` (Cloudflare Web Analytics) or `VITE_GOATCOUNTER_URL` (GoatCounter) in GitHub Actions repository variables.
- [ ] Run Lighthouse (Mobile & Desktop) on `/`, `/merge-pdf/`, and `/compress-pdf/` to verify LCP < 2.5s, CLS < 0.1, INP < 200ms, Accessibility ≥ 95, SEO = 100.

---

## 3. Search Console, Bing & Free Distribution Checklist

1. **Google Search Console**:
   - Add Domain property (recommended if using custom domain) or URL-prefix property.
   - Verify ownership via DNS TXT record or HTML tag.
   - Submit `sitemap.xml` under **Indexing → Sitemaps**.
   - Use **URL Inspection → Request Indexing** for top priority URLs: `/`, `/merge-pdf/`, `/compress-pdf/`, `/compress-pdf-to-100kb/`, `/unlock-aadhaar-pdf/`, `/hi/`, `/hi/merge-pdf/`, `/hi/compress-pdf/`.
2. **Bing Webmaster Tools**:
   - Import directly from Google Search Console and submit `sitemap.xml` (also feeds DuckDuckGo & Yahoo results).
3. **Free, Legitimate Off-Page Distribution (Zero Link Farms)**:
   - Publish a clear GitHub repository README with screenshots, privacy proof, and live demo link; add GitHub topics (`pdf`, `wasm`, `qpdf`, `ghostscript`, `offline-first`, `privacy`, `pwa`).
   - Submit to curated open-source directories and awesome-lists (`awesome-selfhosted` / `awesome-privacy` / `awesome-wasm` / AlternativeTo / OpenAlternative) where static/client-side OSS tools fit.
   - Post a technical **"Show HN"** (Hacker News) and **`r/selfhosted` / `r/opensource` / `r/india` / `r/developersIndia`** write-up focusing on the engineering achievement: running QPDF + Ghostscript + Tesseract WASM locally with zero uploads and zero `SharedArrayBuffer`.
   - Answer genuine questions on Stack Overflow, Super User, and GitHub Discussions where local/privacy PDF tools directly solve the asker’s constraint (always disclose affiliation transparently).

---

## 4. Weekly Search Console Measurement Checklist

Run this every Monday (15 minutes):

1. **Indexed Pages (`Indexing → Pages`)**: Confirm pre-rendered URLs are moving from *Discovered – currently not indexed* into *Indexed*, and check for any accidental canonical mismatches or 4xx/5xx errors.
2. **Impressions & Clicks (`Performance`, filter Country = India & Worldwide)**: Track 7-day vs. prior-7-day impressions across English, `/hi/`, and India portal pages.
3. **CTR Audit**: List top-10 impression pages with CTR < 2%; rewrite `<title>` (50–60 chars) and meta description (140–160 chars) to match the winning query phrasing.
4. **Striking-Distance Queries (Avg. Position 8–20)**: Expand the page’s FAQ section and add internal links from related tools and blog guides using natural descriptive anchor text.
5. **Zero-Impression Pages**: Identify pages with 0 impressions after 30 days—check internal linking depth, confirm they appear in `sitemap.xml`, and ensure their target keyword is distinct and helpful.
6. **Core Web Vitals (`Experience → Core Web Vitals`)**: Monitor mobile LCP, INP, and CLS as real-user CrUX data accumulates.

---

## 5. 90-Day SEO Growth Plan

### Days 1–30: Foundation, Indexing & Verification
- Ship custom domain (`CNAME`) or repo subpath build with all pre-rendered English, India-portal, and `/hi/` Hindi pages.
- Verify Google Search Console, Bing Webmaster Tools, and cookieless analytics (`VITE_CF_ANALYTICS_TOKEN` or `VITE_GOATCOUNTER_URL`).
- Request indexing for the homepage, top 10 English tools, top 5 India portal pages, `/hi/`, and initial 5 blog guides.
- Publish technical launch write-up (GitHub README, Show HN, `r/opensource`, `r/developersIndia`) to earn genuine organic mentions and initial crawl velocity.

### Days 31–60: Content Expansion & India/Hindi Optimization
- Publish Articles #6–#13 from the 20-article roadmap (mobile photo-to-PDF, UPSC/SSC/NTA size checklist, True Redaction vs. Black Box, Hindi OCR offline, AES-256 explained).
- Cross-check early Google Search Console queries in India: add Hindi `/hi/` versions for any additional tools gaining Indian search impressions (e.g., `/hi/pdf-to-png/`, `/hi/bates-numbering-pdf/`, `/hi/flatten-pdf/`).
- Improve internal linking from every blog article to 3–4 matching tool pages and India presets.

### Days 61–90: Authority, CTR Tuning & Pruning/Upgrading
- Publish Articles #14–#20 from the editorial plan (blank page removal, CSV extraction, booklet printing, sanitization, Word-to-PDF offline honesty explainer).
- Run the striking-distance optimization pass on all position 8–20 keywords: refine H1/title/meta alignment, enrich FAQs with exact user questions seen in Search Console, and verify mobile Lighthouse scores remain ≥ 95.
- Review any zero-impression or low-engagement utility pages: either expand with genuinely distinct examples/FAQs or consolidate overlapping entry points cleanly.
