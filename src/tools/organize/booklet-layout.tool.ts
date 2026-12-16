import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'booklet-layout',
  name: 'Booklet Layout',
  nameHi: 'बुकलेट लेआउट',
  description:
    'Impose pages in saddle-stitch booklet order for double-sided folding.',
  descriptionHi:
    'दो-तरफा प्रिंटिंग और फोल्डिंग के लिए PDF को सैडल-स्टिच बुकलेट क्रम में सेट करें।',
  category: 'organize',
  icon: 'BookOpen',
  route: '/pdf-booklet-maker/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['saddle stitch', 'imposition', 'zine', 'fold'],
  component: () => import('./BookletLayoutTool'),
};
