export type ToolCategory =
  | 'organize'
  | 'convert-from'
  | 'convert-to'
  | 'edit'
  | 'security'
  | 'optimize'
  | 'ocr-smart'
  | 'utilities';

export type ToolEngine =
  | 'pdf-lib'
  | 'pdfjs'
  | 'qpdf-wasm'
  | 'ghostscript-wasm'
  | 'tesseract'
  | 'browser'
  | 'unavailable';

export interface ToolDefinition {
  id: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  category: ToolCategory;
  icon: string;
  route: string;
  engine: ToolEngine;
  popular?: boolean;
  offlineReady: boolean;
  unavailableOffline?: boolean;
  keywords?: string[];
  component: () => Promise<{ default: React.ComponentType }>;
}

export interface CategoryMeta {
  id: ToolCategory;
  label: string;
  labelHi: string;
  description: string;
  descriptionHi: string;
  accent: string;
}

export interface WorkerProgressEvent {
  jobId: string;
  progress: number; // 0..100
  message?: string;
}

export interface ProcessedFileResult {
  name: string;
  data: Uint8Array;
  mimeType: string;
}
