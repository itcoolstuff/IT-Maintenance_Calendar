export type Category =
  | 'Hardware'
  | 'Firmware'
  | 'Backup'
  | 'Licenses'
  | 'Security'
  | 'Other';

export type Frequency =
  | 'one-time'
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'yearly';

export type Language = 'en' | 'fr';

export type ViewTab = 'dashboard' | 'tasks' | 'calendar' | 'history';

export type TaskUrgency =
  | 'overdue'
  | 'due-today'
  | 'due-this-week'
  | 'upcoming'
  | 'completed';

export interface TaskLogEntry {
  id: string;
  completedAt: string; // ISO timestamp
  previousDueDate: string; // YYYY-MM-DD
  newDueDate: string | null; // YYYY-MM-DD or null for one-time / note
  note: string;
  type: 'completed' | 'note';
}

export interface MaintenanceTask {
  id: string;
  title: string;
  category: Category;
  device: string;
  frequency: Frequency;
  nextDueDate: string; // YYYY-MM-DD
  notes: string;
  completed: boolean;
  history: TaskLogEntry[];
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface NotificationSettings {
  autoNotifyDueToday: boolean;
  lastNotifiedDate: string | null;
}

export const CATEGORIES: Category[] = [
  'Hardware',
  'Firmware',
  'Backup',
  'Licenses',
  'Security',
  'Other',
];

export const FREQUENCIES: Frequency[] = [
  'one-time',
  'weekly',
  'monthly',
  'quarterly',
  'yearly',
];
