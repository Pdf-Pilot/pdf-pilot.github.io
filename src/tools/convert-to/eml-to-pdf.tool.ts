import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'eml-to-pdf',
  name: 'Email (.eml) to PDF',
  nameHi: 'ईमेल (.eml) से PDF',
  description:
    'Convert local .eml email messages (headers & body, URL-free) into a clean PDF.',
  descriptionHi:
    'स्थानीय .eml ईमेल फ़ाइलों को हेडर और मुख्य सामग्री के साथ PDF में बदलें।',
  category: 'convert-to',
  icon: 'Mail',
  route: '/eml-email-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['email', 'eml', 'message', 'mail to pdf'],
  component: () => import('./EmlToPdfTool'),
};
