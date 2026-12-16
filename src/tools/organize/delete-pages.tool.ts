import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'delete-pages',
  name: 'Delete Pages',
  nameHi: 'पेज हटाएं',
  description: 'Remove unwanted pages from a PDF document.',
  descriptionHi: 'PDF दस्तावेज़ से अवांछित पेज हटाएं।',
  category: 'organize',
  icon: 'FileMinus',
  route: '/delete-pdf-pages/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['remove pages', 'trim', 'cut'],
  component: () => import('./DeletePagesTool'),
};
