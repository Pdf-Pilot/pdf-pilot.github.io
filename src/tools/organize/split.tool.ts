import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'split',
  name: 'Split PDF',
  nameHi: 'PDF विभाजित करें',
  description:
    'Split a PDF by custom page ranges, every N pages, bookmarks/chapters, or target file size.',
  descriptionHi:
    'PDF को पेज रेंज, हर N पेज, बुकमार्क या फ़ाइल आकार के अनुसार विभाजित करें।',
  category: 'organize',
  icon: 'Split',
  route: '/split-pdf/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['separate', 'divide', 'burst', 'bookmarks', 'chapters', 'size'],
  component: () => import('./SplitTool'),
};
