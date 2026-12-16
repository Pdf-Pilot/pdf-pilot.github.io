/**
 * Optional cookieless, privacy-friendly analytics loader (Cloudflare Web Analytics or GoatCounter).
 * Activated only when VITE_CF_ANALYTICS_TOKEN or VITE_GOATCOUNTER_URL is configured at build time.
 */
export function initPrivacyAnalytics(): void {
  if (typeof document === 'undefined') return;

  const cfToken = import.meta.env.VITE_CF_ANALYTICS_TOKEN as string | undefined;
  if (cfToken) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: cfToken }));
    document.head.appendChild(s);
  }

  const goatUrl = import.meta.env.VITE_GOATCOUNTER_URL as string | undefined;
  if (goatUrl) {
    const s = document.createElement('script');
    s.async = true;
    s.src = '//gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', goatUrl);
    document.head.appendChild(s);
  }
}
