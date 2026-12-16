import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './Layout';
import { HomePage } from './HomePage';
import { ToolPage } from './ToolPage';
import { LicensesPage } from './LicensesPage';
import { HindiHomePage } from './HindiHomePage';
import { HindiToolPage } from './HindiToolPage';
import { IndiaLandingPage } from './IndiaLandingPage';
import { BlogIndexPage } from './BlogIndexPage';
import { BlogPostPage } from './BlogPostPage';
import {
  AboutPage,
  ComparisonPage,
  ContactPage,
  HowLocalProcessingPage,
  PrivacyPolicyPage,
  TermsPage,
} from './TrustPages';
import { getIndiaLandingBySlug } from '../seo/indiaPages';
import { getToolById } from '../tools/registry';

function LegacyToolRedirect() {
  const { toolId } = useParams();
  const tool = getToolById(toolId);
  return <Navigate to={tool ? tool.route : '/'} replace />;
}

function SlugDispatcher() {
  const { slug } = useParams();
  if (getIndiaLandingBySlug(slug)) {
    return <IndiaLandingPage forcedSlug={slug} />;
  }
  return <ToolPage />;
}

export function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/hi/" element={<HindiHomePage />} />
        <Route path="/hi" element={<Navigate to="/hi/" replace />} />
        <Route path="/hi/:slug/" element={<HindiToolPage />} />
        <Route path="/hi/:slug" element={<HindiToolPage />} />

        <Route path="/blog/" element={<BlogIndexPage />} />
        <Route path="/blog" element={<Navigate to="/blog/" replace />} />
        <Route path="/blog/:slug/" element={<BlogPostPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />

        <Route path="/about/" element={<AboutPage />} />
        <Route path="/about" element={<Navigate to="/about/" replace />} />
        <Route
          path="/how-local-processing-works/"
          element={<HowLocalProcessingPage />}
        />
        <Route
          path="/how-local-processing-works"
          element={<Navigate to="/how-local-processing-works/" replace />}
        />
        <Route
          path="/client-side-vs-server-pdf-tools/"
          element={<ComparisonPage />}
        />
        <Route
          path="/client-side-vs-server-pdf-tools"
          element={<Navigate to="/client-side-vs-server-pdf-tools/" replace />}
        />
        <Route path="/privacy-policy/" element={<PrivacyPolicyPage />} />
        <Route
          path="/privacy-policy"
          element={<Navigate to="/privacy-policy/" replace />}
        />
        <Route path="/terms/" element={<TermsPage />} />
        <Route path="/terms" element={<Navigate to="/terms/" replace />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/contact" element={<Navigate to="/contact/" replace />} />
        <Route path="/licenses/" element={<LicensesPage />} />
        <Route path="/licenses" element={<Navigate to="/licenses/" replace />} />

        <Route path="/tool/:toolId/*" element={<LegacyToolRedirect />} />
        <Route path="/:slug/" element={<SlugDispatcher />} />
        <Route path="/:slug" element={<SlugDispatcher />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
