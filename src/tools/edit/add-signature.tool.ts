import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'add-signature',
  name: 'Sign PDF (Draw, Type, Upload)',
  nameHi: 'PDF पर हस्ताक्षर करें',
  description: 'Draw, type, or upload your signature and place it onto PDF pages.',
  descriptionHi: 'हस्ताक्षर बनाएं, टाइप करें या अपलोड करें और PDF पर लगाएं।',
  category: 'edit',
  icon: 'Signature',
  route: '/sign-pdf/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['esign', 'signature', 'sign pdf'],
  component: () => import('./AddSignatureTool'),
};
