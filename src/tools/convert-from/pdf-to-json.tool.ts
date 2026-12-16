import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-json',
  name: 'PDF to JSON',
  nameHi: 'PDF से JSON',
  description: 'Export PDF metadata, page dimensions, and structured text lines as JSON.',
  descriptionHi: 'PDF मेटाडेटा, पेज आकार और टेक्स्ट को JSON के रूप में निर्यात करें।',
  category: 'convert-from',
  icon: 'FileCode',
  route: '/pdf-to-json/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['json', 'structured data', 'parse'],
  component: () => import('./PdfToJsonTool'),
};
