import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'find-replace-text',
  name: 'Find & Replace Text (Best-Effort)',
  nameHi: 'टेक्स्ट खोजें और बदलें (सीमित)',
  description:
    'Search text strings and overlay replacements visually (best-effort; PDFs do not reflow text).',
  descriptionHi:
    'PDF में टेक्स्ट खोजें और बदलें (सर्वोत्तम-प्रयास; PDF टेक्स्ट स्वतः रीफ़्लो नहीं होता)।',
  category: 'edit',
  icon: 'Replace',
  route: '/find-and-replace-pdf-text/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['search replace', 'find text', 'patch text'],
  component: () => import('./FindReplaceTextTool'),
};
