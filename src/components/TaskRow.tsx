import React from 'react';
import { Check, ChevronRight, RotateCcw } from 'lucide-react';
import type { Translations } from '../i18n';
import type { Language, MaintenanceTask } from '../types';
import { diffDays, formatShortDate, getTaskUrgency } from '../utils/dateUtils';

interface TaskRowProps {
  task: MaintenanceTask;
  todayISO: string;
  lang: Language;
  t: Translations;
  onMarkDone: (taskId: string) => void;
  onReopen: (taskId: string) => void;
  onSelect: (task: MaintenanceTask) => void;
}

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  todayISO,
  lang,
  t,
  onMarkDone,
  onReopen,
  onSelect,
}) => {
  const urgency = getTaskUrgency(task, todayISO);
  const delta = diffDays(todayISO, task.nextDueDate);

  let statusLabel = '';
  let statusColorClass = 'text-slate-600';

  if (urgency === 'completed') {
    statusLabel = t.status.completed;
    statusColorClass = 'text-emerald-700';
  } else if (urgency === 'overdue') {
    statusLabel = t.status.overdueByDays(Math.abs(delta));
    statusColorClass = 'text-red-600 font-semibold';
  } else if (urgency === 'due-today') {
    statusLabel = t.status.dueToday;
    statusColorClass = 'text-amber-700 font-semibold';
  } else {
    statusLabel = t.status.dueInDays(delta);
    statusColorClass = urgency === 'due-this-week' ? 'text-amber-700' : 'text-slate-500';
  }

  return (
    <div className="group flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 bg-white hover:bg-slate-50/80 transition-colors">
      {/* Touch-friendly completion / reopen button */}
      {task.completed ? (
        <button
          type="button"
          onClick={() => onReopen(task.id)}
          aria-label={`${t.actions.reopen}: ${task.title}`}
          title={t.actions.reopen}
          className="min-w-[44px] min-h-[44px] -ml-1.5 flex items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-50 transition-colors shrink-0 cursor-pointer"
        >
          <span className="w-5 h-5 rounded border border-emerald-600 bg-emerald-600 text-white flex items-center justify-center">
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onMarkDone(task.id)}
          aria-label={`${t.actions.markDone}: ${task.title}`}
          title={t.actions.markDone}
          className="min-w-[44px] min-h-[44px] -ml-1.5 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
        >
          <span className="w-5 h-5 rounded border border-slate-300 group-hover:border-slate-500 bg-white flex items-center justify-center transition-colors">
            <Check className="w-3.5 h-3.5 opacity-0 group-hover:opacity-60 transition-opacity" aria-hidden="true" />
          </span>
        </button>
      )}

      {/* Main clickable task summary */}
      <button
        type="button"
        onClick={() => onSelect(task)}
        className="flex-1 min-w-0 text-left py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
          <div className="min-w-0">
            <div
              className={`text-sm font-medium truncate ${
                task.completed ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {task.title}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
              <span className="font-medium text-slate-700">{t.categories[task.category]}</span>
              {task.device && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] text-slate-600 truncate max-w-[180px]">
                    {task.device}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{t.frequencies[task.frequency]}</span>
              {task.history.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{task.history.length} log{task.history.length === 1 ? '' : 's'}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 sm:text-right">
            <div className="flex items-center sm:flex-col sm:items-end gap-2 sm:gap-0.5">
              <span className={`text-xs whitespace-nowrap ${statusColorClass}`}>
                {statusLabel}
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                {formatShortDate(task.nextDueDate, lang)}
              </span>
            </div>
            <ChevronRight
              className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors hidden sm:block"
              aria-hidden="true"
            />
          </div>
        </div>
      </button>
    </div>
  );
};
