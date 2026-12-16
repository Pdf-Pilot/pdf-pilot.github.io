import { X } from 'lucide-react';
import { useI18n } from '../i18n';

export interface ProgressBarProps {
  progress: number;
  message?: string;
  onCancel?: () => void;
}

export function ProgressBar({ progress, message, onCancel }: ProgressBarProps) {
  const { t } = useI18n();
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      role="status"
      aria-live="polite"
    >
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-slate-800 dark:text-slate-200">
          {message || t.processing}
        </span>
        <div className="flex items-center gap-3">
          <span className="tabular-nums text-xs font-semibold text-blue-600 dark:text-blue-400">
            {clamped}%
          </span>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" />
              {t.cancel}
            </button>
          )}
        </div>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-200 dark:bg-blue-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
