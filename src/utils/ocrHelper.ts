import { OEM, createWorker, type Worker as TesseractWorker } from 'tesseract.js';
import { resolveAssetUrl } from './assets';

export const OCR_LANGUAGES = [
  { code: 'eng', label: 'English (eng)' },
  { code: 'hin', label: 'Hindi / हिन्दी (hin)' },
  { code: 'eng+hin', label: 'English + Hindi (eng+hin)' },
  { code: 'spa', label: 'Spanish (spa)' },
  { code: 'fra', label: 'French (fra)' },
  { code: 'deu', label: 'German (deu)' },
  { code: 'ara', label: 'Arabic (ara)' },
  { code: 'ben', label: 'Bengali (ben)' },
  { code: 'mar', label: 'Marathi (mar)' },
  { code: 'tam', label: 'Tamil (tam)' },
  { code: 'guj', label: 'Gujarati (guj)' },
  { code: 'chi_sim', label: 'Chinese Simplified (chi_sim)' },
  { code: 'jpn', label: 'Japanese (jpn)' },
];

export async function createLocalTesseractWorker(
  lang: string,
  onLog?: (status: string, progress: number) => void
): Promise<TesseractWorker> {
  return createWorker(lang, OEM.LSTM_ONLY, {
    workerPath: resolveAssetUrl('engines/tesseract/worker.min.js'),
    corePath: resolveAssetUrl('engines/tesseract'),
    cacheMethod: 'write',
    workerBlobURL: false,
    logger: (m) => {
      if (onLog && m.status) {
        onLog(m.status, typeof m.progress === 'number' ? m.progress : 0);
      }
    },
  });
}
