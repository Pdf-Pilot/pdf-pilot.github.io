import { useCallback, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../utils/pdfjs';

export interface LoadedPdfFile {
  file: File;
  bytes: Uint8Array;
  pageCount: number;
  pageSizes: Array<{ width: number; height: number }>;
}

export function usePdfFile(toolId: string) {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const [loaded, setLoaded] = useState<LoadedPdfFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadFile = useCallback(
    async (file: File, password?: string) => {
      setLoading(true);
      setLoadError(null);
      try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const doc = await loadPdfJsDocument(bytes, password);
        try {
          const pageCount = doc.numPages;
          const pageSizes: Array<{ width: number; height: number }> = [];
          const inspectLimit = Math.min(pageCount, 200);
          for (let i = 1; i <= inspectLimit; i++) {
            const p = await doc.getPage(i);
            const vp = p.getViewport({ scale: 1 });
            pageSizes.push({ width: vp.width, height: vp.height });
            p.cleanup();
          }
          setLoaded({ file, bytes, pageCount, pageSizes });
          recordRecentFile(file.name, file.size, toolId);
        } finally {
          await destroyPdfJsDocument(doc);
        }
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : 'Could not open PDF file.'
        );
      } finally {
        setLoading(false);
      }
    },
    [recordRecentFile, toolId]
  );

  const reset = useCallback(() => {
    setLoaded(null);
    setLoadError(null);
  }, []);

  return { loaded, loading, loadError, loadFile, reset };
}
