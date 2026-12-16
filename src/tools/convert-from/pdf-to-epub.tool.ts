import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-epub',
  name: 'PDF to EPUB',
  nameHi: 'PDF से EPUB',
  description: 'Convert text-based PDFs into a standards-compliant EPUB e-book.',
  descriptionHi: 'टेक्स्ट-आधारित PDF को ई-रीडर के लिए EPUB ई-बुक में बदलें।',
  category: 'convert-from',
  icon: 'BookOpen',
  route: '/pdf-to-epub/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['ebook', 'epub', 'kindle', 'reader'],
  component: () => import('./PdfToEpubTool'),
};
