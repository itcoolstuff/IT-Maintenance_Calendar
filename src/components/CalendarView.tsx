import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Translations } from '../i18n';
import type { Language, MaintenanceTask } from '../types';
import {
  formatMonthYear,
  formatShortDate,
  getTaskUrgency,
  toISODate,
} from '../utils/dateUtils';
import { TaskRow } from './TaskRow';

interface CalendarViewProps {
  tasks: MaintenanceTask[];
  todayISO: string;
  lang: Language;
  t: Translations;
  onMarkDone: (taskId: string) => void;
  onReopen: (taskId: string) => void;
  onSelectTask: (task: MaintenanceTask) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  todayISO,
  lang,
  t,
  onMarkDone,
  onReopen,
  onSelectTask,
}) => {
  const initialDate = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, MaintenanceTask[]>();
    for (const task of tasks) {
      const list = map.get(task.nextDueDate) ?? [];
      list.push(task);
      map.set(task.nextDueDate, list);
    }
    return map;
  }, [tasks]);

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert Sunday=0..Saturday=6 to Monday=0..Sunday=6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];
    // Leading days from previous month
    for (let i = startOffset - 1; i >= 0; i--) {
      const dt = new Date(viewYear, viewMonth, -i);
      cells.push({ iso: toISODate(dt), day: dt.getDate(), inMonth: false });
    }
    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(viewYear, viewMonth, d);
      cells.push({ iso: toISODate(dt), day: d, inMonth: true });
    }
    // Trailing days to complete grid row
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const need = 7 - remainder;
      for (let i = 1; i <= need; i++) {
        const dt = new Date(viewYear, viewMonth + 1, i);
        cells.push({ iso: toISODate(dt), day: dt.getDate(), inMonth: false });
      }
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(todayISO);
  };

  const selectedDayTasks = tasksByDate.get(selectedDate) ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {/* Calendar header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900 capitalize">
            {formatMonthYear(viewYear, viewMonth, lang)}
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goToday}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {t.calendar.today}
            </button>
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label={t.calendar.prevMonth}
              className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label={t.calendar.nextMonth}
              className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Weekday header row */}
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
          {t.calendar.weekdays.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-xs font-medium text-slate-500"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Month grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
          {calendarDays.map((cell) => {
            const dayTasks = tasksByDate.get(cell.iso) ?? [];
            const isToday = cell.iso === todayISO;
            const isSelected = cell.iso === selectedDate;
            const hasOverdue = dayTasks.some(
              (task) => getTaskUrgency(task, todayISO) === 'overdue'
            );

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedDate(cell.iso)}
                className={`min-h-[64px] sm:min-h-[96px] p-1.5 sm:p-2 text-left flex flex-col justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50/70 ring-1 ring-inset ring-blue-600'
                    : cell.inMonth
                    ? 'bg-white hover:bg-slate-50'
                    : 'bg-slate-50/60 text-slate-400 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-mono tabular-nums ${
                      isToday
                        ? 'bg-slate-900 text-white font-semibold'
                        : cell.inMonth
                        ? 'text-slate-800 font-medium'
                        : 'text-slate-400'
                    }`}
                  >
                    {cell.day}
                  </span>
                  {dayTasks.length > 0 && (
                    <span
                      className={`text-[11px] font-mono tabular-nums font-semibold sm:hidden ${
                        hasOverdue ? 'text-red-600' : 'text-blue-700'
                      }`}
                    >
                      {dayTasks.length}
                    </span>
                  )}
                </div>

                {/* Desktop task previews */}
                {dayTasks.length > 0 && (
                  <div className="hidden sm:block mt-1.5 space-y-1 w-full">
                    {dayTasks.slice(0, 2).map((task) => {
                      const urgency = getTaskUrgency(task, todayISO);
                      const textCls =
                        urgency === 'overdue'
                          ? 'text-red-700'
                          : urgency === 'due-today'
                          ? 'text-amber-700'
                          : task.completed
                          ? 'text-slate-400 line-through'
                          : 'text-slate-700';
                      return (
                        <div
                          key={task.id}
                          className={`text-[11px] leading-tight truncate font-medium ${textCls}`}
                        >
                          {task.title}
                        </div>
                      );
                    })}
                    {dayTasks.length > 2 && (
                      <div className="text-[11px] font-mono text-slate-500">
                        +{dayTasks.length - 2}
                      </div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Agenda */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.calendar.tasksOnDate(formatShortDate(selectedDate, lang))}
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {selectedDayTasks.length}
          </span>
        </div>
        {selectedDayTasks.length === 0 ? (
          <p className="px-4 py-6 text-sm text-slate-500">{t.calendar.noTasksOnDate}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {selectedDayTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                todayISO={todayISO}
                lang={lang}
                t={t}
                onMarkDone={onMarkDone}
                onReopen={onReopen}
                onSelect={onSelectTask}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
