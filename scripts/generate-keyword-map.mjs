import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve('.');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');
if (!fs.existsSync(ssrEntry)) {
  throw new Error('Build SSR first before generating keyword map.');
}

const {
  getAllTools,
  getToolSlug,
  INDIA_LANDING_PAGES,
  HINDI_TOOL_PAGES,
  BLOG_POSTS,
} = await import(pathToFileURL(ssrEntry).href);

const rows = [];
const seenKeywords = new Set();

function addRow(url, pageType, lang, primaryKeyword, secondaryModifiers, intent) {
  let kw = primaryKeyword.toLowerCase().trim();
  if (seenKeywords.has(kw)) {
    throw new Error(`Duplicate primary keyword detected: ${kw}`);
  }
  seenKeywords.add(kw);
  rows.push({ url, pageType, lang, primaryKeyword: kw, secondaryModifiers, intent });
}

addRow(
  '/',
  'Home Hub',
  'en',
  'free offline pdf tools no upload',
  'client side pdf toolkit, browser pdf tools, private pdf editor',
  'Transactional / Hub'
);
addRow(
  '/hi/',
  'Hindi Home Hub',
  'hi',
  'free pdf tools in hindi',
  'offline pdf tools hindi, bina upload pdf tools',
  'Transactional / Hub'
);

for (const t of getAllTools()) {
  const slug = getToolSlug(t);
  const baseKw = slug.replace(/-/g, ' ');
  addRow(
    t.route,
    `Tool (${t.category})`,
    'en',
    baseKw,
    `${baseKw} online, ${baseKw} free, ${baseKw} without upload, ${baseKw} offline`,
    t.unavailableOffline ? 'Informational (Honest Limitation)' : 'Transactional'
  );
}

for (const ind of INDIA_LANDING_PAGES) {
  addRow(
    ind.route,
    'India Portal Landing',
    'en-IN',
    ind.primaryKeyword,
    `${ind.primaryKeyword} online free, ${ind.primaryKeyword} for ssc upsc, ${ind.primaryKeyword} no upload`,
    'Transactional (India Portal)'
  );
}

for (const hi of HINDI_TOOL_PAGES) {
  addRow(
    hi.route,
    'Hindi Tool Page',
    'hi',
    hi.primaryKeyword,
    `${hi.h1}, bina upload ${hi.primaryKeyword}, mobile pdf tool hindi`,
    'Transactional (Hindi/Hinglish)'
  );
}

for (const post of BLOG_POSTS) {
  addRow(
    post.route,
    'Blog Guide',
    'en',
    post.primaryKeyword,
    `${post.title.toLowerCase()}`,
    'Informational'
  );
}

addRow(
  '/client-side-vs-server-pdf-tools/',
  'Comparison / Explainer',
  'en',
  'client side vs cloud pdf tools',
  'offline pdf tools vs cloud upload sites, safe private pdf editor comparison',
  'Informational / Commercial Investigation'
);

const md = `# PDF Toolkit — Master Keyword Map & Content Matrix

> **Rules Followed**:
> - Exactly **one primary keyword per URL** (${rows.length} unique URLs, zero keyword cannibalization).
> - **No invented search volumes**: Validate demand and regional seasonality (especially India EN/HI/Hinglish) using the verification workflow below before prioritizing links or additional articles.

## Priority Candidate Keywords to Verify First

Start with these high-signal candidate clusters (no invented search volumes—check real trends and impression ranges in **Google Trends**, **Google Keyword Planner**, and **Google Search Console**):

- **Core English Transactional**: \`merge pdf\`, \`compress pdf\`, \`split pdf\`, \`pdf to jpg\`, \`images to pdf\`, \`unlock pdf\`, \`protect pdf with password\`, \`ocr pdf online\`, \`rotate pdf\`, \`delete pdf pages\`, \`redact pdf\`
- **Privacy & Long-Tail Modifiers**: \`merge pdf without upload\`, \`compress pdf offline\`, \`edit pdf no signup\`, \`sign pdf on mobile free\`
- **India Exam & Document Portals**: \`compress pdf to 100kb\`, \`compress pdf to 200kb\`, \`compress pdf to 50kb\`, \`compress pdf to 1mb\`, \`unlock aadhaar pdf\`, \`resize pdf for exam form\`
- **Hindi & Hinglish Pairs (Compare Head-to-Head in Trends)**: \`pdf ko compress kaise kare\`, \`pdf size 100kb kaise kare\`, \`pdf merge kaise kare\`, \`photo ko pdf me kaise badle\`, \`aadhaar pdf password kaise hataye\`, \`पीडीएफ कम्प्रेस करें\`, \`फोटो को पीडीएफ में बदलें\`

## How to Verify Candidate Keywords (Free Tools Only)

1. **Google Trends** (set Region = *India* and *Worldwide*, Timeframe = *Past 12 months*):
   - Compare English vs. Hinglish vs. Devanagari pairs before writing new articles (for example: \`"compress pdf to 100kb"\` vs. \`"pdf size kam kaise kare"\`, \`"unlock aadhaar pdf"\` vs. \`"aadhaar pdf password"\`, \`"pdf merge kaise kare"\` vs. \`"पीडीएफ मर्ज कैसे करें"\`).
   - Watch seasonal spikes around UPSC, SSC, NTA JEE/NEET, and university admission cycles (March–August & November–January).
2. **Google Keyword Planner** (free Google Ads account in Expert Mode, set Location = *India*, Language = *English & Hindi*):
   - Paste chunks of 20–30 primary keywords from the table below into **Get search volume and forecasts** to observe real impression ranges and top-of-page competition.
3. **Google Search Console (Performance → Search Results)**:
   - After indexing, filter by **Country = India**, inspect **Queries** with high impressions and low CTR (< 2%) or positions 8–20, and refine the page’s \`<title>\`, meta description, and FAQ headings using the exact phrasing users actually search.

---

## Complete URL-to-Keyword Map (${rows.length} Unique Pages)

| Canonical URL | Page Type | Lang | Primary Keyword (Unique) | Secondary & Long-Tail Modifiers | Search Intent |
| --- | --- | --- | --- | --- | --- |
${rows
  .map(
    (r) =>
      `| \`${r.url}\` | ${r.pageType} | ${r.lang} | \`${r.primaryKeyword}\` | ${r.secondaryModifiers} | ${r.intent} |`
  )
  .join('\n')}
`;

fs.writeFileSync(path.join(root, 'SEO_KEYWORD_MAP.md'), md, 'utf8');
console.log(`Generated SEO_KEYWORD_MAP.md with ${rows.length} unique keyword rows.`);
