import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'reverse-pages',
  name: 'Reverse Page Order',
  nameHi: 'पेज क्रम उलटें',
  description: 'Flip the entire PDF so the last page becomes first.',
  descriptionHi: 'पूरे PDF का क्रम उलट दें ताकि अंतिम पेज पहला बन जाए।',
  category: 'organize',
  icon: 'ArrowDownUp',
  route: '/reverse-pdf-pages/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['invert', 'backwards', 'flip order'],
  component: () => import('./ReversePagesTool'),
};
