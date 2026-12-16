import { useI18n } from '../i18n';
import { formatPageRanges, parsePageRanges } from '../utils/pageRange';

export interface PageSelectorProps {
  totalPages: number;
  selectedPages: number[];
  onChange: (pages: number[]) => void;
  rangeInput?: string;
  onRangeInputChange?: (value: string) => void;
}

export function PageSelector({
  totalPages,
  selectedPages,
  onChange,
  rangeInput,
  onRangeInputChange,
}: PageSelectorProps) {
  const { t } = useI18n();
  const displayValue = rangeInput ?? formatPageRanges(selectedPages);

  const applyRangeString = (val: string) => {
    onRangeInputChange?.(val);
    if (!val.trim()) {
      onChange([]);
      return;
    }
    try {
      const parsed = parsePageRanges(val, totalPages);
      onChange(parsed);
    } catch {
      // Allow user to keep typing incomplete ranges like "1-"
    }
  };

  const selectAll = () => {
    const all = Array.from({ length: totalPages }, (_, i) => i + 1);
    onChange(all);
    onRangeInputChange?.(formatPageRanges(all));
  };

  const clearAll = () => {
    onChange([]);
    onRangeInputChange?.('');
  };

  const selectOdd = () => {
    const odd = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
      (p) => p % 2 === 1
    );
    onChange(odd);
    onRangeInputChange?.(formatPageRanges(odd));
  };

  const selectEven = () => {
    const even = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
      (p) => p % 2 === 0
    );
    onChange(even);
    onRangeInputChange?.(formatPageRanges(even));
  };

  const invert = () => {
    const set = new Set(selectedPages);
    const inverted = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
      (p) => !set.has(p)
    );
    onChange(inverted);
    onRangeInputChange?.(formatPageRanges(inverted));
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {t.selectPages} ({selectedPages.length} / {totalPages})
        </span>
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={selectAll}
            className="rounded-lg border border-slate-200 px-2.5 py-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {t.selectAll}
          </button>
          <button
            type="button"
            onClick={selectOdd}
            className="rounded-lg border border-slate-200 px-2.5 py-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Odd
          </button>
          <button
            type="button"
            onClick={selectEven}
            className="rounded-lg border border-slate-200 px-2.5 py-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            Even
          </button>
          <button
            type="button"
            onClick={invert}
            className="rounded-lg border border-slate-200 px-2.5 py-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {t.invertSelection}
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="rounded-lg border border-slate-200 px-2.5 py-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {t.deselectAll}
          </button>
        </div>
      </div>

      <input
        type="text"
        value={displayValue}
        onChange={(e) => applyRangeString(e.target.value)}
        placeholder={t.pageRangeHint}
        aria-label={t.selectPages}
        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
      />
    </div>
  );
}
