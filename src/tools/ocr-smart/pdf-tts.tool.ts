import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-tts',
  name: 'Read Aloud (Text-to-Speech)',
  nameHi: 'PDF सुनें (टेक्स्ट-टू-स्पीच)',
  description:
    'Listen to PDF pages read aloud using your browser’s built-in Speech Synthesis API (no ML downloads).',
  descriptionHi:
    'ब्राउज़र की Speech API से PDF को जोर से पढ़कर सुनें (बिना किसी मॉडल डाउनलोड के)।',
  category: 'ocr-smart',
  icon: 'Volume2',
  route: '/read-pdf-aloud-tts/',
  engine: 'browser',
  offlineReady: true,
  keywords: ['tts', 'speech', 'audio', 'read aloud', 'accessibility'],
  component: () => import('./PdfTtsTool'),
};
