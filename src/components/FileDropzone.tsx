import { useId, useRef, useState } from 'react';
import { AlertTriangle, FileUp } from 'lucide-react';
import { useI18n } from '../i18n';
import { formatBytes } from '../utils/format';
import { isLargeFile } from '../utils/fileMemory';

export interface FileDropzoneProps {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  label?: string;
  sublabel?: string;
  selectedFiles?: File[];
  disabled?: boolean;
}

export function FileDropzone({
  accept = '.pdf,application/pdf',
  multiple = false,
  onFiles,
  label,
  sublabel,
  selectedFiles = [],
  disabled = false,
}: FileDropzoneProps) {
  const { t } = useI18n();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFileList = (list: FileList | null) => {
    if (!list || list.length === 0 || disabled) return;
    const files = Array.from(list);
    onFiles(multiple ? files : [files[0]]);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const totalSize = selectedFiles.reduce((acc, f) => acc + f.size, 0);
  const hasLarge = selectedFiles.some((f) => isLargeFile(f.size)) || isLargeFile(totalSize);

  return (
    <div className="space-y-3">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFileList(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
          dragging
            ? 'border-blue-500 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
            : 'border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-500 dark:hover:bg-slate-900/80'
        } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => handleFileList(e.target.files)}
        />
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
          <FileUp className="h-6 w-6" />
        </div>
        <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {label || t.dropzoneTitle}
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {sublabel || t.dropzoneSub} ·{' '}
          <span>{multiple ? t.dropzoneMultiple : t.dropzoneSingle}</span>
        </p>
      </label>

      {hasLarge && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {t.largeFileWarning.replace('{size}', formatBytes(totalSize))}
          </span>
        </div>
      )}
    </div>
  );
}
