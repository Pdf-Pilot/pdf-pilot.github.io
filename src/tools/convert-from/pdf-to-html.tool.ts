import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-html',
  name: 'PDF to HTML',
  nameHi: 'PDF से HTML',
  description: 'Convert PDF text and headings into clean semantic HTML.',
  descriptionHi: 'PDF टेक्स्ट और शीर्षकों को साफ HTML में बदलें।',
  category: 'convert-from',
  icon: 'FileCode',
  route: '/pdf-to-html/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['html', 'webpage', 'semantic'],
  component: () => import('./PdfToHtmlTool'),
};
