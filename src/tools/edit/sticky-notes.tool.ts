import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'sticky-notes',
  name: 'Sticky Notes',
  nameHi: 'स्टिकी नोट्स जोड़ें',
  description: 'Attach PDF sticky note comment annotations to any page location.',
  descriptionHi: 'किसी भी पेज पर PDF स्टिकी नोट टिप्पणी जोड़ें।',
  category: 'edit',
  icon: 'StickyNote',
  route: '/add-sticky-notes-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['comment', 'note', 'annotation'],
  component: () => import('./StickyNotesTool'),
};
