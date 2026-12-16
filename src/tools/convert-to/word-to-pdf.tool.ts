import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'word-to-pdf',
  name: 'Word to PDF',
  nameHi: 'Word से PDF',
  description: 'Not available offline — Word (.docx) layout requires a native office engine.',
  descriptionHi: 'ऑफ़लाइन उपलब्ध नहीं — Word (.docx) लेआउट के लिए नेटिव ऑफिस इंजन आवश्यक है।',
  category: 'convert-to',
  icon: 'FileText',
  route: '/word-to-pdf/',
  engine: 'unavailable',
  offlineReady: false,
  unavailableOffline: true,
  keywords: ['docx', 'doc', 'word'],
  component: () => import('./WordToPdfTool'),
};
