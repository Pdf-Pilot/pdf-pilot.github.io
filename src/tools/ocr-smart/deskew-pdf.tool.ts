import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'deskew-pdf',
  name: 'Auto-Rotate & Deskew Scans',
  nameHi: 'स्कैन पेज सीधे करें (Deskew)',
  description:
    'Automatically detect skew angle on crooked scanned pages and straighten them.',
  descriptionHi:
    'तिरछे स्कैन किए गए पेजों के झुकाव का स्वतः पता लगाकर उन्हें सीधा करें।',
  category: 'ocr-smart',
  icon: 'Compass',
  route: '/deskew-scanned-pdf/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['deskew', 'straighten', 'auto rotate', 'crooked scan'],
  component: () => import('./DeskewPdfTool'),
};
