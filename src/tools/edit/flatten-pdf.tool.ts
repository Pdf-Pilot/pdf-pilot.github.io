import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'flatten-pdf',
  name: 'Flatten Forms & Annotations',
  nameHi: 'फ़ॉर्म और एनोटेशन फ़्लैटन करें',
  description:
    'Flatten interactive form fields and optionally bake annotations into static page content.',
  descriptionHi:
    'इंटरैक्टिव फ़ॉर्म फ़ील्ड और एनोटेशन को स्थिर (नॉन-एडिटेबल) बनाएं।',
  category: 'edit',
  icon: 'Layers',
  route: '/flatten-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['flatten', 'bake', 'lock forms', 'annotations'],
  component: () => import('./FlattenPdfTool'),
};
