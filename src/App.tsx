import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar as CalendarIcon,
  History,
  LayoutDashboard,
  ListChecks,
  Plus,
  Search,
  WifiOff,
  X,
} from 'lucide-react';
import { CalendarView } from './components/CalendarView';
import { DataAndAlertsModal } from './components/DataAndAlertsModal';
import { HistoryView } from './components/HistoryView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TaskDetailDrawer } from './components/TaskDetailDrawer';
import { TaskFormModal, type TaskFormData } from './components/TaskFormModal';
import { TaskRow } from './components/TaskRow';
import { createSeedTasks } from './data/seedTasks';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { TRANSLATIONS } from './i18n';
import {
  CATEGORIES,
  type Category,
  type Language,
  type MaintenanceTask,
  type NotificationSettings,
  type TaskLogEntry,
  type ViewTab,
} from './types';
import {
  computeNextDueDate,
  getTaskUrgency,
  getTodayISO,
} from './utils/dateUtils';
import {
  getNotificationPermission,
  getTasksDueToday,
  sendDueTodayNotification,
} from './utils/notifications';
import {
  loadLanguage,
  loadNotificationSettings,
  loadTasks,
  saveLanguage,
  saveNotificationSettings,
  saveTasks,
} from './utils/storage';

interface ToastState {
  message: string;
  undoSnapshot?: MaintenanceTask[];
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const [tasks, setTasks] = useState<MaintenanceTask[]>(() => loadTasks(loadLanguage()));
  const [notifSettings, setNotifSettings] = useState<NotificationSettings>(() =>
    loadNotificationSettings()
  );

  const [activeView, setActiveView] = useState<ViewTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('active');

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingTask, setEditingTask] = useState<MaintenanceTask | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showDataModal, setShowDataModal] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const isOnline = useOnlineStatus();
  const todayISO = getTodayISO();
  const t = TRANSLATIONS[lang];

  // Persist tasks and language
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveLanguage(lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    saveNotificationSettings(notifSettings);
  }, [notifSettings]);

  // Daily browser notification check for tasks due today
  useEffect(() => {
    if (!notifSettings.autoNotifyDueToday) return;
    if (notifSettings.lastNotifiedDate === todayISO) return;
    if (getNotificationPermission() !== 'granted') return;

    const dueToday = getTasksDueToday(tasks, todayISO);
    if (dueToday.length === 0) return;

    sendDueTodayNotification(dueToday, t).then((res) => {
      if (res === 'sent') {
        setNotifSettings((prev) => ({ ...prev, lastNotifiedDate: todayISO }));
      }
    });
  }, [tasks, todayISO, notifSettings.autoNotifyDueToday, notifSettings.lastNotifiedDate, t]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectedTask = useMemo(
    () => tasks.find((item) => item.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (categoryFilter !== 'all' && task.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${task.title} ${task.device} ${task.notes} ${t.categories[task.category]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, categoryFilter, searchQuery, t.categories]);

  const dashboardBuckets = useMemo(() => {
    const overdue: MaintenanceTask[] = [];
    const dueThisWeek: MaintenanceTask[] = [];
    const upcoming: MaintenanceTask[] = [];

    const sorted = [...filteredTasks]
      .filter((task) => !task.completed)
      .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));

    for (const task of sorted) {
      const urgency = getTaskUrgency(task, todayISO);
      if (urgency === 'overdue') overdue.push(task);
      else if (urgency === 'due-today' || urgency === 'due-this-week') dueThisWeek.push(task);
      else if (urgency === 'upcoming') upcoming.push(task);
    }

    return { overdue, dueThisWeek, upcoming };
  }, [filteredTasks, todayISO]);

  const totalLogsCount = useMemo(
    () => tasks.reduce((sum, task) => sum + task.history.length, 0),
    [tasks]
  );

  const dueTodayCount = useMemo(
    () => getTasksDueToday(tasks, todayISO).length,
    [tasks, todayISO]
  );

  const handleMarkDone = (taskId: string, note: string = '') => {
    const target = tasks.find((item) => item.id === taskId);
    if (!target || target.completed) return;

    const snapshot = tasks;
    const nextDue = computeNextDueDate(target.nextDueDate, target.frequency, todayISO);
    const now = new Date().toISOString();

    const logEntry: TaskLogEntry = {
      id: crypto.randomUUID(),
      completedAt: now,
      previousDueDate: target.nextDueDate,
      newDueDate: nextDue,
      note,
      type: 'completed',
    };

    setTasks((prev) =>
      prev.map((item) =>
        item.id === taskId
          ? {
              ...item,
              nextDueDate: nextDue ?? item.nextDueDate,
              completed: nextDue === null,
              history: [...item.history, logEntry],
              updatedAt: now,
            }
          : item
      )
    );

    setToast({
      message: t.toast.markedDone(target.title, nextDue),
      undoSnapshot: snapshot,
    });
  };

  const handleReopen = (taskId: string) => {
    const target = tasks.find((item) => item.id === taskId);
    if (!target || !target.completed) return;

    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((item) =>
        item.id === taskId ? { ...item, completed: false, updatedAt: now } : item
      )
    );
    setToast({ message: t.toast.reopened(target.title) });
  };

  const handleAddNote = (taskId: string, note: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((item) => {
        if (item.id !== taskId) return item;
        const entry: TaskLogEntry = {
          id: crypto.randomUUID(),
          completedAt: now,
          previousDueDate: item.nextDueDate,
          newDueDate: null,
          note,
          type: 'note',
        };
        return {
          ...item,
          history: [...item.history, entry],
          updatedAt: now,
        };
      })
    );
  };

  const handleSaveForm = (data: TaskFormData) => {
    const now = new Date().toISOString();
    if (editingTask) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === editingTask.id
            ? {
                ...item,
                ...data,
                updatedAt: now,
              }
            : item
        )
      );
    } else {
      const created: MaintenanceTask = {
        id: crypto.randomUUID(),
        ...data,
        completed: false,
        history: [],
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => [created, ...prev]);
    }
    setShowFormModal(false);
    setEditingTask(null);
    setToast({ message: t.toast.saved });
  };

  const handleDeleteTask = (taskId: string) => {
    const snapshot = tasks;
    setTasks((prev) => prev.filter((item) => item.id !== taskId));
    if (selectedTaskId === taskId) setSelectedTaskId(null);
    setToast({ message: t.toast.deleted, undoSnapshot: snapshot });
  };

  const handleImportTasks = (imported: MaintenanceTask[], mode: 'merge' | 'replace') => {
    if (mode === 'replace') {
      setTasks(imported);
      return;
    }
    setTasks((prev) => {
      const byId = new Map(prev.map((item) => [item.id, item]));
      for (const item of imported) {
        byId.set(item.id, item);
      }
      return Array.from(byId.values());
    });
  };

  const handleResetSeed = () => {
    setTasks(createSeedTasks(lang, todayISO));
  };

  const handleClearAll = () => {
    setTasks([]);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setShowFormModal(true);
  };

  const openEditModal = (task: MaintenanceTask) => {
    setSelectedTaskId(null);
    setEditingTask(task);
    setShowFormModal(true);
  };

  const allTasksList = useMemo(() => {
    return [...filteredTasks]
      .filter((task) => {
        if (statusFilter === 'active') return !task.completed;
        if (statusFilter === 'completed') return task.completed;
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.nextDueDate.localeCompare(b.nextDueDate);
      });
  }, [filteredTasks, statusFilter]);

  const hasFilters = Boolean(searchQuery.trim() || categoryFilter !== 'all');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-20 md:pb-8">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#dashboard"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('dashboard');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {t.appName}
          </a>

          {/* Zone 2: Clean single-line text nav links (Desktop) */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {(
              [
                ['dashboard', t.nav.dashboard],
                ['tasks', t.nav.tasks],
                ['calendar', t.nav.calendar],
                ['history', t.nav.history],
              ] as const
            ).map(([key, label]) => {
              const active = activeView === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveView(key)}
                  className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-900 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t.actions.newTask}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Offline status strip (only rendered when offline) */}
        {!isOnline && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900">
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.toast.offlineBanner}</span>
          </div>
        )}

        {/* Workspace Toolbar: Search, Category, Language EN/FR, Backup & Alerts, PWA Install */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {activeView !== 'history' && (
              <>
                <div className="relative flex-1 sm:max-w-xs">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.filters.searchPlaceholder}
                    aria-label={t.filters.searchPlaceholder}
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as Category | 'all')}
                  aria-label={t.form.categoryLabel}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  <option value="all">{t.filters.allCategories}</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.categories[cat]}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language switcher EN / FR */}
            <div
              className="inline-flex items-center p-0.5 rounded-lg border border-slate-300 bg-slate-100"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('fr')}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'fr'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                FR
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowDataModal(true)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
              <span>{t.actions.dataAndAlerts}</span>
              {dueTodayCount > 0 && (
                <span className="font-mono tabular-nums text-amber-700 font-semibold">
                  · {dueTodayCount}
                </span>
              )}
            </button>

            <PWAInstallButton t={t} />
          </div>
        </div>

        {/* View Content */}
        {activeView === 'dashboard' && (
          <div className="space-y-6">
            {/* Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="p-4">
                <div className="text-xs font-medium text-slate-500">
                  {t.sections.summaryOverdue}
                </div>
                <div
                  className={`mt-1 text-2xl font-semibold font-mono tabular-nums ${
                    dashboardBuckets.overdue.length > 0 ? 'text-red-600' : 'text-slate-900'
                  }`}
                >
                  {dashboardBuckets.overdue.length}
                </div>
              </div>
              <div className="p-4 border-l border-slate-200 sm:border-l-0">
                <div className="text-xs font-medium text-slate-500">
                  {t.sections.summaryWeek}
                </div>
                <div
                  className={`mt-1 text-2xl font-semibold font-mono tabular-nums ${
                    dashboardBuckets.dueThisWeek.length > 0
                      ? 'text-amber-700'
                      : 'text-slate-900'
                  }`}
                >
                  {dashboardBuckets.dueThisWeek.length}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs font-medium text-slate-500">
                  {t.sections.summaryUpcoming}
                </div>
                <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900">
                  {dashboardBuckets.upcoming.length}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('history')}
                className="p-4 text-left hover:bg-slate-50 transition-colors border-l border-slate-200 sm:border-l-0 cursor-pointer"
              >
                <div className="text-xs font-medium text-slate-500">
                  {t.sections.summaryLogged}
                </div>
                <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900">
                  {totalLogsCount}
                </div>
              </button>
            </div>

            {tasks.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                <h2 className="text-base font-semibold text-slate-900">
                  {t.empty.dashboardTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                  {t.empty.dashboardBody}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="min-h-[42px] px-4 py-2 rounded-lg bg-slate-900 text-sm font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {t.actions.newTask}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetSeed}
                    className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    {t.actions.resetSeed}
                  </button>
                </div>
              </div>
            ) : dashboardBuckets.overdue.length === 0 &&
              dashboardBuckets.dueThisWeek.length === 0 &&
              dashboardBuckets.upcoming.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center">
                <h2 className="text-sm font-semibold text-slate-900">
                  {hasFilters ? t.empty.filteredTitle : t.empty.allCaughtUp}
                </h2>
                {hasFilters && (
                  <>
                    <p className="mt-1 text-xs text-slate-500">{t.empty.filteredBody}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setCategoryFilter('all');
                      }}
                      className="mt-4 min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
                    >
                      {t.filters.clearFilters}
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {/* Overdue */}
                {dashboardBuckets.overdue.length > 0 && (
                  <section className="rounded-xl border border-red-200 bg-white overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-red-100 bg-red-50/50 flex items-center justify-between">
                      <h2 className="text-xs font-semibold text-red-700">
                        {t.sections.overdue}
                      </h2>
                      <span className="text-xs font-mono tabular-nums font-semibold text-red-700">
                        {dashboardBuckets.overdue.length}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {dashboardBuckets.overdue.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          todayISO={todayISO}
                          lang={lang}
                          t={t}
                          onMarkDone={handleMarkDone}
                          onReopen={handleReopen}
                          onSelect={(item) => setSelectedTaskId(item.id)}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Due This Week */}
                <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-slate-800">
                      {t.sections.dueThisWeek}
                    </h2>
                    <span className="text-xs font-mono tabular-nums font-semibold text-slate-600">
                      {dashboardBuckets.dueThisWeek.length}
                    </span>
                  </div>
                  {dashboardBuckets.dueThisWeek.length === 0 ? (
                    <p className="px-4 py-5 text-sm text-slate-500">{t.empty.allCaughtUp}</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {dashboardBuckets.dueThisWeek.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          todayISO={todayISO}
                          lang={lang}
                          t={t}
                          onMarkDone={handleMarkDone}
                          onReopen={handleReopen}
                          onSelect={(item) => setSelectedTaskId(item.id)}
                        />
                      ))}
                    </div>
                  )}
                </section>

                {/* Upcoming */}
                {dashboardBuckets.upcoming.length > 0 && (
                  <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                      <h2 className="text-xs font-semibold text-slate-800">
                        {t.sections.upcoming}
                      </h2>
                      <span className="text-xs font-mono tabular-nums font-semibold text-slate-600">
                        {dashboardBuckets.upcoming.length}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {dashboardBuckets.upcoming.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          todayISO={todayISO}
                          lang={lang}
                          t={t}
                          onMarkDone={handleMarkDone}
                          onReopen={handleReopen}
                          onSelect={(item) => setSelectedTaskId(item.id)}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        )}

        {activeView === 'tasks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 rounded-lg border border-slate-200 bg-slate-100">
                {(
                  [
                    ['active', t.filters.activeOnly],
                    ['completed', t.filters.completedOnly],
                    ['all', t.filters.allStatuses],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === key
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {allTasksList.length}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              {allTasksList.length === 0 ? (
                <div className="px-6 py-10 text-center text-sm text-slate-500">
                  {t.empty.filteredTitle}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {allTasksList.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      todayISO={todayISO}
                      lang={lang}
                      t={t}
                      onMarkDone={handleMarkDone}
                      onReopen={handleReopen}
                      onSelect={(item) => setSelectedTaskId(item.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeView === 'calendar' && (
          <CalendarView
            tasks={filteredTasks}
            todayISO={todayISO}
            lang={lang}
            t={t}
            onMarkDone={handleMarkDone}
            onReopen={handleReopen}
            onSelectTask={(item) => setSelectedTaskId(item.id)}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            tasks={tasks}
            lang={lang}
            t={t}
            onSelectTask={(item) => setSelectedTaskId(item.id)}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (56px height, respects <=15% sticky cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center"
      >
        {(
          [
            ['dashboard', t.nav.dashboard, LayoutDashboard],
            ['tasks', t.nav.tasks, ListChecks],
            ['calendar', t.nav.calendar, CalendarIcon],
            ['history', t.nav.history, History],
          ] as const
        ).map(([key, label, Icon]) => {
          const active = activeView === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveView(key)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active ? 'text-slate-900 font-semibold' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[10px] leading-none truncate max-w-[78px]">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast with Undo */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-5 right-4 left-4 sm:left-auto sm:max-w-md z-40 flex items-center justify-between gap-3 rounded-lg bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          <span className="truncate">{toast.message}</span>
          <div className="flex items-center gap-2 shrink-0">
            {toast.undoSnapshot && (
              <button
                type="button"
                onClick={() => {
                  if (toast.undoSnapshot) {
                    setTasks(toast.undoSnapshot);
                  }
                  setToast(null);
                }}
                className="px-2 py-1 rounded bg-white/15 hover:bg-white/25 text-white font-semibold cursor-pointer"
              >
                {t.actions.undo}
              </button>
            )}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label={t.actions.close}
              className="p-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      {showFormModal && (
        <TaskFormModal
          initialTask={editingTask}
          t={t}
          onSave={handleSaveForm}
          onClose={() => {
            setShowFormModal(false);
            setEditingTask(null);
          }}
        />
      )}

      {selectedTask && (
        <TaskDetailDrawer
          task={selectedTask}
          todayISO={todayISO}
          lang={lang}
          t={t}
          onClose={() => setSelectedTaskId(null)}
          onMarkDone={handleMarkDone}
          onReopen={handleReopen}
          onAddNote={handleAddNote}
          onEdit={openEditModal}
          onDelete={handleDeleteTask}
        />
      )}

      {showDataModal && (
        <DataAndAlertsModal
          tasks={tasks}
          todayISO={todayISO}
          notifSettings={notifSettings}
          t={t}
          onUpdateNotifSettings={setNotifSettings}
          onImportTasks={handleImportTasks}
          onResetSeed={handleResetSeed}
          onClearAll={handleClearAll}
          onClose={() => setShowDataModal(false)}
        />
      )}
    </div>
  );
}
