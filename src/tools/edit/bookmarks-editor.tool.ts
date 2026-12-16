import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'bookmarks-editor',
  name: 'Bookmarks / Outline Editor',
  nameHi: 'बुकमार्क / आउटलाइन संपादक',
  description: 'View, add, rename, reorder, and delete PDF table-of-contents bookmarks.',
  descriptionHi: 'PDF बुकमार्क और आउटलाइन देखें, जोड़ें, संपादित करें या हटाएं।',
  category: 'edit',
  icon: 'Bookmark',
  route: '/edit-pdf-bookmarks/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['outline', 'toc', 'bookmarks', 'chapters'],
  component: () => import('./BookmarksEditorTool'),
};
