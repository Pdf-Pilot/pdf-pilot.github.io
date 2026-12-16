import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'split-halves',
  name: 'Split Page in Halves',
  nameHi: 'पेज को दो भागों में काटें',
  description:
    'Split every two-up or wide PDF page vertically or horizontally into two separate pages.',
  descriptionHi:
    'प्रत्येक चौड़े या दो-पेज स्कैन को लंबवत या क्षैतिज रूप से दो अलग पेजों में काटें।',
  category: 'organize',
  icon: 'Columns2',
  route: '/split-pdf-pages-in-half/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['bisect', 'cut', 'two-page spread', 'halves'],
  component: () => import('./SplitHalvesTool'),
};
