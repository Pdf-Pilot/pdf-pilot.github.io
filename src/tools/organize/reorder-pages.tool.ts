import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'reorder-pages',
  name: 'Reorder Pages',
  nameHi: 'पेज क्रम बदलें',
  description: 'Drag and drop page thumbnails to rearrange PDF page order.',
  descriptionHi: 'ड्रैग एंड ड्रॉप करके PDF पेजों का क्रम बदलें।',
  category: 'organize',
  icon: 'ArrowUpDown',
  route: '/reorder-pdf-pages/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['rearrange', 'drag', 'drop', 'sort', 'order'],
  component: () => import('./ReorderPagesTool'),
};
