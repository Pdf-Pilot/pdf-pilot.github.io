import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'sanitize-pdf',
  name: 'Sanitize PDF & Remove Hidden Data',
  nameHi: 'PDF सैनिटाइज़ करें (मेटाडेटा/JS हटाएं)',
  description:
    'Strip document metadata, XMP streams, JavaScript actions, embedded attachments, and hidden layers.',
  descriptionHi:
    'PDF से मेटाडेटा, JavaScript, एम्बेडेड फ़ाइलें और छिपा हुआ डेटा हटाएं।',
  category: 'security',
  icon: 'ShieldOff',
  route: '/sanitize-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['sanitize', 'scrub', 'strip metadata', 'javascript', 'attachments'],
  component: () => import('./SanitizePdfTool'),
};
