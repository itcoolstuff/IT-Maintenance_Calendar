import React, { useRef, useState } from 'react';
import { Bell, Download, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { Translations } from '../i18n';
import type { MaintenanceTask, NotificationSettings } from '../types';
import {
  getNotificationPermission,
  getTasksDueToday,
  requestNotificationPermission,
  sendDueTodayNotification,
  type NotificationPermissionState,
} from '../utils/notifications';
import { exportTasksJSON, parseImportedTasksJSON } from '../utils/storage';

interface DataAndAlertsModalProps {
  tasks: MaintenanceTask[];
  todayISO: string;
  notifSettings: NotificationSettings;
  t: Translations;
  onUpdateNotifSettings: (next: NotificationSettings) => void;
  onImportTasks: (imported: MaintenanceTask[], mode: 'merge' | 'replace') => void;
  onResetSeed: () => void;
  onClearAll: () => void;
  onClose: () => void;
}

export const DataAndAlertsModal: React.FC<DataAndAlertsModalProps> = ({
  tasks,
  todayISO,
  notifSettings,
  t,
  onUpdateNotifSettings,
  onImportTasks,
  onResetSeed,
  onClearAll,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermissionState>(() =>
    getNotificationPermission()
  );
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);

  const dueTodayCount = getTasksDueToday(tasks, todayISO).length;

  const handleRequestPerm = async () => {
    const nextPerm = await requestNotificationPermission();
    setPermission(nextPerm);
    if (nextPerm === 'granted') {
      const dueToday = getTasksDueToday(tasks, todayISO);
      if (dueToday.length > 0) {
        await sendDueTodayNotification(dueToday, t);
        onUpdateNotifSettings({ ...notifSettings, lastNotifiedDate: todayISO });
        setNotifFeedback(t.notifications.sentSuccess);
      }
    }
  };

  const handleTestNotif = async () => {
    const dueToday = getTasksDueToday(tasks, todayISO);
    if (dueToday.length === 0) {
      setNotifFeedback(t.notifications.noneDueToday);
      return;
    }
    const result = await sendDueTodayNotification(dueToday, t);
    if (result === 'sent') {
      onUpdateNotifSettings({ ...notifSettings, lastNotifiedDate: todayISO });
      setNotifFeedback(t.notifications.sentSuccess);
    } else if (result === 'denied') {
      setNotifFeedback(t.notifications.deniedHint);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedTasksJSON(text);
      onImportTasks(parsed, importMode);
      setImportFeedback({
        type: 'success',
        message: t.data.importSuccess(parsed.length),
      });
    } catch {
      setImportFeedback({
        type: 'error',
        message: t.data.importError,
      });
    } finally {
      e.target.value = '';
    }
  };

  const permissionLabel =
    permission === 'granted'
      ? t.notifications.granted
      : permission === 'denied'
      ? t.notifications.denied
      : permission === 'unsupported'
      ? t.notifications.unsupported
      : t.notifications.defaultState;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="data-alerts-heading"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 id="data-alerts-heading" className="text-base font-semibold text-slate-900">
            {t.data.title}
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

        <div className="p-5 space-y-6">
          {/* Browser Notifications */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-slate-700" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-slate-900">{t.notifications.title}</h3>
              </div>
              <span className="text-xs font-medium text-slate-600">
                {t.notifications.statusLabel}:{' '}
                <span
                  className={
                    permission === 'granted'
                      ? 'text-emerald-700 font-semibold'
                      : permission === 'denied'
                      ? 'text-red-600 font-semibold'
                      : 'text-slate-800'
                  }
                >
                  {permissionLabel}
                </span>
              </span>
            </div>

            {permission === 'denied' && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {t.notifications.deniedHint}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {permission === 'default' && (
                <button
                  type="button"
                  onClick={handleRequestPerm}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {t.notifications.enableButton}
                </button>
              )}
              {permission === 'granted' && (
                <button
                  type="button"
                  onClick={handleTestNotif}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  {t.notifications.testButton} ({dueTodayCount})
                </button>
              )}
            </div>

            <label className="flex items-start gap-3 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={notifSettings.autoNotifyDueToday}
                onChange={(e) =>
                  onUpdateNotifSettings({
                    ...notifSettings,
                    autoNotifyDueToday: e.target.checked,
                  })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-blue-600"
              />
              <div>
                <div className="text-xs font-medium text-slate-800">
                  {t.notifications.autoCheckLabel}
                </div>
                <div className="text-xs text-slate-500">{t.notifications.autoCheckDesc}</div>
              </div>
            </label>

            {notifFeedback && (
              <p className="text-xs font-medium text-slate-700">{notifFeedback}</p>
            )}
          </section>

          <hr className="border-slate-200" />

          {/* JSON Export & Import */}
          <section className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{t.data.backupTitle}</h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">{t.data.backupDesc}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => exportTasksJSON(tasks)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.exportJson}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.importJson}</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-700">
              <span className="text-slate-500">{t.data.importModeTitle}:</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                  className="text-slate-900"
                />
                <span>{t.data.importMerge}</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                  className="text-slate-900"
                />
                <span>{t.data.importReplace}</span>
              </label>
            </div>

            {importFeedback && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  importFeedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {importFeedback.message}
              </div>
            )}
          </section>

          <hr className="border-slate-200" />

          {/* Reset / Clear */}
          <section className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{t.data.resetTitle}</h3>
              <p className="mt-1 text-xs text-slate-500">{t.data.resetDesc}</p>
            </div>

            {confirmAction ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="text-xs font-medium text-slate-800">
                  {confirmAction === 'reset' ? t.data.resetConfirm : t.data.clearConfirm}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    {t.actions.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmAction === 'reset') onResetSeed();
                      else onClearAll();
                      setConfirmAction(null);
                      onClose();
                    }}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-red-600 text-xs font-medium text-white hover:bg-red-700 cursor-pointer"
                  >
                    {confirmAction === 'reset' ? t.actions.resetSeed : t.actions.clearAll}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction('reset')}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.actions.resetSeed}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('clear')}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-red-200 bg-white text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.actions.clearAll}</span>
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
