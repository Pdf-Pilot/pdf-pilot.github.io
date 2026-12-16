import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'protect-pdf',
  name: 'Password Protect PDF (AES-256)',
  nameHi: 'PDF पासवर्ड से सुरक्षित करें (AES-256)',
  description:
    'Encrypt your PDF with real AES-256 encryption using QPDF WebAssembly.',
  descriptionHi:
    'QPDF WebAssembly का उपयोग करके अपने PDF को वास्तविक AES-256 पासवर्ड से एन्क्रिप्ट करें।',
  category: 'security',
  icon: 'Lock',
  route: '/protect-pdf/',
  engine: 'qpdf-wasm',
  popular: true,
  offlineReady: true,
  keywords: ['encrypt', 'password', 'aes-256', 'lock pdf'],
  component: () => import('./ProtectPdfTool'),
};
