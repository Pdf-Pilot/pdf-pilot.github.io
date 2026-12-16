import { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { PrivacyBanner } from '../components/PrivacyBanner';
import { ToolCard } from '../components/ToolCard';
import { SeoHead } from './SeoHead';
import { getIndiaLandingBySlug } from '../seo/indiaPages';
import { getToolBySlug } from '../tools/registry';
import { buildCanonicalUrl } from '../utils/assets';

const LazyCompress = lazy(() => import('../tools/optimize/CompressPdfTool'));
const LazyUnlock = lazy(() => import('../tools/security/UnlockPdfTool'));
const LazyResize = lazy(() => import('../tools/organize/ResizePagesTool'));

export function IndiaLandingPage({ forcedSlug }: { forcedSlug?: string } = {}) {
  const params = useParams();
  const slug = forcedSlug || params.slug;
  const spec = getIndiaLandingBySlug(slug);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!spec) return null;

  const canonicalUrl = buildCanonicalUrl(spec.route);
  const relatedTools = spec.relatedRoutes
    .map((r) => getToolBySlug(r))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const hreflangs = spec.hindiRoute
    ? [
        { lang: 'en', path: spec.route },
        { lang: 'hi', path: spec.hindiRoute },
        { lang: 'x-default', path: spec.route },
      ]
    : [];

  return (
    <article className="mx-auto max-w-5xl space-y-8">
      <SeoHead
        title={spec.seoTitle}
        description={spec.metaDescription}
        routePath={spec.route}
        ogImagePath={`og/${spec.slug}.png`}
        hreflangs={hreflangs}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: `${spec.h1} — PDF Toolkit`,
            description: spec.metaDescription,
            url: canonicalUrl,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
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
                name: spec.h1,
                item: canonicalUrl,
              },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: spec.faqs.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          },
        ]}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"
      >
        <ol className="flex items-center gap-1.5">
          <li>
            <Link to="/" className="font-medium hover:text-blue-600">
              All Tools
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="font-semibold text-slate-800 dark:text-slate-200">
            {spec.h1}
          </li>
        </ol>
        {spec.hindiRoute && (
          <Link
            to={spec.hindiRoute}
            className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300"
          >
            हिन्दी में देखें
          </Link>
        )}
      </nav>

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          100% Client-Side · Offline Ready
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {spec.h1}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {spec.lead}
        </p>
      </header>

      <PrivacyBanner />

      <section aria-label="Interactive PDF workspace">
        <ErrorBoundary>
          {hydrated ? (
            <Suspense
              fallback={
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                  Loading interactive workspace...
                </div>
              }
            >
              {spec.toolKind === 'compress' ? (
                <LazyCompress
                  defaultPreset="target"
                  defaultTargetKb={spec.targetKb || 100}
                />
              ) : spec.toolKind === 'unlock' ? (
                <LazyUnlock />
              ) : (
                <LazyResize />
              )}
            </Suspense>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-base font-semibold">
                Drop your PDF file here
              </p>
              <p className="mt-1 text-sm text-slate-500">
                100% local browser processing—no server uploads.
              </p>
            </div>
          )}
        </ErrorBoundary>
      </section>

      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-lg font-bold">How to use this tool</h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-2">
            {spec.howToSteps.map((step, i) => (
              <li
                key={step.title}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="text-xs font-bold uppercase text-blue-600">
                  Step {i + 1}
                </div>
                <div className="mt-0.5 text-sm font-semibold">{step.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold">Features</h2>
            <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
              {spec.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-bold">Why use this tool</h2>
            <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {spec.whyUseParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold">Frequently Asked Questions</h2>
          <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {spec.faqs.map((faq) => (
              <div key={faq.question} className="p-4">
                <h3 className="text-sm font-semibold">{faq.question}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {relatedTools.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Related Tools</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.id} tool={rel} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
