import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'add-image',
  name: 'Add Image to PDF',
  nameHi: 'PDF में इमेज जोड़ें',
  description: 'Insert PNG, JPG, WebP, or SVG images onto any PDF page.',
  descriptionHi: 'किसी भी PDF पेज पर PNG, JPG, WebP या SVG इमेज जोड़ें।',
  category: 'edit',
  icon: 'ImagePlus',
  route: '/add-image-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['insert image', 'logo', 'photo'],
  component: () => import('./AddImageTool'),
};
