import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'extract-pages',
  name: 'Extract Pages',
  nameHi: 'पेज निकालें',
  description: 'Select and extract specific pages into a standalone PDF.',
  descriptionHi: 'चयनित पेजों को एक नई PDF फ़ाइल में निकालें।',
  category: 'organize',
  icon: 'FileOutput',
  route: '/extract-pdf-pages/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['extract', 'subset', 'keep pages'],
  component: () => import('./ExtractPagesTool'),
};
