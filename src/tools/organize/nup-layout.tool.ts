import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'nup-layout',
  name: 'N-Up (Multiple Pages per Sheet)',
  nameHi: 'N-अप लेआउट (प्रति शीट कई पेज)',
  description: 'Arrange 2, 4, 6, 9, or 16 PDF pages onto each output sheet.',
  descriptionHi: 'एक शीट पर 2, 4, 6, 9 या 16 PDF पेज व्यवस्थित करें।',
  category: 'organize',
  icon: 'LayoutGrid',
  route: '/nup-pdf-pages-per-sheet/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['2up', '4up', 'grid', 'handout', 'impose'],
  component: () => import('./NupLayoutTool'),
};
