import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { Translations } from '../i18n';
import {
  CATEGORIES,
  FREQUENCIES,
  type Category,
  type Frequency,
  type MaintenanceTask,
} from '../types';
import { getTodayISO } from '../utils/dateUtils';

export interface TaskFormData {
  title: string;
  category: Category;
  device: string;
  frequency: Frequency;
  nextDueDate: string;
  notes: string;
}

interface TaskFormModalProps {
  initialTask?: MaintenanceTask | null;
  t: Translations;
  onSave: (data: TaskFormData) => void;
  onClose: () => void;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  initialTask,
  t,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [category, setCategory] = useState<Category>(initialTask?.category ?? 'Hardware');
  const [device, setDevice] = useState(initialTask?.device ?? '');
  const [frequency, setFrequency] = useState<Frequency>(initialTask?.frequency ?? 'monthly');
  const [nextDueDate, setNextDueDate] = useState(initialTask?.nextDueDate ?? getTodayISO());
  const [notes, setNotes] = useState(initialTask?.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t.form.titleRequired);
      return;
    }
    if (!nextDueDate) {
      setError(t.form.dateRequired);
      return;
    }
    onSave({
      title: title.trim(),
      category,
      device: device.trim(),
      frequency,
      nextDueDate,
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-heading"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 id="task-form-heading" className="text-base font-semibold text-slate-900">
            {initialTask ? t.form.editTitle : t.form.createTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="min-w-[40px] min-h-[40px] -mr-2 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.form.titleLabel}
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t.form.titlePlaceholder}
              autoFocus
              className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-category" className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.form.categoryLabel}
              </label>
              <select
                id="task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-device" className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.form.deviceLabel}
              </label>
              <input
                id="task-device"
                type="text"
                value={device}
                onChange={(e) => setDevice(e.target.value)}
                placeholder={t.form.devicePlaceholder}
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-frequency" className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.form.frequencyLabel}
              </label>
              <select
                id="task-frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as Frequency)}
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {FREQUENCIES.map((freq) => (
                  <option key={freq} value={freq}>
                    {t.frequencies[freq]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-due-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.form.nextDueDateLabel}
              </label>
              <input
                id="task-due-date"
                type="date"
                value={nextDueDate}
                onChange={(e) => {
                  setNextDueDate(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="task-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.form.notesLabel}
            </label>
            <textarea
              id="task-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.form.notesPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {t.actions.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-4 py-2 rounded-lg bg-slate-900 text-sm font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {t.actions.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
