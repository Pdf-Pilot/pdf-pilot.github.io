import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'html-to-pdf',
  name: 'HTML to PDF (URL-free)',
  nameHi: 'HTML से PDF (ऑफ़लाइन)',
  description:
    'Convert self-contained local HTML snippets or files to PDF without external network requests.',
  descriptionHi:
    'स्थानीय HTML फ़ाइलों या कोड को बिना किसी बाहरी नेटवर्क अनुरोध के PDF में बदलें।',
  category: 'convert-to',
  icon: 'FileCode',
  route: '/html-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['html', 'offline html', 'sanitize'],
  component: () => import('./HtmlToPdfTool'),
};
