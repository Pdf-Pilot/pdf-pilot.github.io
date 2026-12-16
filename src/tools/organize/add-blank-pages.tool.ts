import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'add-blank-pages',
  name: 'Add Blank Pages',
  nameHi: 'खाली पेज जोड़ें',
  description: 'Insert one or more blank pages at the start, end, or after any page.',
  descriptionHi: 'PDF के शुरू, अंत या किसी पेज के बाद खाली पेज जोड़ें।',
  category: 'organize',
  icon: 'FilePlus',
  route: '/add-blank-pages-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['insert blank', 'empty page'],
  component: () => import('./AddBlankPagesTool'),
};
