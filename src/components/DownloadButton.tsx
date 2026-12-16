import { Download } from 'lucide-react';
import { useI18n } from '../i18n';
import { downloadBlob, downloadBytes } from '../utils/download';
import { formatBytes } from '../utils/format';

export interface DownloadButtonProps {
  bytes?: Uint8Array | ArrayBuffer | null;
  blob?: Blob | null;
  filename: string;
  mimeType?: string;
  label?: string;
  className?: string;
}

export function DownloadButton({
  bytes,
  blob,
  filename,
  mimeType = 'application/pdf',
  label,
  className = '',
}: DownloadButtonProps) {
  const { t } = useI18n();
  const size = blob
    ? blob.size
    : bytes instanceof Uint8Array
      ? bytes.byteLength
      : bytes
        ? bytes.byteLength
        : 0;

  if (!bytes && !blob) return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (blob) {
          downloadBlob(blob, filename);
        } else if (bytes) {
          downloadBytes(bytes, filename, mimeType);
        }
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${className}`}
    >
      <Download className="h-4 w-4" />
      <span>
        {label || `${t.download} ${filename}`} ({formatBytes(size)})
      </span>
    </button>
  );
}
