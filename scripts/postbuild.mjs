import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const toolsDir = path.join(rootDir, 'src', 'tools');

const indexPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexPath)) {
  throw new Error('dist/index.html not found; run vite build first.');
}

const baseHtml = fs.readFileSync(indexPath, 'utf8');
const rawBase = process.env.VITE_BASE_PATH || '/';
const basePath = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
const siteUrlRaw =
  process.env.VITE_SITE_URL || `https://example.github.io${basePath}`;
const siteUrl = siteUrlRaw.endsWith('/') ? siteUrlRaw : `${siteUrlRaw}/`;

function walkToolFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkToolFiles(full));
    } else if (entry.name.endsWith('.tool.ts')) {
      out.push(full);
    }
  }
  return out;
}

function extractField(source, field) {
  const regex = new RegExp(
    `${field}:\\s*(?:\\n\\s*)?(['"\`])([\\s\\S]*?)\\1`,
    'm'
  );
  const m = regex.exec(source);
  return m ? m[2].replace(/\s+/g, ' ').trim() : '';
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const tools = walkToolFiles(toolsDir)
  .map((filePath) => {
    const src = fs.readFileSync(filePath, 'utf8');
    return {
      id: extractField(src, 'id'),
      name: extractField(src, 'name'),
      description: extractField(src, 'description'),
      category: extractField(src, 'category'),
      route: extractField(src, 'route'),
    };
  })
  .filter((t) => t.id && t.name);

// 1. 404.html fallback for GitHub Pages
fs.writeFileSync(path.join(distDir, '404.html'), baseHtml, 'utf8');

// 2. Pre-render tool pages at dist/tool/<id>/index.html
for (const tool of tools) {
  const pageTitle = `${tool.name} — PDF Toolkit`;
  const pageDesc = `${tool.description} 100% client-side, private, and offline in your browser.`;
  const canonical = `${siteUrl}tool/${tool.id}/`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: pageTitle,
    description: pageDesc,
    url: canonical,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  });

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(pageTitle)}</title>`)
    .replace(
      /<meta\s+name="description"[^>]*>/,
      `<meta name="description" content="${escapeHtml(pageDesc)}" />`
    )
    .replace(
      /<meta\s+property="og:title"[^>]*>/,
      `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[^>]*>/,
      `<meta property="og:description" content="${escapeHtml(pageDesc)}" />`
    )
    .replace('href="./favicon.svg"', `href="${basePath}favicon.svg"`)
    .replace(
      '</head>',
      `  <meta property="og:url" content="${escapeHtml(canonical)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />\n    <script type="application/ld+json">${jsonLd}</script>\n  </head>`
    )
    .replace(
      '<div id="root"></div>',
      `<div id="root"><main style="max-width:720px;margin:2rem auto;font-family:system-ui,sans-serif;padding:0 1rem"><h1>${escapeHtml(
        tool.name
      )}</h1><p>${escapeHtml(
        pageDesc
      )}</p><p>Your files never leave your device. Loading interactive workspace...</p></main></div>`
    );

  const outDir = path.join(distDir, 'tool', tool.id);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// 3. Generate sitemap.xml and robots.txt
const urls = [
  siteUrl,
  `${siteUrl}licenses/`,
  ...tools.map((t) => `${siteUrl}tool/${t.id}/`),
];
const lastmod = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeHtml(u)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');

const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}sitemap.xml
`;
fs.writeFileSync(path.join(distDir, 'robots.txt'), robots, 'utf8');

console.log(
  `Postbuild complete: generated 404.html, ${tools.length} pre-rendered tool pages, sitemap.xml, and robots.txt.`
);
