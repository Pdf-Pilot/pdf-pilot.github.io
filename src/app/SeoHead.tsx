import { createContext, useContext, useEffect } from 'react';
import { buildCanonicalUrl, resolveAssetUrl } from '../utils/assets';

export interface HreflangEntry {
  lang: string;
  path: string;
}

export interface SeoHeadProps {
  title: string;
  description: string;
  routePath: string;
  ogImagePath?: string;
  ogType?: 'website' | 'article';
  hreflangs?: HreflangEntry[];
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
  noindex?: boolean;
}

export interface CollectedSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImageUrl: string;
  ogType: string;
  hreflangs: Array<{ lang: string; href: string }>;
  jsonLdBlocks: Array<Record<string, unknown>>;
  noindex?: boolean;
}

const SeoContext = createContext<((data: CollectedSeo) => void) | null>(null);

export function SeoProvider({
  onCollect,
  children,
}: {
  onCollect: (data: CollectedSeo) => void;
  children: React.ReactNode;
}) {
  return <SeoContext.Provider value={onCollect}>{children}</SeoContext.Provider>;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SeoHead({
  title,
  description,
  routePath,
  ogImagePath = 'og/default.png',
  ogType = 'website',
  hreflangs = [],
  jsonLd,
  noindex = false,
}: SeoHeadProps) {
  const collect = useContext(SeoContext);
  const canonicalUrl = buildCanonicalUrl(routePath);
  const ogImageUrl =
    typeof window !== 'undefined'
      ? resolveAssetUrl(ogImagePath)
      : `${buildCanonicalUrl('').replace(/\/+$/, '')}/${ogImagePath.replace(/^\/+/, '')}`;
  const jsonLdBlocks = Array.isArray(jsonLd)
    ? jsonLd
    : jsonLd
      ? [jsonLd]
      : [];
  const resolvedHreflangs = hreflangs.map((h) => ({
    lang: h.lang,
    href: buildCanonicalUrl(h.path),
  }));

  if (collect) {
    collect({
      title,
      description,
      canonicalUrl,
      ogImageUrl,
      ogType,
      hreflangs: resolvedHreflangs,
      jsonLdBlocks,
      noindex,
    });
  }

  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'
    );
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', 'PDF Toolkit');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImageUrl);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImageUrl);

    document.head
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((n) => n.remove());
    for (const h of resolvedHreflangs) {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = h.lang;
      link.href = h.href;
      link.setAttribute('data-seo-hreflang', '1');
      document.head.appendChild(link);
    }

    document.head
      .querySelectorAll('script[data-seo-jsonld="1"]')
      .forEach((n) => n.remove());
    for (const block of jsonLdBlocks) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', '1');
      script.textContent = JSON.stringify(block);
      document.head.appendChild(script);
    }
  }, [
    title,
    description,
    canonicalUrl,
    ogImageUrl,
    ogType,
    noindex,
    JSON.stringify(resolvedHreflangs),
    JSON.stringify(jsonLdBlocks),
  ]);

  return null;
}
