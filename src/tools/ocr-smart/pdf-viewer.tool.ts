import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-viewer',
  name: 'PDF Viewer with Search',
  nameHi: 'खोज के साथ PDF व्यूअर',
  description:
    'Read PDFs privately offline with instant full-text search, zoom controls, and page navigation.',
  descriptionHi:
    'ऑफ़लाइन PDF पढ़ें, टेक्स्ट खोजें, ज़ूम करें और पेजों पर जाएँ।',
  category: 'ocr-smart',
  icon: 'Eye',
  route: '/pdf-viewer/',
  engine: 'pdfjs',
  popular: true,
  offlineReady: true,
  keywords: ['reader', 'viewer', 'search pdf', 'zoom'],
  component: () => import('./PdfViewerTool'),
};
