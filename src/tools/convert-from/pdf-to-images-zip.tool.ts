import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-images-zip',
  name: 'PDF to ZIP of Images',
  nameHi: 'PDF से इमेज ZIP',
  description: 'Export all PDF pages as JPG, PNG, or WebP inside a single ZIP archive.',
  descriptionHi: 'सभी PDF पेजों को JPG, PNG या WebP के रूप में एक ZIP फ़ाइल में डाउनलोड करें।',
  category: 'convert-from',
  icon: 'FileArchive',
  route: '/pdf-to-images-zip/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['zip images', 'bulk export', 'pages to zip'],
  component: () => import('./PdfToImagesZipTool'),
};
