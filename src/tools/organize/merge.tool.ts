import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'merge',
  name: 'Merge PDF',
  nameHi: 'PDF मर्ज करें',
  description: 'Combine multiple PDF documents into one ordered PDF file.',
  descriptionHi: 'कई PDF दस्तावेज़ों को एक क्रमबद्ध PDF फ़ाइल में जोड़ें।',
  category: 'organize',
  icon: 'Combine',
  route: '/merge-pdf/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['combine', 'join', 'append', 'concatenate'],
  component: () => import('./MergeTool'),
};
