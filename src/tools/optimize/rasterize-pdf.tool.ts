import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'rasterize-pdf',
  name: 'Rasterize PDF',
  nameHi: 'PDF रैस्टराइज़ करें',
  description:
    'Convert PDF pages into flattened raster image pages at a chosen DPI (removes selectable text & vector paths).',
  descriptionHi:
    'PDF पेजों को चुने गए DPI पर रैस्टर इमेज पेजों में बदलें (फ़्लैटन और नॉन-एडिटेबल बनाएं)।',
  category: 'optimize',
  icon: 'Grid',
  route: '/rasterize-pdf/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['rasterize', 'flatten', 'image pdf'],
  component: () => import('./RasterizePdfTool'),
};
