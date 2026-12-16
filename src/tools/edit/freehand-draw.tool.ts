import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'freehand-draw',
  name: 'Freehand Draw',
  nameHi: 'फ़्रीहैंड ड्रॉइंग',
  description: 'Sketch or annotate freehand strokes directly on PDF pages.',
  descriptionHi: 'माउस या स्टाइलस से सीधे PDF पेज पर फ़्रीहैंड ड्रॉ करें।',
  category: 'edit',
  icon: 'PenTool',
  route: '/draw-on-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['pen', 'ink', 'draw', 'sketch'],
  component: () => import('./FreehandDrawTool'),
};
