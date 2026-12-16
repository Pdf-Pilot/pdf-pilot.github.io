import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { PrivacyBanner } from '../components/PrivacyBanner';
import { SeoHead } from './SeoHead';
import { HINDI_TOOL_PAGES, getHindiToolBySlug } from '../seo/hindiPages';
import { getToolById } from '../tools/registry';
import { buildCanonicalUrl } from '../utils/assets';

const LazyCompress = lazy(() => import('../tools/optimize/CompressPdfTool'));

export function HindiToolPage() {
  const { slug } = useParams();
  const spec = getHindiToolBySlug(slug);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const tool = spec ? getToolById(spec.toolId) : undefined;
  const LazyTool = useMemo(() => {
    if (!tool || spec?.presetTargetKb) return null;
    return lazy(tool.component);
  }, [tool, spec?.presetTargetKb]);

  if (!spec) {
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <SeoHead
          title="टूल नहीं मिला | PDF Toolkit"
          description="अनुरोधित हिंदी PDF टूल उपलब्ध नहीं है।"
          routePath="/hi/"
          noindex
        />
        <h1 className="text-xl font-bold">टूल नहीं मिला</h1>
        <Link to="/hi/" className="text-blue-600 hover:underline">
          सभी हिंदी टूल्स देखें
        </Link>
      </div>
    );
  }

  const canonicalUrl = buildCanonicalUrl(spec.route);

  return (
    <article lang="hi" className="mx-auto max-w-5xl space-y-8">
      <SeoHead
        title={spec.seoTitle}
        description={spec.metaDescription}
        routePath={spec.route}
        ogImagePath={`og/${spec.slug}.png`}
        hreflangs={[
          { lang: 'en', path: spec.enRoute },
          { lang: 'hi', path: spec.route },
          { lang: 'x-default', path: spec.enRoute },
        ]}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: `${spec.h1} — PDF Toolkit`,
            description: spec.metaDescription,
            url: canonicalUrl,
            inLanguage: 'hi',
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
                name: 'PDF टूलकिट (हिन्दी)',
                item: buildCanonicalUrl('/hi/'),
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
            <Link to="/hi/" className="font-medium hover:text-blue-600">
              सभी हिंदी टूल्स
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li className="font-semibold text-slate-800 dark:text-slate-200">
            {spec.h1}
          </li>
        </ol>
        <Link
          to={spec.enRoute}
          className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          View in English
        </Link>
      </nav>

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          100% लोकल प्रोसेसिंग · कोई अपलोड नहीं
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {spec.h1}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {spec.lead}
        </p>
      </header>

      <PrivacyBanner />

      <section aria-label={`${spec.h1} कार्यक्षेत्र`}>
        <ErrorBoundary>
          {hydrated ? (
            <Suspense
              fallback={
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                  टूल लोड हो रहा है...
                </div>
              }
            >
              {spec.presetTargetKb ? (
                <LazyCompress
                  defaultPreset="target"
                  defaultTargetKb={spec.presetTargetKb}
                />
              ) : (
                LazyTool && <LazyTool />
              )}
            </Suspense>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-base font-semibold">
                अपनी PDF या फ़ाइल यहाँ छोड़ें
              </p>
              <p className="mt-1 text-sm text-slate-500">
                100% ब्राउज़र में सुरक्षित प्रोसेसिंग।
              </p>
            </div>
          )}
        </ErrorBoundary>
      </section>

      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-lg font-bold">उपयोग कैसे करें</h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-2">
            {spec.howToSteps.map((step, i) => (
              <li
                key={step.title}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="text-xs font-bold text-blue-600">
                  चरण {i + 1}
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
            <h2 className="text-lg font-bold">मुख्य विशेषताएँ</h2>
            <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
              {spec.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-bold">यह टूल क्यों चुनें</h2>
            <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {spec.whyUseParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold">अक्सर पूछे जाने वाले प्रश्न (FAQ)</h2>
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

      <section className="space-y-3">
        <h2 className="text-lg font-bold">अन्य लोकप्रिय हिंदी PDF टूल्स</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HINDI_TOOL_PAGES.filter((p) => p.slug !== spec.slug)
            .slice(0, 4)
            .map((rel) => (
              <Link
                key={rel.slug}
                to={rel.route}
                className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="text-sm font-semibold">{rel.h1}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                  {rel.lead}
                </p>
              </Link>
            ))}
        </div>
      </section>
    </article>
  );
}
