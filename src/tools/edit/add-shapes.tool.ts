import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'add-shapes',
  name: 'Add Shapes & Arrows',
  nameHi: 'आकृतियाँ और तीर जोड़ें',
  description: 'Draw vector rectangles, circles, lines, and arrows onto PDF pages.',
  descriptionHi: 'PDF पेजों पर आयत, वृत्त, रेखाएँ और तीर बनाएं।',
  category: 'edit',
  icon: 'Shapes',
  route: '/add-shapes-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['rectangle', 'circle', 'arrow', 'line', 'callout'],
  component: () => import('./AddShapesTool'),
};
