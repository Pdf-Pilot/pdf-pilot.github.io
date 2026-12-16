import { WifiOff } from 'lucide-react';

export function UnavailableOfflineNotice({ formatLabel }: { formatLabel: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <WifiOff className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {formatLabel} to PDF — Not available offline
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Accurate {formatLabel} layout, font substitution, pagination, and embedded charts cannot be rendered reliably 100% inside a static browser page without a server or a native desktop office engine. Per PDF Toolkit&apos;s strict no-faking policy, this conversion is marked as <strong>Not available offline</strong>.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Recommended local alternative: Open the file in LibreOffice, Microsoft Office, or Google Docs on your device and choose <strong>Export / Print → Save as PDF</strong>, then use PDF Toolkit to merge, compress, or protect it offline.
          </p>
        </div>
      </div>
    </div>
  );
}
