import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'duplicate-pages',
  name: 'Duplicate Pages',
  nameHi: 'पेज डुप्लीकेट करें',
  description: 'Duplicate selected PDF pages one or more times.',
  descriptionHi: 'चयनित PDF पेजों की एक या अधिक प्रतियाँ बनाएं।',
  category: 'organize',
  icon: 'Copy',
  route: '/duplicate-pdf-pages/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['clone', 'copy pages', 'repeat'],
  component: () => import('./DuplicatePagesTool'),
};
