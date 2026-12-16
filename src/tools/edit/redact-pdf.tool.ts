import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'redact-pdf',
  name: 'True Redaction (Remove Text)',
  nameHi: 'सच्चा रिडैक्शन (टेक्स्ट हटाएं)',
  description:
    'Permanently black out sensitive regions and strip underlying text so it cannot be copied or extracted.',
  descriptionHi:
    'संवेदनशील हिस्से को स्थायी रूप से काला करें और नीचे का टेक्स्ट पूरी तरह हटाएं।',
  category: 'edit',
  icon: 'ShieldAlert',
  route: '/redact-pdf/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['redact', 'censor', 'remove text', 'privacy'],
  component: () => import('./RedactPdfTool'),
};
