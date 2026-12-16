/**
 * Resolves a static asset path (worker, WASM binary, icon, OG image) against Vite's BASE_URL
 * so it works identically at root `/` and under any GitHub Pages subpath `/<repo>/`.
 */
export function resolveAssetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || '/';
  const originBase =
    typeof window !== 'undefined' ? window.location.href : 'http://localhost/';
  const baseUrl = new URL(base.endsWith('/') ? base : `${base}/`, originBase);
  return new URL(clean, baseUrl).href;
}

export function resolveAssetDir(relativeDir: string): string {
  const url = resolveAssetUrl(relativeDir);
  return url.endsWith('/') ? url : `${url}/`;
}

export function getRouterBasename(): string {
  const base = import.meta.env.BASE_URL || '/';
  if (base === '/') return '/';
  return base.replace(/\/+$/, '');
}

export function getSiteBaseUrl(): string {
  const configured =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL) ||
    (typeof process !== 'undefined' && process.env?.VITE_SITE_URL) ||
    '';
  if (configured) {
    return configured.endsWith('/') ? configured : `${configured}/`;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normBase = base.endsWith('/') ? base : `${base}/`;
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${normBase}`;
  }
  return `https://pdftoolkit.github.io${normBase}`;
}

export function buildCanonicalUrl(routePath: string): string {
  const siteBase = getSiteBaseUrl();
  const clean = routePath.replace(/^\/+/, '');
  if (!clean) return siteBase;
  const withSlash = clean.endsWith('/') ? clean : `${clean}/`;
  return `${siteBase}${withSlash}`;
}
