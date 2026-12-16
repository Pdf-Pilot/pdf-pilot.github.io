import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'remove-images',
  name: 'Remove Images from PDF',
  nameHi: 'PDF से इमेज हटाएं',
  description:
    'Strip embedded raster Image XObjects from PDF pages while keeping vector text and layouts.',
  descriptionHi:
    'वेक्टर टेक्स्ट को सुरक्षित रखते हुए PDF पेजों से एम्बेडेड इमेज हटाएं।',
  category: 'optimize',
  icon: 'ImageMinus',
  route: '/remove-images-from-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['strip images', 'text only pdf', 'remove photos'],
  component: () => import('./RemoveImagesTool'),
};
