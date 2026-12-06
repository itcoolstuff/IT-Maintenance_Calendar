import type { Translations } from '../i18n';
import type { MaintenanceTask } from '../types';
import { getTodayISO } from './dateUtils';

export type NotificationPermissionState = NotificationPermission | 'unsupported';

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function getTasksDueToday(
  tasks: MaintenanceTask[],
  todayISO: string = getTodayISO()
): MaintenanceTask[] {
  return tasks.filter((t) => !t.completed && t.nextDueDate === todayISO);
}

export async function sendDueTodayNotification(
  tasksDueToday: MaintenanceTask[],
  t: Translations
): Promise<'sent' | 'empty' | 'denied' | 'unsupported'> {
  const perm = getNotificationPermission();
  if (perm === 'unsupported') return 'unsupported';
  if (perm !== 'granted') return 'denied';
  if (tasksDueToday.length === 0) return 'empty';

  const title = t.notifications.dueTodayTitle(tasksDueToday.length);
  const body =
    tasksDueToday.length === 1
      ? t.notifications.dueTodaySingle(tasksDueToday[0].title, tasksDueToday[0].device)
      : t.notifications.dueTodayMulti(
          tasksDueToday
            .slice(0, 4)
            .map((task) => (task.device ? `${task.title} (${task.device})` : task.title))
            .join(' · ')
        );

  const options: NotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: `mc-due-today-${getTodayISO()}`,
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, options);
        return 'sent';
      }
    }
    new Notification(title, options);
    return 'sent';
  } catch {
    try {
      new Notification(title, options);
      return 'sent';
    } catch {
      return 'unsupported';
    }
  }
}
