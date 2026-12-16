import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'visible-signature',
  name: 'Add Visible Signature Box',
  nameHi: 'दृश्य हस्ताक्षर बॉक्स जोड़ें',
  description:
    'Place a visible signature box with signer name, date, reason, and drawn/uploaded signature.',
  descriptionHi:
    'हस्ताक्षरकर्ता का नाम, दिनांक, कारण और हस्ताक्षर इमेज के साथ एक दृश्य हस्ताक्षर बॉक्स जोड़ें।',
  category: 'security',
  icon: 'Award',
  route: '/add-visible-signature-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['visible signature', 'sign block', 'signer stamp'],
  component: () => import('./VisibleSignatureTool'),
};
