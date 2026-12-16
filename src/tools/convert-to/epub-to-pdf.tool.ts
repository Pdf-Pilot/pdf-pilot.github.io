import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'epub-to-pdf',
  name: 'EPUB to PDF',
  nameHi: 'EPUB से PDF',
  description: 'Convert text-based EPUB e-books into a readable, paginated PDF.',
  descriptionHi: 'टेक्स्ट-आधारित EPUB ई-बुक को PDF में बदलें।',
  category: 'convert-to',
  icon: 'BookOpen',
  route: '/epub-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['ebook', 'epub', 'book to pdf'],
  component: () => import('./EpubToPdfTool'),
};
