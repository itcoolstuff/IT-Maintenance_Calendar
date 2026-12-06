import React, { useState } from 'react';
import { Check, Pencil, RotateCcw, Trash2, X } from 'lucide-react';
import type { Translations } from '../i18n';
import type { Language, MaintenanceTask } from '../types';
import {
  diffDays,
  formatDateTime,
  formatShortDate,
  getTaskUrgency,
} from '../utils/dateUtils';

interface TaskDetailDrawerProps {
  task: MaintenanceTask;
  todayISO: string;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onMarkDone: (taskId: string, note?: string) => void;
  onReopen: (taskId: string) => void;
  onAddNote: (taskId: string, note: string) => void;
  onEdit: (task: MaintenanceTask) => void;
  onDelete: (taskId: string) => void;
}

export const TaskDetailDrawer: React.FC<TaskDetailDrawerProps> = ({
  task,
  todayISO,
  lang,
  t,
  onClose,
  onMarkDone,
  onReopen,
  onAddNote,
  onEdit,
  onDelete,
}) => {
  const [completionNote, setCompletionNote] = useState('');
  const [manualNote, setManualNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const urgency = getTaskUrgency(task, todayISO);
  const delta = diffDays(todayISO, task.nextDueDate);

  let statusText = t.status.completed;
  let statusColor = 'text-emerald-700';
  if (urgency === 'overdue') {
    statusText = t.status.overdueByDays(Math.abs(delta));
    statusColor = 'text-red-600';
  } else if (urgency === 'due-today') {
    statusText = t.status.dueToday;
    statusColor = 'text-amber-700';
  } else if (urgency === 'due-this-week') {
    statusText = t.status.dueInDays(delta);
    statusColor = 'text-amber-700';
  } else if (urgency === 'upcoming') {
    statusText = t.status.dueInDays(delta);
    statusColor = 'text-slate-600';
  }

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onMarkDone(task.id, completionNote.trim());
    setCompletionNote('');
  };

  const handleManualNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualNote.trim()) return;
    onAddNote(task.id, manualNote.trim());
    setManualNote('');
  };

  const sortedHistory = [...task.history].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-task-title"
    >
      <div className="w-full sm:max-w-lg h-full bg-white border-l border-slate-200 flex flex-col shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-700">{t.categories[task.category]}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${statusColor}`}>{statusText}</span>
            </div>
            <h2
              id="detail-task-title"
              className={`mt-1 text-lg font-semibold leading-snug ${
                task.completed ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {task.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Metadata grid */}
          <dl className="grid grid-cols-3 gap-4 border-b border-slate-200 pb-5">
            <div>
              <dt className="text-xs text-slate-500">{t.detail.linkedDevice}</dt>
              <dd className="mt-1 text-sm font-mono text-slate-900 break-words">
                {task.device || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.detail.cadence}</dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {t.frequencies[task.frequency]}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.detail.nextDue}</dt>
              <dd className="mt-1 text-sm font-mono tabular-nums text-slate-900">
                {formatShortDate(task.nextDueDate, lang)}
              </dd>
            </div>
          </dl>

          {/* Notes */}
          <div>
            <h3 className="text-xs font-semibold text-slate-700 mb-1.5">{t.detail.notes}</h3>
            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {task.notes || <span className="text-slate-400">{t.detail.noNotes}</span>}
            </p>
          </div>

          {/* Complete or Reopen Box */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            {task.completed ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-emerald-700">
                  {t.status.completed}
                </span>
                <button
                  type="button"
                  onClick={() => onReopen(task.id)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.actions.reopen}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleCompleteSubmit} className="space-y-3">
                <input
                  type="text"
                  value={completionNote}
                  onChange={(e) => setCompletionNote(e.target.value)}
                  placeholder={t.detail.completionNotePlaceholder}
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>{t.detail.completeWithNote}</span>
                </button>
              </form>
            )}
          </div>

          {/* History Log */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-700">
                {t.detail.historyTitle} ({sortedHistory.length})
              </h3>
            </div>

            <form onSubmit={handleManualNoteSubmit} className="flex gap-2 mb-4">
              <input
                type="text"
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                placeholder={t.detail.manualNotePlaceholder}
                className="flex-1 min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              <button
                type="submit"
                disabled={!manualNote.trim()}
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.actions.addNote}
              </button>
            </form>

            {sortedHistory.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 border-t border-slate-100">
                {t.detail.noHistory}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 border-t border-slate-200">
                {sortedHistory.map((entry) => (
                  <li key={entry.id} className="py-3 text-xs">
                    <div className="flex items-center justify-between gap-2 text-slate-500">
                      <span className="font-mono tabular-nums">
                        {formatDateTime(entry.completedAt, lang)}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600">
                        {entry.type === 'note'
                          ? t.detail.noteLogged
                          : t.detail.dueAdvanced(entry.previousDueDate, entry.newDueDate)}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="mt-1 text-sm text-slate-800">{entry.note}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3">
          {confirmDelete ? (
            <div className="w-full flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-red-700">
                {t.detail.deleteConfirmTitle}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-red-600 text-xs font-medium text-white hover:bg-red-700 cursor-pointer"
                >
                  {t.actions.delete}
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.delete}</span>
              </button>
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.edit}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
