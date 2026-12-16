import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Cpu,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import {
  CATEGORY_META,
  getRelatedTools,
  getToolBySlug,
  getToolSlug,
} from '../tools/registry';
import { useAppStore } from '../store/useAppStore';
import { useI18n } from '../i18n';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { PrivacyBanner } from '../components/PrivacyBanner';
import { ToolIcon } from '../components/ToolIcon';
import { ToolCard } from '../components/ToolCard';
import { SeoHead } from './SeoHead';
import { getToolSeoContent } from '../seo/toolSeoContent';
import { getHindiCounterpartRoute } from '../seo/hindiPages';
import { buildCanonicalUrl } from '../utils/assets';

export function ToolPage() {
  const { slug } = useParams();
  const { t, language } = useI18n();
  const recordRecentTool = useAppStore((s) => s.recordRecentTool);
  const [hydrated, setHydrated] = useState(false);

  const tool = getToolBySlug(slug);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (tool) {
      recordRecentTool(tool.id);
    }
  }, [tool, recordRecentTool]);

  const LazyToolComponent = useMemo(() => {
    if (!tool) return null;
    return lazy(tool.component);
  }, [tool]);

  if (!tool || !LazyToolComponent) {
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <SeoHead
          title="Tool Not Found | PDF Toolkit"
          description="The requested PDF tool could not be found. Browse all 100% client-side offline PDF tools."
          routePath="/"
          noindex
        />
        <h1 className="text-xl font-bold">Tool not found</h1>
        <p className="text-sm text-slate-500">
          The requested PDF tool does not exist.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backHome}
        </Link>
      </div>
    );
  }

  const seo = getToolSeoContent(tool);
  const toolSlug = getToolSlug(tool);
  const categoryMeta = CATEGORY_META.find((c) => c.id === tool.category);
  const relatedTools = getRelatedTools(tool, 4);
  const canonicalUrl = buildCanonicalUrl(tool.route);
  const hindiCounterpart = getHindiCounterpartRoute(tool.route);
  const hreflangs = hindiCounterpart
    ? [
        { lang: 'en', path: tool.route },
        { lang: 'hi', path: hindiCounterpart },
        { lang: 'x-default', path: tool.route },
      ]
    : [];

  const h1Text = language === 'hi' ? tool.nameHi : seo.h1;
  const leadDesc = language === 'hi' ? tool.descriptionHi : seo.lead;

  return (
    <article className="mx-auto max-w-5xl space-y-8">
      <SeoHead
        title={seo.seoTitle}
        description={seo.metaDescription}
        routePath={tool.route}
        ogImagePath={`og/${toolSlug}.png`}
        hreflangs={hreflangs}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: `${tool.name} — PDF Toolkit`,
            description: seo.metaDescription,
            url: canonicalUrl,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
            browserRequirements: 'Requires HTML5 and WebAssembly support',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'PDF Toolkit',
                item: buildCanonicalUrl('/'),
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: categoryMeta?.label || tool.category,
                item: buildCanonicalUrl('/'),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: tool.name,
                item: canonicalUrl,
              },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: seo.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ]}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400"
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link to="/" className="font-medium hover:text-blue-600 dark:hover:text-blue-400">
              {t.backHome}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li>{categoryMeta?.label || tool.category}</li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="font-semibold text-slate-800 dark:text-slate-200">
            {tool.name}
          </li>
        </ol>

        <div className="flex flex-wrap items-center gap-2">
          {hindiCounterpart && (
            <Link
              to={hindiCounterpart}
              className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300"
            >
              हिन्दी में देखें
            </Link>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <Cpu className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            {t.engines[tool.engine]}
          </span>
          {tool.unavailableOffline ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <WifiOff className="h-3.5 w-3.5" />
              {t.notAvailableOffline}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {tool.offlineReady ? t.offlineBadge : t.firstLoadOnline}
            </span>
          )}
        </div>
      </nav>

      <header className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xs">
          <ToolIcon name={tool.icon} className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {h1Text}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {leadDesc}
          </p>
        </div>
      </header>

      <PrivacyBanner compact={false} />

      <section aria-label={`${tool.name} interactive workspace`}>
        <ErrorBoundary>
          {hydrated ? (
            <Suspense
              fallback={
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                  Loading {tool.name} workspace...
                </div>
              }
            >
              <LazyToolComponent />
            </Suspense>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Drop PDF or supported files here
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                100% client-side {tool.name} workspace initializes locally in your browser.
              </p>
            </div>
          )}
        </ErrorBoundary>
      </section>

      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            How to use {tool.name}
          </h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-2">
            {seo.howToSteps.map((step, i) => (
              <li
                key={step.title}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                  Step {i + 1}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {step.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Features
            </h2>
            <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {seo.features.map((feat) => (
                <li key={feat}>{feat}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Why use this tool
            </h2>
            <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {seo.whyUseParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {seo.faqs.map((faq) => (
              <div key={faq.question} className="p-4">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {faq.question}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Related PDF Tools
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {relatedTools.map((rel) => (
            <ToolCard key={rel.id} tool={rel} />
          ))}
        </div>
      </section>
    </article>
  );
}
