import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'create-forms',
  name: 'Create Form Fields',
  nameHi: 'फ़ॉर्म फ़ील्ड बनाएं',
  description: 'Add fillable text inputs, checkboxes, and dropdowns onto any PDF.',
  descriptionHi: 'PDF में भरने योग्य टेक्स्ट फ़ील्ड, चेकबॉक्स और ड्रॉपडाउन जोड़ें।',
  category: 'edit',
  icon: 'CheckSquare',
  route: '/create-pdf-forms/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['acroform', 'checkbox', 'input field', 'form builder'],
  component: () => import('./CreateFormsTool'),
};
