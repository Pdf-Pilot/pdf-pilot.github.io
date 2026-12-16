import { ProgressBar } from './ProgressBar';
import { DownloadButton } from './DownloadButton';

export interface ToolStatusAreaProps {
  loading?: boolean;
  loadingLabel?: string;
  loadError?: string | null;
  progress: number | null;
  statusMsg?: string;
  onCancel?: () => void;
  error?: string | null;
  resultBytes?: ArrayBuffer | Uint8Array | null;
  resultBlob?: Blob | null;
  resultFilename?: string;
  resultMimeType?: string;
  resultTitle?: string;
  resultSubtitle?: string;
  extraActions?: React.ReactNode;
}

export function ToolStatusArea({
  loading,
  loadingLabel = 'Reading PDF...',
  loadError,
  progress,
  statusMsg,
  onCancel,
  error,
  resultBytes,
  resultBlob,
  resultFilename = 'output.pdf',
  resultMimeType = 'application/pdf',
  resultTitle = 'Ready to download',
  resultSubtitle = 'Processed 100% locally in your browser.',
  extraActions,
}: ToolStatusAreaProps) {
  return (
    <div className="space-y-4">
      {loading && <ProgressBar progress={40} message={loadingLabel} />}

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {loadError}
        </div>
      )}

      {progress !== null && (
        <ProgressBar
          progress={progress}
          message={statusMsg}
          onCancel={onCancel}
        />
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {(resultBytes || resultBlob) && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/40">
          <div>
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              {resultTitle}
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              {resultSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {extraActions}
            <DownloadButton
              bytes={resultBytes}
              blob={resultBlob}
              filename={resultFilename}
              mimeType={resultMimeType}
            />
          </div>
        </div>
      )}
    </div>
  );
}
