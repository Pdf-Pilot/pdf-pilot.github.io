import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-stats',
  name: 'Word & Page Statistics',
  nameHi: 'शब्द और पेज सांख्यिकी',
  description:
    'Count words, characters, lines, sentences, and per-page averages across your PDF.',
  descriptionHi:
    'PDF में शब्दों, अक्षरों, पंक्तियों, वाक्यों और प्रति-पेज औसत की गणना करें।',
  category: 'ocr-smart',
  icon: 'Gauge',
  route: '/pdf-word-counter/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['word count', 'character count', 'statistics'],
  component: () => import('./PdfStatsTool'),
};
