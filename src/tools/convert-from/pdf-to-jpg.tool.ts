import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-jpg',
  name: 'PDF to JPG',
  nameHi: 'PDF से JPG',
  description: 'Render PDF pages as JPG images at custom DPI and quality.',
  descriptionHi: 'PDF पेजों को चुने गए DPI और क्वालिटी में JPG इमेज में बदलें।',
  category: 'convert-from',
  icon: 'FileImage',
  route: '/pdf-to-jpg/',
  engine: 'pdfjs',
  popular: true,
  offlineReady: true,
  keywords: ['jpeg', 'image', 'render', 'dpi'],
  component: () => import('./PdfToJpgTool'),
};
