import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-text',
  name: 'PDF to Text',
  nameHi: 'PDF से टेक्स्ट',
  description: 'Extract readable plain text from all PDF pages.',
  descriptionHi: 'सभी PDF पेजों से सादा टेक्स्ट (.txt) निकालें।',
  category: 'convert-from',
  icon: 'FileText',
  route: '/pdf-to-text/',
  engine: 'pdfjs',
  popular: true,
  offlineReady: true,
  keywords: ['txt', 'extract text', 'copy text'],
  component: () => import('./PdfToTextTool'),
};
