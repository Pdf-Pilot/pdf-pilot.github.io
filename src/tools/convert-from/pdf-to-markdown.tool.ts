import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-markdown',
  name: 'PDF to Markdown',
  nameHi: 'PDF से Markdown',
  description: 'Convert PDF content into clean Markdown (.md) with headings.',
  descriptionHi: 'PDF सामग्री को शीर्षकों के साथ Markdown (.md) में बदलें।',
  category: 'convert-from',
  icon: 'Code',
  route: '/pdf-to-markdown/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['md', 'markdown', 'notes'],
  component: () => import('./PdfToMarkdownTool'),
};
