import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'whiteout-pdf',
  name: 'Whiteout / Erase Areas',
  nameHi: 'वाइटआउट / क्षेत्र मिटाएं',
  description: 'Cover unwanted content with clean whiteout rectangles.',
  descriptionHi: 'अवांछित भागों को सफेद आयतों से ढककर मिटाएं।',
  category: 'edit',
  icon: 'Eraser',
  route: '/whiteout-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['erase', 'whiteout', 'cover'],
  component: () => import('./WhiteoutPdfTool'),
};
