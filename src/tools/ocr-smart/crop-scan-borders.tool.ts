import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'crop-scan-borders',
  name: 'Crop Scan Borders',
  nameHi: 'स्कैन बॉर्डर क्रॉप करें',
  description:
    'Automatically detect dark scanner edges and excess white margins around scanned pages and crop cleanly.',
  descriptionHi:
    'स्कैन किए गए पेजों के चारों ओर के गहरे या अतिरिक्त किनारों को स्वतः क्रॉप करें।',
  category: 'ocr-smart',
  icon: 'ScanLine',
  route: '/crop-scan-borders-pdf/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['scan borders', 'auto crop', 'trim whitespace', 'dark edge'],
  component: () => import('./CropScanBordersTool'),
};
