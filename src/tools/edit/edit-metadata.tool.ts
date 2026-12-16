import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'edit-metadata',
  name: 'Edit Metadata',
  nameHi: 'मेटाडेटा संपादित करें',
  description: 'View and edit PDF Title, Author, Subject, Keywords, Creator, and Producer.',
  descriptionHi: 'PDF के Title, Author, Subject, Keywords और Producer संपादित करें।',
  category: 'edit',
  icon: 'Info',
  route: '/edit-pdf-metadata/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['metadata', 'title', 'author', 'keywords', 'properties'],
  component: () => import('./EditMetadataTool'),
};
