import type { Frequency, Language, MaintenanceTask, TaskUrgency } from '../types';

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(iso: string, days: number): string {
  const dt = parseISODate(iso);
  dt.setDate(dt.getDate() + days);
  return toISODate(dt);
}

export function addMonthsClampedISO(iso: string, months: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const targetMonthIndex = (m - 1) + months;
  const targetYear = y + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  // Last day of target month
  const maxDay = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const clampedDay = Math.min(d, maxDay);
  return toISODate(new Date(targetYear, normalizedMonth, clampedDay));
}

export function computeNextDueDate(
  currentDueISO: string,
  frequency: Frequency,
  todayISO: string = getTodayISO()
): string | null {
  if (frequency === 'one-time') {
    return null;
  }
  const baseISO = currentDueISO < todayISO ? todayISO : currentDueISO;
  switch (frequency) {
    case 'weekly':
      return addDaysISO(baseISO, 7);
    case 'monthly':
      return addMonthsClampedISO(baseISO, 1);
    case 'quarterly':
      return addMonthsClampedISO(baseISO, 3);
    case 'yearly':
      return addMonthsClampedISO(baseISO, 12);
  }
}

export function diffDays(fromISO: string, toISO: string): number {
  const a = parseISODate(fromISO);
  const b = parseISODate(toISO);
  const msPerDay = 86400000;
  return Math.round((b.getTime() - a.getTime()) / msPerDay);
}

export function getTaskUrgency(
  task: MaintenanceTask,
  todayISO: string = getTodayISO()
): TaskUrgency {
  if (task.completed) return 'completed';
  if (task.nextDueDate < todayISO) return 'overdue';
  if (task.nextDueDate === todayISO) return 'due-today';
  const weekCutoff = addDaysISO(todayISO, 7);
  if (task.nextDueDate <= weekCutoff) return 'due-this-week';
  return 'upcoming';
}

export function formatShortDate(iso: string, lang: Language): string {
  const dt = parseISODate(iso);
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(dt);
}

export function formatDateTime(isoTimestamp: string, lang: Language): string {
  const dt = new Date(isoTimestamp);
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(dt);
}

export function formatMonthYear(year: number, monthIndex: number, lang: Language): string {
  const dt = new Date(year, monthIndex, 1);
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(dt);
}
