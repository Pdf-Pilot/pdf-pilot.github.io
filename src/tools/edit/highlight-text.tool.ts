import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'highlight-text',
  name: 'Highlight, Underline & Strike',
  nameHi: 'हाइलाइट, अंडरलाइन और स्ट्राइक',
  description: 'Add semi-transparent highlights, underlines, or strike-through marks.',
  descriptionHi: 'टेक्स्ट को हाइलाइट, अंडरलाइन या स्ट्राइक-थ्रू करें।',
  category: 'edit',
  icon: 'Highlighter',
  route: '/highlight-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['highlight', 'underline', 'strikethrough', 'markup'],
  component: () => import('./HighlightTextTool'),
};
