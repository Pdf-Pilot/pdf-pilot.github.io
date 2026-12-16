import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'rotate-pages',
  name: 'Rotate Pages',
  nameHi: 'पेज घुमाएं',
  description: 'Rotate individual pages or the entire PDF by 90°, 180°, or 270°.',
  descriptionHi: 'चयनित या सभी PDF पेजों को 90°, 180° या 270° घुमाएं।',
  category: 'organize',
  icon: 'RotateCw',
  route: '/rotate-pdf/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['orientation', 'landscape', 'portrait', 'turn'],
  component: () => import('./RotatePagesTool'),
};
