import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, FileText, Search, Sparkles, Trash2 } from 'lucide-react';
import {
  CATEGORY_META,
  getAllTools,
  getPopularTools,
  getToolById,
} from '../tools/registry';
import type { ToolCategory } from '../tools/types';
import { ToolCard } from '../components/ToolCard';
import { useAppStore } from '../store/useAppStore';
import { useI18n } from '../i18n';
import { formatBytes } from '../utils/format';
import { SeoHead } from './SeoHead';
import { INDIA_LANDING_PAGES } from '../seo/indiaPages';
import { BLOG_POSTS } from '../content/blogPosts';

export function HomePage() {
  const { t, language } = useI18n();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'all'>(
    'all'
  );

  const recentTools = useAppStore((s) => s.recentTools);
  const recentFiles = useAppStore((s) => s.recentFiles);
  const clearRecentFiles = useAppStore((s) => s.clearRecentFiles);

  const allTools = useMemo(() => getAllTools(), []);
  const popularTools = useMemo(() => getPopularTools(), []);

  const recentToolObjects = useMemo(
    () =>
      recentTools
        .map((id) => getToolById(id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [recentTools]
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTools.filter((tool) => {
      if (activeCategory !== 'all' && tool.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        tool.name,
        tool.nameHi,
        tool.description,
        tool.descriptionHi,
        tool.id,
        ...(tool.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allTools, activeCategory, query]);

  const showHomeSections = query.trim() === '' && activeCategory === 'all';

  return (
    <div className="space-y-8">
      <SeoHead
        title="PDF Pilot — 104 Free Private PDF Tools Online (No Upload)"
        description="Merge, split, compress, unlock, OCR, and edit PDFs online free without uploading files. 100% private, runs in your browser offline."
        routePath="/"
        ogImagePath="og/home.png"
        hreflangs={[
          { lang: 'en', path: '/' },
          { lang: 'hi', path: '/hi/' },
          { lang: 'x-default', path: '/' },
        ]}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            '@id': 'https://pdf-pilot.github.io/#organization',
            name: 'PDF Pilot',
            url: 'https://pdf-pilot.github.io/',
            logo: 'https://pdf-pilot.github.io/favicon.svg',
            founder: {
              '@type': 'Person',
              name: 'Khushwinder',
              url: 'https://khushwinder-dev.github.io/',
            },
            sameAs: ['https://khushwinder-dev.github.io/'],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            '@id': 'https://pdf-pilot.github.io/#website',
            name: 'PDF Pilot',
            url: 'https://pdf-pilot.github.io/',
            inLanguage: 'en',
            publisher: { '@id': 'https://pdf-pilot.github.io/#organization' },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            '@id': 'https://pdf-pilot.github.io/#webapp',
            name: 'PDF Pilot',
            url: 'https://pdf-pilot.github.io/',
            description:
              '100% client-side, private, offline PDF toolkit running in your browser via WebAssembly.',
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
            publisher: { '@id': 'https://pdf-pilot.github.io/#organization' },
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
        ]}
      />

      <section className="space-y-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {t.tagline}
          </h1>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-900 shadow-xs transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div
          role="tablist"
          aria-label="Tool categories"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              activeCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t.allTools} ({allTools.length})
          </button>
          {CATEGORY_META.map((cat) => {
            const count = allTools.filter((t) => t.category === cat.id).length;
            if (count === 0) return null;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat.id
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {language === 'hi' ? cat.labelHi : cat.label} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {showHomeSections && recentToolObjects.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t.recentTools}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentToolObjects.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>
      )}

      {showHomeSections && recentFiles.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t.recentFiles}
            </h2>
            <button
              type="button"
              onClick={clearRecentFiles}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.clearHistory}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentFiles.slice(0, 8).map((entry, i) => {
              const tool = getToolById(entry.toolId);
              return (
                <Link
                  key={`${entry.name}-${entry.usedAt}-${i}`}
                  to={tool?.route || '/'}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <FileText className="h-3.5 w-3.5 text-slate-400" />
                  <span className="max-w-[180px] truncate font-medium">
                    {entry.name}
                  </span>
                  <span className="text-slate-400">
                    ({formatBytes(entry.size)})
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {showHomeSections && popularTools.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t.popularTools}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {popularTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {activeCategory === 'all'
            ? t.allTools
            : t.categories[activeCategory]}
        </h2>
        {filteredTools.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            {t.noToolsFound}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        )}
      </section>

      {showHomeSections && (
        <section className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              India Exam, Portal &amp; e-Aadhaar Quick Tools
            </h2>
            <ul className="space-y-2 text-xs">
              {INDIA_LANDING_PAGES.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={p.route}
                    className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {p.h1} →
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/hi/"
                  className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  हिन्दी PDF टूल्स (Hindi Tools Hub) →
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                How-To Guides &amp; Privacy Explainers
              </h2>
              <Link
                to="/blog/"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                All Guides →
              </Link>
            </div>
            <ul className="space-y-2 text-xs">
              {BLOG_POSTS.map((post) => (
                <li key={post.slug}>
                  <Link
                    to={post.route}
                    className="font-medium text-slate-700 hover:text-blue-600 hover:underline dark:text-slate-300 dark:hover:text-blue-400"
                  >
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
