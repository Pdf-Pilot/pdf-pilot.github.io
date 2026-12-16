import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'images-to-pdf',
  name: 'Images to PDF',
  nameHi: 'इमेज से PDF',
  description:
    'Combine JPG, PNG, WebP, BMP, GIF (first frame), and SVG images into one PDF.',
  descriptionHi:
    'JPG, PNG, WebP, BMP, GIF और SVG इमेजों को एक PDF में बदलें।',
  category: 'convert-to',
  icon: 'ImagePlus',
  route: '/images-to-pdf/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['jpg to pdf', 'png to pdf', 'webp', 'svg', 'bmp', 'gif', 'photos'],
  component: () => import('./ImagesToPdfTool'),
};
