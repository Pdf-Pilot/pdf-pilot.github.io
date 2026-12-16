import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { generateOgPng } from './ogImage.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrEntryPath = path.join(rootDir, 'dist-ssr', 'entry-server.js');

const templatePath = path.join(distDir, 'index.html');
if (!fs.existsSync(templatePath)) {
  throw new Error('dist/index.html not found; run vite build first.');
}
if (!fs.existsSync(ssrEntryPath)) {
  throw new Error('dist-ssr/entry-server.js not found; run vite build --ssr first.');
}

const baseHtml = fs.readFileSync(templatePath, 'utf8');
const rawBase = process.env.VITE_BASE_PATH || '/';
const basePath = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
const routerBasename = basePath === '/' ? '/' : basePath.replace(/\/+$/, '');
const siteUrlRaw =
  process.env.VITE_SITE_URL || `https://pdf-pilot.github.io${basePath}`;
const siteUrl = siteUrlRaw.endsWith('/') ? siteUrlRaw : `${siteUrlRaw}/`;

const ssrMod = await import(pathToFileURL(ssrEntryPath).href);
const {
  render,
  getAllTools,
  getToolSlug,
  INDIA_LANDING_PAGES,
  HINDI_TOOL_PAGES,
  BLOG_POSTS,
} = ssrMod;

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHtmlDocument(routePath, bodyHtml, seo) {
  const isHindi = routePath === '/hi/' || routePath.startsWith('/hi/');
  const title = seo?.title || 'PDF Pilot — 100% Client-Side Private PDF Tools';
  const desc =
    seo?.description ||
    'Free, open-source PDF tools running 100% locally in your browser. Zero uploads.';
  const canonical = seo?.canonicalUrl || `${siteUrl}${routePath.replace(/^\/+/, '')}`;
  const ogImage = seo?.ogImageUrl || `${siteUrl}og/home.png`;
  const ogType = seo?.ogType || 'website';
  const robotsContent = seo?.noindex
    ? 'noindex,follow'
    : 'index,follow,max-image-preview:large';

  const hreflangTags = (seo?.hreflangs || [])
    .map(
      (h) =>
        `    <link rel="alternate" hreflang="${escapeAttr(h.lang)}" href="${escapeAttr(h.href)}" data-seo-hreflang="1" />`
    )
    .join('\n');

  const jsonLdTags = (seo?.jsonLdBlocks || [])
    .map(
      (block) =>
        `    <script type="application/ld+json" data-seo-jsonld="1">${JSON.stringify(block)}</script>`
    )
    .join('\n');

  const headInjections = [
    `    <meta name="robots" content="${robotsContent}" />`,
    `    <link rel="canonical" href="${escapeAttr(canonical)}" />`,
    `    <meta property="og:site_name" content="PDF Pilot" />`,
    `    <meta property="og:url" content="${escapeAttr(canonical)}" />`,
    `    <meta property="og:image" content="${escapeAttr(ogImage)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `    <meta name="twitter:description" content="${escapeAttr(desc)}" />`,
    `    <meta name="twitter:image" content="${escapeAttr(ogImage)}" />`,
    hreflangTags,
    jsonLdTags,
  ]
    .filter(Boolean)
    .join('\n');

  return baseHtml
    .replace('<html lang="en">', `<html lang="${isHindi ? 'hi' : 'en'}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeAttr(desc)}" />`
    )
    .replace(
      /<meta\s+property="og:type"[\s\S]*?\/>/,
      `<meta property="og:type" content="${escapeAttr(ogType)}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${escapeAttr(title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${escapeAttr(desc)}" />`
    )
    .replace('href="./favicon.svg"', `href="${basePath}favicon.svg"`)
    .replace('</head>', `${headInjections}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
}

// 1. Generate unique OG images
generateOgPng(path.join(distDir, 'og', 'home.png'), {
  title: '104 FREE PDF TOOLS',
  badge: 'OFFLINE PWA - ZERO UPLOAD',
});
generateOgPng(path.join(distDir, 'og', 'default.png'), {
  title: 'PDF PILOT',
  badge: '100% CLIENT-SIDE PRIVACY',
});

const tools = getAllTools();
for (const tool of tools) {
  const slug = getToolSlug(tool);
  generateOgPng(path.join(distDir, 'og', `${slug}.png`), {
    title: tool.name,
    badge: `${tool.category.toUpperCase()} - NO UPLOAD`,
  });
}

for (const india of INDIA_LANDING_PAGES) {
  generateOgPng(path.join(distDir, 'og', `${india.slug}.png`), {
    title: india.h1.replace(/\(.*?\)/g, '').trim(),
    badge: 'INDIA PORTAL PRESET - ZERO UPLOAD',
  });
}

// 2. Collect all routes to pre-render
const routes = [
  '/',
  '/hi/',
  '/blog/',
  '/about/',
  '/how-local-processing-works/',
  '/client-side-vs-server-pdf-tools/',
  '/privacy-policy/',
  '/terms/',
  '/contact/',
  ...tools.map((t) => t.route),
  ...INDIA_LANDING_PAGES.map((p) => p.route),
  ...HINDI_TOOL_PAGES.map((p) => p.route),
  ...BLOG_POSTS.map((b) => b.route),
];

const uniqueRoutes = Array.from(new Set(routes));
const sitemapEntries = [];
const lastmod = new Date().toISOString().slice(0, 10);

for (const route of uniqueRoutes) {
  const ssrLocation =
    routerBasename === '/' ? route : `${routerBasename}${route}`;
  const { html: appHtml, seo } = render(ssrLocation, routerBasename);
  const fullHtml = buildHtmlDocument(route, appHtml, seo);

  const rel = route.replace(/^\/+|\/+$/g, '');
  const outPath = rel
    ? path.join(distDir, rel, 'index.html')
    : path.join(distDir, 'index.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, fullHtml, 'utf8');

  if (!seo?.noindex) {
    sitemapEntries.push({
      loc: seo?.canonicalUrl || `${siteUrl}${rel ? `${rel}/` : ''}`,
      hreflangs: seo?.hreflangs || [],
    });
  }
}

// 3. Safe GitHub Pages 404.html fallback
const notFoundHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="robots" content="noindex,follow" />
    <title>Redirecting... | PDF Pilot</title>
    <script>
      (function () {
        var base = ${JSON.stringify(basePath)};
        var target = window.location.pathname + window.location.search + window.location.hash;
        try {
          sessionStorage.setItem('ghp_redirect', target);
        } catch (e) {}
        window.location.replace(base);
      })();
    </script>
  </head>
  <body>
    <p>Redirecting to <a href="${escapeAttr(basePath)}">PDF Pilot</a>...</p>
  </body>
</html>`;
fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');

// 4. Generate sitemap.xml & robots.txt
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries
  .map((entry) => {
    const alts = entry.hreflangs
      .map(
        (h) =>
          `    <xhtml:link rel="alternate" hreflang="${escapeAttr(h.lang)}" href="${escapeAttr(h.href)}" />`
      )
      .join('\n');
    return `  <url>
    <loc>${escapeAttr(entry.loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>${alts ? `\n${alts}` : ''}
  </url>`;
  })
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');

const robots = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /dashboard/
Disallow: /login/
Disallow: /auth/
Disallow: /private/

Sitemap: ${siteUrl}sitemap.xml
`;
fs.writeFileSync(path.join(distDir, 'robots.txt'), robots, 'utf8');

// Clean temporary SSR build directory
fs.rmSync(path.join(rootDir, 'dist-ssr'), { recursive: true, force: true });

console.log(
  `Prerendered ${uniqueRoutes.length} routes, ${tools.length + INDIA_LANDING_PAGES.length + 2} OG PNGs, sitemap.xml, robots.txt, and 404.html.`
);
