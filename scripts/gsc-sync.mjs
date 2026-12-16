#!/usr/bin/env node
/**
 * PDF Pilot — Google Search Console Sync & Indexing Inspector
 *
 * Automates:
 *   1. Authentication via Service Account JSON (zero-interaction) OR OAuth 2.0 Desktop JSON
 *   2. Property verification via searchconsole.sites.list() (supports https://... and sc-domain:...)
 *   3. Sitemap submission via searchconsole.sitemaps.submit() & status check
 *   4. URL Inspection via searchconsole.urlInspection.index.inspect() on key routes (or --all for all sitemap URLs)
 *
 * Usage:
 *   npm run gsc:sync
 *   node scripts/gsc-sync.mjs [--all] [--urls=https://pdf-pilot.github.io/] [--skip-inspect]
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import readline from 'node:readline';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { google } from 'googleapis';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const GSC_SCOPE = 'https://www.googleapis.com/auth/webmasters';

function loadEnvFiles() {
  const preExistingKeys = new Set(Object.keys(process.env));
  for (const fileName of ['.env', '.env.local']) {
    const filePath = path.join(ROOT_DIR, fileName);
    if (!fs.existsSync(filePath)) continue;

    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIndex = line.indexOf('=');
      if (eqIndex <= 0) continue;

      const key = line.slice(0, eqIndex).trim();
      if (preExistingKeys.has(key)) continue;

      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  }
}

function parseCliArgs(argv) {
  const args = { urls: null, skipInspect: false, inspectAll: false };
  for (const arg of argv) {
    if (arg === '--skip-inspect') {
      args.skipInspect = true;
    } else if (arg === '--all') {
      args.inspectAll = true;
    } else if (arg.startsWith('--urls=')) {
      args.urls = arg
        .slice('--urls='.length)
        .split(',')
        .map((u) => u.trim())
        .filter(Boolean);
    }
  }
  return args;
}

function discoverKeyUrls(baseHttpUrl, inspectAll) {
  if (inspectAll) {
    const builtSitemap = path.join(ROOT_DIR, 'dist', 'sitemap.xml');
    if (fs.existsSync(builtSitemap)) {
      const xml = fs.readFileSync(builtSitemap, 'utf8');
      const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
      if (locs.length > 0) return locs;
    }
  }

  return [
    `${baseHttpUrl}/`,
    `${baseHttpUrl}/hi/`,
    `${baseHttpUrl}/blog/`,
    `${baseHttpUrl}/about/`,
    `${baseHttpUrl}/how-local-processing-works/`,
    `${baseHttpUrl}/client-side-vs-server-pdf-tools/`,
    `${baseHttpUrl}/merge-pdf/`,
    `${baseHttpUrl}/split-pdf/`,
    `${baseHttpUrl}/compress-pdf/`,
  ];
}

function openBrowser(url) {
  const cmd =
    process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin'
        ? `open "${url}"`
        : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

async function authorizeOAuthDesktop(creds, tokenPath) {
  const clientConfig = creds.installed || creds.web;
  if (!clientConfig?.client_id || !clientConfig?.client_secret) {
    throw new Error('Invalid OAuth client JSON: missing client_id or client_secret.');
  }

  if (fs.existsSync(tokenPath)) {
    const savedTokens = JSON.parse(fs.readFileSync(tokenPath, 'utf8'));
    const redirectUri = clientConfig.redirect_uris?.[0] || 'http://localhost';
    const oauth2Client = new google.auth.OAuth2(
      clientConfig.client_id,
      clientConfig.client_secret,
      redirectUri
    );
    oauth2Client.setCredentials(savedTokens);
    oauth2Client.on('tokens', (newTokens) => {
      const merged = { ...savedTokens, ...newTokens };
      fs.writeFileSync(tokenPath, JSON.stringify(merged, null, 2), { mode: 0o600 });
    });
    return { auth: oauth2Client, mode: 'oauth-cached' };
  }

  console.log('\n[Auth] OAuth 2.0 Desktop credentials detected (one-time browser authorization required).');
  console.log('       Tip: For zero-interaction CI usage, use a Service Account JSON key ("type": "service_account").\n');

  return new Promise((resolve, reject) => {
    let settled = false;
    let rl = null;
    let oauth2Client;

    function cleanup() {
      try {
        rl?.close();
      } catch {}
      try {
        server.close();
      } catch {}
    }

    const server = http.createServer(async (req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://localhost');
        const code = reqUrl.searchParams.get('code');
        const error = reqUrl.searchParams.get('error');

        if (error) {
          res.writeHead(400, { 'Content-Type': 'text/html' });
          res.end(`<h2>Authorization failed</h2><p>${error}</p>`);
          cleanup();
          reject(new Error(`OAuth authorization failed: ${error}`));
          return;
        }

        if (!code) {
          res.writeHead(200, { 'Content-Type': 'text/plain' });
          res.end('Waiting for Google OAuth code...');
          return;
        }

        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);
        fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2), { mode: 0o600 });

        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<h2>Google Search Console authorized!</h2><p>You can close this tab and return to your terminal.</p>');

        oauth2Client.on('tokens', (newTokens) => {
          const merged = { ...tokens, ...newTokens };
          fs.writeFileSync(tokenPath, JSON.stringify(merged, null, 2), { mode: 0o600 });
        });

        settled = true;
        cleanup();
        resolve({ auth: oauth2Client, mode: 'oauth-interactive' });
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Token exchange failed. Check terminal.');
        cleanup();
        reject(err);
      }
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 8080;
      const redirectUri = `http://localhost:${port}`;

      oauth2Client = new google.auth.OAuth2(
        clientConfig.client_id,
        clientConfig.client_secret,
        redirectUri
      );

      const authUrl = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: [GSC_SCOPE],
      });

      console.log('Open this URL in your browser to authorize Search Console access:\n');
      console.log(`  ${authUrl}\n`);
      openBrowser(authUrl);

      rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      rl.question(
        'Waiting for localhost callback (or paste the redirected URL / ?code=... here): ',
        async (answer) => {
          if (settled || !answer.trim()) return;
          try {
            let code = answer.trim();
            if (code.startsWith('http')) {
              code = new URL(code).searchParams.get('code') || code;
            }
            const { tokens } = await oauth2Client.getToken(code);
            oauth2Client.setCredentials(tokens);
            fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2), { mode: 0o600 });
            settled = true;
            cleanup();
            resolve({ auth: oauth2Client, mode: 'oauth-interactive' });
          } catch (err) {
            cleanup();
            reject(err);
          }
        }
      );
    });
  });
}

async function getAuthClient(credentialsPath, tokenPath) {
  if (!fs.existsSync(credentialsPath)) {
    throw new Error(
      `Credentials file not found at: ${credentialsPath}\n` +
        'Place your Google Cloud Service Account JSON (or OAuth Desktop JSON) at that path, or set GSC_CREDENTIALS_PATH.'
    );
  }

  const creds = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));

  if (creds.type === 'service_account') {
    const auth = new google.auth.GoogleAuth({
      keyFile: credentialsPath,
      scopes: [GSC_SCOPE],
    });
    return { auth, mode: 'service_account', identity: creds.client_email };
  }

  if (creds.installed || creds.web) {
    return authorizeOAuthDesktop(creds, tokenPath);
  }

  throw new Error(
    `Unsupported credentials JSON in ${credentialsPath}. Expected "type": "service_account" or "installed"/"web" OAuth client.`
  );
}

function resolveMatchingSite(siteEntries, desiredSiteUrl) {
  if (!siteEntries || siteEntries.length === 0) return null;

  const normalizeUrl = (u) => u.trim().toLowerCase().replace(/\/+$/, '');
  const targetNorm = normalizeUrl(desiredSiteUrl);

  const exact = siteEntries.find((s) => normalizeUrl(s.siteUrl || '') === targetNorm);
  if (exact) return exact;

  const hostFromDesired = desiredSiteUrl
    .replace(/^sc-domain:/i, '')
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .toLowerCase();

  return (
    siteEntries.find((s) => {
      const entryHost = (s.siteUrl || '')
        .replace(/^sc-domain:/i, '')
        .replace(/^https?:\/\//i, '')
        .replace(/\/.*$/, '')
        .toLowerCase();
      return entryHost === hostFromDesired;
    }) || null
  );
}

function deriveBaseHttpUrl(matchedSiteUrl) {
  const envUrl = process.env.VITE_SITE_URL;
  if (envUrl) return envUrl.replace(/\/+$/, '');
  if (matchedSiteUrl.startsWith('sc-domain:')) {
    return `https://${matchedSiteUrl.slice('sc-domain:'.length).replace(/\/+$/, '')}`;
  }
  return matchedSiteUrl.replace(/\/+$/, '');
}

async function main() {
  loadEnvFiles();
  const cli = parseCliArgs(process.argv.slice(2));

  const credentialsPath = path.resolve(
    ROOT_DIR,
    process.env.GSC_CREDENTIALS_PATH || 'gsc-credentials.json'
  );
  const tokenPath = path.resolve(
    ROOT_DIR,
    process.env.GSC_TOKEN_PATH || 'gsc-token.json'
  );
  const configuredSiteUrl =
    process.env.GSC_SITE_URL ||
    process.env.VITE_SITE_URL ||
    'https://pdf-pilot.github.io/';

  console.log('=== PDF Pilot Google Search Console Sync ===');
  console.log(`Credentials : ${credentialsPath}`);
  console.log(`Target Site : ${configuredSiteUrl}`);

  const { auth, mode, identity } = await getAuthClient(credentialsPath, tokenPath);
  console.log(`Auth Mode   : ${mode}${identity ? ` (${identity})` : ''}\n`);

  const searchconsole = google.searchconsole({ version: 'v1', auth });

  console.log('[1/3] Checking accessible Search Console properties...');
  const sitesRes = await searchconsole.sites.list();
  const sites = sitesRes.data.siteEntry || [];

  for (const s of sites) {
    console.log(`  - ${s.siteUrl} (${s.permissionLevel})`);
  }

  const matchedSite = resolveMatchingSite(sites, configuredSiteUrl);
  if (!matchedSite?.siteUrl) {
    console.error(`\n  Target property "${configuredSiteUrl}" is NOT added or shared in Search Console yet.`);
    console.error('  Action required: Add & verify it in Google Search Console (https://search.google.com/search-console), then re-run npm run gsc:sync.');
    process.exit(1);
  }
  if (matchedSite.permissionLevel === 'siteUnverifiedUser') {
    console.error(`\n  Property "${matchedSite.siteUrl}" is added but UNVERIFIED (siteUnverifiedUser).`);
    console.error("  Action required: Click 'Verify' in Google Search Console, then re-run npm run gsc:sync.");
    process.exit(1);
  }

  const activeSiteUrl = matchedSite.siteUrl;
  const baseHttpUrl = deriveBaseHttpUrl(activeSiteUrl);
  const sitemapUrl = (process.env.GSC_SITEMAP_URL || `${baseHttpUrl}/sitemap.xml`).trim();
  console.log(`  Matched property: ${activeSiteUrl} (${matchedSite.permissionLevel})\n`);

  console.log(`[2/3] Submitting sitemap: ${sitemapUrl}`);
  await searchconsole.sitemaps.submit({
    siteUrl: activeSiteUrl,
    feedpath: sitemapUrl,
  });
  console.log('  Sitemap submitted successfully.');

  try {
    const smInfo = await searchconsole.sitemaps.get({
      siteUrl: activeSiteUrl,
      feedpath: sitemapUrl,
    });
    const d = smInfo.data;
    console.log(`  Last Submitted : ${d.lastSubmitted || 'Just now'}`);
    console.log(`  Pending        : ${d.isPending ? 'Yes' : 'No'}`);
    console.log(`  Warnings/Errors: ${d.warnings || 0} warnings, ${d.errors || 0} errors`);
    if (Array.isArray(d.contents) && d.contents.length > 0) {
      for (const item of d.contents) {
        console.log(`  Content (${item.type || 'web'}): ${item.submitted || 0} submitted, ${item.indexed || 0} indexed`);
      }
    }
  } catch (err) {
    console.log(`  Note: Could not fetch immediate sitemap status (${err.message}).`);
  }

  if (cli.skipInspect) {
    console.log('\n[3/3] URL Inspection skipped (--skip-inspect).');
    return;
  }

  const urlsToInspect = cli.urls ? cli.urls : discoverKeyUrls(baseHttpUrl, cli.inspectAll);
  console.log(`\n[3/3] Inspecting ${urlsToInspect.length} URL(s)...`);

  for (const inspectionUrl of urlsToInspect) {
    console.log(`\n  URL: ${inspectionUrl}`);
    try {
      const inspectRes = await searchconsole.urlInspection.index.inspect({
        requestBody: {
          inspectionUrl,
          siteUrl: activeSiteUrl,
          languageCode: 'en-US',
        },
      });

      const result = inspectRes.data.inspectionResult || {};
      const idx = result.indexStatusResult || {};
      const mob = result.mobileUsabilityResult;
      const rich = result.richResultsResult;

      console.log(`    Verdict          : ${idx.verdict || 'UNKNOWN'}`);
      console.log(`    Coverage State   : ${idx.coverageState || 'UNKNOWN'}`);
      console.log(`    Indexing State   : ${idx.indexingState || 'UNKNOWN'}`);
      console.log(`    Robots.txt State : ${idx.robotsTxtState || 'UNKNOWN'}`);
      console.log(`    Page Fetch State : ${idx.pageFetchState || 'UNKNOWN'}`);
      console.log(`    Crawled As       : ${idx.crawledAs || 'N/A'}`);
      console.log(`    Last Crawl Time  : ${idx.lastCrawlTime || 'Not crawled yet'}`);
      console.log(`    User Canonical   : ${idx.userCanonical || 'None'}`);
      console.log(`    Google Canonical : ${idx.googleCanonical || 'Not selected yet'}`);

      if (mob) {
        console.log(`    Mobile Usability : ${mob.verdict || 'UNKNOWN'}`);
      } else {
        console.log('    Mobile Usability : N/A (deprecated by Google Search Console API)');
      }

      if (rich) {
        const items = (rich.detectedItems || []).map((i) => i.richResultType).join(', ');
        console.log(`    Rich Results     : ${rich.verdict || 'UNKNOWN'}${items ? ` [${items}]` : ''}`);
      }
    } catch (err) {
      console.error(`    Inspection Error : ${err.message}`);
    }
  }

  console.log('\n=== Done ===');
}

main().catch((err) => {
  console.error('\n[GSC Sync Error]', err.message || err);
  process.exit(1);
});
