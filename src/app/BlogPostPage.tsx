import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { getBlogPostBySlug } from '../content/blogPosts';
import { getToolBySlug } from '../tools/registry';
import { getIndiaLandingBySlug } from '../seo/indiaPages';
import { SeoHead } from './SeoHead';
import { buildCanonicalUrl } from '../utils/assets';

export function BlogPostPage() {
  const { slug } = useParams();
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <SeoHead
          title="Article Not Found | PDF Toolkit"
          description="The requested guide could not be found."
          routePath="/blog/"
          noindex
        />
        <h1 className="text-xl font-bold">Article not found</h1>
        <Link to="/blog/" className="text-sm text-blue-600 hover:underline">
          Back to all guides
        </Link>
      </div>
    );
  }

  const canonical = buildCanonicalUrl(post.route);

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <SeoHead
        title={post.seoTitle}
        description={post.metaDescription}
        routePath={post.route}
        ogType="article"
        ogImagePath="og/default.png"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description: post.metaDescription,
            datePublished: post.publishedAt,
            author: { '@type': 'Organization', name: post.author },
            publisher: { '@type': 'Organization', name: 'PDF Toolkit' },
            mainEntityOfPage: canonical,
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
                name: 'Blog',
                item: buildCanonicalUrl('/blog/'),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: post.title,
                item: canonical,
              },
            ],
          },
        ]}
      />

      <nav className="flex items-center gap-1.5 text-xs text-slate-500">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/blog/" className="hover:text-blue-600">
          Blog
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
          {post.title}
        </span>
      </nav>

      <header className="space-y-2">
        <div className="text-xs text-slate-500">
          {post.publishedAt} · {post.readingTime} · By {post.author}
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {post.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {post.metaDescription}
        </p>
      </header>

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        {post.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, i) => (
              <p
                key={i}
                className="text-sm leading-relaxed text-slate-700 dark:text-slate-300"
              >
                {p}
              </p>
            ))}
            {sec.bullets && (
              <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <section className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30">
        <h2 className="text-sm font-bold uppercase tracking-wide text-blue-800 dark:text-blue-300">
          Try the Tools Mentioned in This Guide
        </h2>
        <div className="flex flex-wrap gap-2">
          {post.relatedToolRoutes.map((route) => {
            const tool = getToolBySlug(route);
            const india = getIndiaLandingBySlug(route);
            const label =
              tool?.name ||
              india?.h1 ||
              (route.includes('how-local')
                ? 'How Local Browser Processing Works'
                : route);
            return (
              <Link
                key={route}
                to={route}
                className="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-2xs hover:bg-blue-600 hover:text-white dark:bg-slate-900 dark:text-blue-300"
              >
                {label} →
              </Link>
            );
          })}
        </div>
      </section>

      <Link
        to="/blog/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        All Guides
      </Link>
    </article>
  );
}
