import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-png',
  name: 'PDF to PNG',
  nameHi: 'PDF से PNG',
  description: 'Convert PDF pages into lossless PNG images at custom DPI.',
  descriptionHi: 'PDF पेजों को लॉसलेस PNG इमेज में बदलें।',
  category: 'convert-from',
  icon: 'Image',
  route: '/pdf-to-png/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['png', 'lossless', 'dpi'],
  component: () => import('./PdfToPngTool'),
};
