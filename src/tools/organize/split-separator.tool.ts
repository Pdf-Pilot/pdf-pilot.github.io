import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'split-separator',
  name: 'Auto-Split by Separator Page',
  nameHi: 'सेपरेटर पेज से स्वतः विभाजित करें',
  description:
    'Automatically split scanned batches whenever a blank, dark, or QR-coded separator sheet is detected.',
  descriptionHi:
    'खाली, गहरे या QR-कोड वाले सेपरेटर पेज मिलने पर स्कैन किए गए PDF को स्वतः विभाजित करें।',
  category: 'organize',
  icon: 'Scissors',
  route: '/split-pdf-by-separator/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['batch scan', 'separator', 'qr split', 'blank split'],
  component: () => import('./SplitSeparatorTool'),
};
