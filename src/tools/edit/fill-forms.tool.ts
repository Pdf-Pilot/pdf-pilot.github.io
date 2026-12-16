import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'fill-forms',
  name: 'Fill & Edit Form Fields',
  nameHi: 'फ़ॉर्म भरें और संपादित करें',
  description: 'Inspect, fill, and optionally flatten interactive PDF AcroForm fields.',
  descriptionHi: 'इंटरैक्टिव PDF फ़ॉर्म फ़ील्ड भरें और सहेजें।',
  category: 'edit',
  icon: 'CheckSquare',
  route: '/fill-pdf-forms/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['acroform', 'fill form', 'checkbox', 'dropdown'],
  component: () => import('./FillFormsTool'),
};
