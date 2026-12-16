import { Link } from 'react-router-dom';
import { HINDI_TOOL_PAGES } from '../seo/hindiPages';
import { PrivacyBanner } from '../components/PrivacyBanner';
import { SeoHead } from './SeoHead';
import { buildCanonicalUrl } from '../utils/assets';

export function HindiHomePage() {
  return (
    <div lang="hi" className="space-y-8">
      <SeoHead
        title="PDF टूलकिट (हिन्दी) — 100% मुफ़्त और ऑफ़लाइन PDF टूल्स"
        description="बिना फ़ाइल अपलोड किए PDF मर्ज, कम्प्रेस (100KB/200KB), स्प्लिट, अनलॉक और OCR करें। 100% निजी, सीधे आपके ब्राउज़र में चलता है।"
        routePath="/hi/"
        ogImagePath="og/home.png"
        hreflangs={[
          { lang: 'en', path: '/' },
          { lang: 'hi', path: '/hi/' },
          { lang: 'x-default', path: '/' },
        ]}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'PDF टूलकिट (हिन्दी)',
          inLanguage: 'hi',
          url: buildCanonicalUrl('/hi/'),
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
          100% मुफ़्त और निजी PDF टूल्स — बिना सर्वर अपलोड
        </h1>
        <Link
          to="/"
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
        >
          Switch to English (104 Tools)
        </Link>
      </div>

      <PrivacyBanner />

      <section className="space-y-4">
        <h2 className="text-lg font-bold">
          लोकप्रिय हिंदी PDF टूल्स ({HINDI_TOOL_PAGES.length})
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HINDI_TOOL_PAGES.map((item) => (
            <Link
              key={item.slug}
              to={item.route}
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                {item.h1}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                {item.lead}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
