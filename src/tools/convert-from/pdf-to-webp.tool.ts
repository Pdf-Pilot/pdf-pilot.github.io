import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-webp',
  name: 'PDF to WebP',
  nameHi: 'PDF से WebP',
  description: 'Convert PDF pages into compact WebP images at custom DPI.',
  descriptionHi: 'PDF पेजों को कॉम्पैक्ट WebP इमेज में बदलें।',
  category: 'convert-from',
  icon: 'FileImage',
  route: '/pdf-to-webp/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['webp', 'image', 'dpi'],
  component: () => import('./PdfToWebpTool'),
};
