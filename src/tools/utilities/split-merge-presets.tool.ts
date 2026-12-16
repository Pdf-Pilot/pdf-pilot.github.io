import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'split-merge-presets',
  name: 'Split & Merge Presets',
  nameHi: 'स्प्लिट और मर्ज प्रीसेट',
  description:
    'Save reusable local page-extraction and split recipes and run them in one click.',
  descriptionHi:
    'बार-बार उपयोग होने वाले स्प्लिट और एक्सट्रैक्ट नियम स्थानीय रूप से सहेजें और चलाएं।',
  category: 'utilities',
  icon: 'Bookmark',
  route: '/pdf-split-merge-presets/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['presets', 'templates', 'recipes', 'automation'],
  component: () => import('./SplitMergePresetsTool'),
};
