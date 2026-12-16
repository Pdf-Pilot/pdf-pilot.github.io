import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'crop-pages',
  name: 'Crop Pages',
  nameHi: 'पेज क्रॉप करें',
  description: 'Trim page margins from top, right, bottom, and left edges.',
  descriptionHi: 'पेजों के ऊपर, दाएँ, नीचे और बाएँ किनारों को क्रॉप करें।',
  category: 'organize',
  icon: 'Crop',
  route: '/crop-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['trim', 'margins', 'cut borders'],
  component: () => import('./CropPagesTool'),
};
