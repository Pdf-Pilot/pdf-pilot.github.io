import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'extract-images',
  name: 'Extract Embedded Images',
  nameHi: 'एम्बेडेड इमेज निकालें',
  description: 'Find and extract all embedded raster images from inside a PDF.',
  descriptionHi: 'PDF के अंदर मौजूद सभी एम्बेडेड इमेज निकालकर डाउनलोड करें।',
  category: 'convert-from',
  icon: 'Image',
  route: '/extract-images-from-pdf/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['images', 'photos', 'pictures', 'assets'],
  component: () => import('./ExtractImagesTool'),
};
