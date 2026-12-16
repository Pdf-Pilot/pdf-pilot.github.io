import { Link } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import type { ToolDefinition } from '../tools/types';
import { useI18n } from '../i18n';
import { ToolIcon } from './ToolIcon';

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const { t, language } = useI18n();
  const title = language === 'hi' ? tool.nameHi : tool.name;
  const desc = language === 'hi' ? tool.descriptionHi : tool.description;
  const categoryLabel = t.categories[tool.category];

  return (
    <Link
      to={tool.route}
      className={`group flex flex-col justify-between rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
        tool.unavailableOffline
          ? 'border-slate-200 bg-slate-50/80 opacity-85 dark:border-slate-800 dark:bg-slate-900/50'
          : 'border-slate-200 bg-white hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700'
      }`}
    >
      <div>
        <div className="mb-3 flex items-start justify-between gap-2">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              tool.unavailableOffline
                ? 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                : 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950/70 dark:text-blue-400'
            } transition-colors`}
          >
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </div>
          {tool.unavailableOffline ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <WifiOff className="h-3 w-3" />
              {t.notAvailableOffline}
            </span>
          ) : (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {t.engines[tool.engine]}
            </span>
          )}
        </div>
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {desc}
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
        <span>{categoryLabel}</span>
        <span className="font-medium text-blue-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-blue-400">
          Open →
        </span>
      </div>
    </Link>
  );
}
