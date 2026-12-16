import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight } from 'lucide-react';
import { BLOG_POSTS } from '../content/blogPosts';
import { SeoHead } from './SeoHead';
import { buildCanonicalUrl } from '../utils/assets';

export function BlogIndexPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <SeoHead
        title="PDF Guides & Tutorials – Privacy, Compression & Exams | PDF Pilot"
        description="Practical step-by-step guides on compressing PDFs for Indian exam portals, merging on Android, true redaction, and browser privacy. 100% private, runs in your browser."
        routePath="/blog/"
        ogImagePath="og/default.png"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'PDF Pilot Guides',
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
    </div>
  );
}
