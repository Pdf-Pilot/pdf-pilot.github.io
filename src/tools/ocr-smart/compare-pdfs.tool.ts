import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'compare-pdfs',
  name: 'Compare Two PDFs',
  nameHi: 'दो PDF की तुलना करें',
  description:
    'Compare two PDF documents visually (pixel diff highlight) and by extracted text line differences.',
  descriptionHi:
    'दो PDF फ़ाइलों की दृश्य (पिक्सेल अंतर) और टेक्स्ट तुलना करें।',
  category: 'ocr-smart',
  icon: 'FileDiff',
  route: '/compare-pdfs/',
  engine: 'pdfjs',
  popular: true,
  offlineReady: true,
  keywords: ['diff', 'compare', 'visual diff', 'text diff'],
  component: () => import('./ComparePdfsTool'),
};
