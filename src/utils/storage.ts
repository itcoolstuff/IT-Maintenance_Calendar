import {
  CATEGORIES,
  FREQUENCIES,
  type Category,
  type Frequency,
  type Language,
  type MaintenanceTask,
  type NotificationSettings,
  type TaskLogEntry,
} from '../types';
import { createSeedTasks } from '../data/seedTasks';
import { getTodayISO } from './dateUtils';

const TASKS_KEY = 'mc_tasks_v1';
const LANG_KEY = 'mc_lang_v1';
const NOTIF_KEY = 'mc_notif_v1';

export function loadLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'en' || stored === 'fr') return stored;
    if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('fr')) {
      return 'fr';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore storage access errors
  }
}

export function loadTasks(lang: Language): MaintenanceTask[] {
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (raw === null) {
      const seeded = createSeedTasks(lang);
      saveTasks(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map(sanitizeTask).filter((t): t is MaintenanceTask => t !== null);
    }
  } catch {
    // Fallback cleanly
  }
  return createSeedTasks(lang);
}

export function saveTasks(tasks: MaintenanceTask[]): void {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore quota errors
  }
}

export function loadNotificationSettings(): NotificationSettings {
  try {
    const raw = localStorage.getItem(NOTIF_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        autoNotifyDueToday: Boolean(parsed.autoNotifyDueToday),
        lastNotifiedDate: typeof parsed.lastNotifiedDate === 'string' ? parsed.lastNotifiedDate : null,
      };
    }
  } catch {
    // Ignore
  }
  return { autoNotifyDueToday: true, lastNotifiedDate: null };
}

export function saveNotificationSettings(settings: NotificationSettings): void {
  try {
    localStorage.setItem(NOTIF_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

function isValidISODate(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

function sanitizeLogEntry(item: unknown): TaskLogEntry | null {
  if (!item || typeof item !== 'object') return null;
  const obj = item as Record<string, unknown>;
  const completedAt = typeof obj.completedAt === 'string' ? obj.completedAt : new Date().toISOString();
  const previousDueDate = isValidISODate(obj.previousDueDate) ? obj.previousDueDate : getTodayISO();
  const newDueDate = obj.newDueDate === null ? null : isValidISODate(obj.newDueDate) ? obj.newDueDate : null;
  const note = typeof obj.note === 'string' ? obj.note : '';
  const type = obj.type === 'note' ? 'note' : 'completed';
  const id = typeof obj.id === 'string' && obj.id ? obj.id : crypto.randomUUID();
  return { id, completedAt, previousDueDate, newDueDate, note, type };
}

export function sanitizeTask(item: unknown): MaintenanceTask | null {
  if (!item || typeof item !== 'object') return null;
  const obj = item as Record<string, unknown>;
  if (typeof obj.title !== 'string' || !obj.title.trim()) return null;

  const category: Category = CATEGORIES.includes(obj.category as Category)
    ? (obj.category as Category)
    : 'Other';
  const frequency: Frequency = FREQUENCIES.includes(obj.frequency as Frequency)
    ? (obj.frequency as Frequency)
    : 'monthly';
  const nextDueDate = isValidISODate(obj.nextDueDate) ? obj.nextDueDate : getTodayISO();
  const now = new Date().toISOString();

  const history = Array.isArray(obj.history)
    ? obj.history.map(sanitizeLogEntry).filter((h): h is TaskLogEntry => h !== null)
    : [];

  return {
    id: typeof obj.id === 'string' && obj.id ? obj.id : crypto.randomUUID(),
    title: obj.title.trim(),
    category,
    device: typeof obj.device === 'string' ? obj.device.trim() : '',
    frequency,
    nextDueDate,
    notes: typeof obj.notes === 'string' ? obj.notes : '',
    completed: Boolean(obj.completed),
    history,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : now,
  };
}

export function exportTasksJSON(tasks: MaintenanceTask[]): void {
  const payload = {
    app: 'Maintenance Calendar',
    version: 1,
    exportedAt: new Date().toISOString(),
    tasks,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `maintenance-calendar-${getTodayISO()}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedTasksJSON(rawText: string): MaintenanceTask[] {
  const parsed = JSON.parse(rawText);
  const rawList = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { tasks?: unknown }).tasks)
    ? (parsed as { tasks: unknown[] }).tasks
    : null;

  if (!rawList) {
    throw new Error('Invalid format');
  }
  const tasks = rawList.map(sanitizeTask).filter((t): t is MaintenanceTask => t !== null);
  if (rawList.length > 0 && tasks.length === 0) {
    throw new Error('No valid tasks found');
  }
  return tasks;
}
