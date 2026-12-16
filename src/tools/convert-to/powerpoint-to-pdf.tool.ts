import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'powerpoint-to-pdf',
  name: 'PowerPoint to PDF',
  nameHi: 'PowerPoint से PDF',
  description: 'Not available offline — PowerPoint (.pptx) slide rendering requires a native engine.',
  descriptionHi: 'ऑफ़लाइन उपलब्ध नहीं — PowerPoint (.pptx) के लिए नेटिव ऑफिस इंजन आवश्यक है।',
  category: 'convert-to',
  icon: 'FileBadge',
  route: '/powerpoint-to-pdf/',
  engine: 'unavailable',
  offlineReady: false,
  unavailableOffline: true,
  keywords: ['pptx', 'ppt', 'powerpoint', 'slides'],
  component: () => import('./PowerpointToPdfTool'),
};
