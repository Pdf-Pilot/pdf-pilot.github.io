import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'unlock-pdf',
  name: 'Unlock PDF',
  nameHi: 'PDF अनलॉक करें',
  description: 'Remove password protection and restrictions from a PDF you have access to.',
  descriptionHi: 'सही पासवर्ड दर्ज करके PDF का पासवर्ड और प्रतिबंध हटाएं।',
  category: 'security',
  icon: 'LockOpen',
  route: '/unlock-pdf/',
  engine: 'qpdf-wasm',
  popular: true,
  offlineReady: true,
  keywords: ['decrypt', 'remove password', 'unlock'],
  component: () => import('./UnlockPdfTool'),
};
