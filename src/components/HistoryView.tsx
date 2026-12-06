import React, { useMemo } from 'react';
import type { Translations } from '../i18n';
import type { Language, MaintenanceTask, TaskLogEntry } from '../types';
import { formatDateTime } from '../utils/dateUtils';

interface HistoryViewProps {
  tasks: MaintenanceTask[];
  lang: Language;
  t: Translations;
  onSelectTask: (task: MaintenanceTask) => void;
}

interface FlattenedLog {
  entry: TaskLogEntry;
  task: MaintenanceTask;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  tasks,
  lang,
  t,
  onSelectTask,
}) => {
  const events = useMemo<FlattenedLog[]>(() => {
    const list: FlattenedLog[] = [];
    for (const task of tasks) {
      for (const entry of task.history) {
        list.push({ entry, task });
      }
    }
    return list.sort(
      (a, b) =>
        new Date(b.entry.completedAt).getTime() - new Date(a.entry.completedAt).getTime()
    );
  }, [tasks]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 sm:px-5 py-4 border-b border-slate-200">
        <h2 className="text-base font-semibold text-slate-900">{t.historyView.title}</h2>
        <p className="mt-0.5 text-xs text-slate-500">{t.historyView.subtitle}</p>
      </div>

      {events.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-slate-500">
          {t.historyView.empty}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {events.map(({ entry, task }) => (
            <li key={`${task.id}-${entry.id}`}>
              <button
                type="button"
                onClick={() => onSelectTask(task)}
                className="w-full text-left px-4 sm:px-5 py-3.5 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {task.title}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">
                        {t.categories[task.category]}
                      </span>
                      {task.device && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px]">{task.device}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {entry.type === 'note'
                          ? t.detail.noteLogged
                          : t.detail.dueAdvanced(entry.previousDueDate, entry.newDueDate)}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                    {formatDateTime(entry.completedAt, lang)}
                  </div>
                </div>
                {entry.note && (
                  <p className="mt-1.5 text-xs text-slate-700">{entry.note}</p>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
