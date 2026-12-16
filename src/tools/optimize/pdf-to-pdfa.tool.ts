import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-pdfa',
  name: 'Convert to PDF/A or PDF/X',
  nameHi: 'PDF/A या PDF/X में बदलें',
  description:
    'Convert PDFs to archival PDF/A-1b, PDF/A-2b, or print-ready PDF/X-3 via Ghostscript.',
  descriptionHi:
    'दीर्घकालिक संग्रहण के लिए Ghostscript से PDF/A-1b, PDF/A-2b या PDF/X-3 में बदलें।',
  category: 'optimize',
  icon: 'FileBadge',
  route: '/pdf-to-pdfa/',
  engine: 'ghostscript-wasm',
  popular: true,
  offlineReady: true,
  keywords: ['pdf/a', 'pdfa', 'archival', 'pdf/x', 'transparency flatten'],
  component: () => import('./PdfToPdfaTool'),
};
