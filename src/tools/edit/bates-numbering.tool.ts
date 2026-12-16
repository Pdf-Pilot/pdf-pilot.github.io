import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'bates-numbering',
  name: 'Bates Numbering',
  nameHi: 'बेट्स नंबरिंग',
  description: 'Apply sequential legal Bates numbers with custom prefix, padding, and suffix.',
  descriptionHi: 'कानूनी दस्तावेज़ों के लिए प्रीफ़िक्स और शून्य-पैडिंग के साथ बेट्स नंबर लगाएं।',
  category: 'edit',
  icon: 'Hash',
  route: '/bates-numbering-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['bates', 'legal', 'exhibit', 'serial'],
  component: () => import('./BatesNumberingTool'),
};
