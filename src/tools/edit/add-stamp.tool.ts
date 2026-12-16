import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'add-stamp',
  name: 'Add Stamp',
  nameHi: 'स्टाम्प जोड़ें',
  description: 'Place Approved, Draft, Confidential, Final, or custom stamps on PDFs.',
  descriptionHi: 'Approved, Draft, Confidential या कस्टम स्टाम्प PDF पर लगाएं।',
  category: 'edit',
  icon: 'Stamp',
  route: '/stamp-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['approved', 'draft', 'confidential', 'seal'],
  component: () => import('./AddStampTool'),
};
