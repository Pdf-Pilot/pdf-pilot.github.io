import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight } from 'lucide-react';
import { BLOG_POSTS, TWENTY_ARTICLE_PLAN } from '../content/blogPosts';
import { SeoHead } from './SeoHead';
import { buildCanonicalUrl } from '../utils/assets';

export function BlogIndexPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <SeoHead
        title="PDF Guides & Tutorials – Privacy, Compression & Exams | PDF Toolkit"
        description="Practical step-by-step guides on compressing PDFs for Indian exam portals, merging on Android, true redaction, and browser privacy. 100% private, runs in your browser."
        routePath="/blog/"
        ogImagePath="og/default.png"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'PDF Toolkit Guides',
          url: buildCanonicalUrl('/blog/'),
        }}
      />

      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
          <BookOpen className="h-3.5 w-3.5" />
          Guides &amp; How-Tos
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          PDF Guides, Privacy Explainers &amp; Portal Checklists
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Real tutorials explaining how to solve everyday PDF tasks safely in your browser—written with zero fluff.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {BLOG_POSTS.map((post) => (
          <Link
            key={post.slug}
            to={post.route}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="space-y-2">
              <div className="text-xs text-slate-500">
                {post.publishedAt} · {post.readingTime}
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {post.title}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {post.metaDescription}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
              Read guide <ChevronRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </div>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold">
          20-Article Editorial Roadmap (Prioritized by User Demand)
        </h2>
        <div className="overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2 pr-3">#</th>
                <th className="py-2 pr-3">Article Title</th>
                <th className="py-2 pr-3">Target Keyword</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {TWENTY_ARTICLE_PLAN.map((row) => (
                <tr key={row.priority}>
                  <td className="py-2 pr-3 font-semibold">{row.priority}</td>
                  <td className="py-2 pr-3">{row.title}</td>
                  <td className="py-2 pr-3 font-mono text-slate-500">
                    {row.keyword}
                  </td>
                  <td className="py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        row.status === 'Published'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
