import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './app/AppRoutes';
import { SeoProvider, type CollectedSeo } from './app/SeoHead';
import { getAllTools, getToolSlug } from './tools/registry';
import { INDIA_LANDING_PAGES } from './seo/indiaPages';
import { HINDI_TOOL_PAGES } from './seo/hindiPages';
import { BLOG_POSTS } from './content/blogPosts';

export {
  getAllTools,
  getToolSlug,
  INDIA_LANDING_PAGES,
  HINDI_TOOL_PAGES,
  BLOG_POSTS,
};

export function render(
  url: string,
  basename = '/'
): { html: string; seo: CollectedSeo | null } {
  let collected: CollectedSeo | null = null;
  const html = renderToString(
    <SeoProvider
      onCollect={(data) => {
        collected = data;
      }}
    >
      <StaticRouter location={url} basename={basename}>
        <AppRoutes />
      </StaticRouter>
    </SeoProvider>
  );
  return { html, seo: collected };
}
