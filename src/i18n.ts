import type { Category, Frequency, Language } from './types';

export interface Translations {
  appName: string;
  nav: {
    dashboard: string;
    tasks: string;
    calendar: string;
    history: string;
  };
  actions: {
    newTask: string;
    markDone: string;
    reopen: string;
    edit: string;
    delete: string;
    save: string;
    cancel: string;
    close: string;
    undo: string;
    exportJson: string;
    importJson: string;
    addNote: string;
    resetSeed: string;
    clearAll: string;
    installApp: string;
    installIos: string;
    dataAndAlerts: string;
  };
  filters: {
    searchPlaceholder: string;
    allCategories: string;
    allStatuses: string;
    activeOnly: string;
    completedOnly: string;
    clearFilters: string;
  };
  sections: {
    overdue: string;
    dueThisWeek: string;
    upcoming: string;
    completed: string;
    summaryOverdue: string;
    summaryWeek: string;
    summaryUpcoming: string;
    summaryLogged: string;
  };
  status: {
    overdue: string;
    dueToday: string;
    dueInDays: (days: number) => string;
    overdueByDays: (days: number) => string;
    completed: string;
  };
  categories: Record<Category, string>;
  frequencies: Record<Frequency, string>;
  form: {
    createTitle: string;
    editTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    categoryLabel: string;
    deviceLabel: string;
    devicePlaceholder: string;
    frequencyLabel: string;
    nextDueDateLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    titleRequired: string;
    dateRequired: string;
  };
  detail: {
    linkedDevice: string;
    cadence: string;
    nextDue: string;
    notes: string;
    noNotes: string;
    historyTitle: string;
    noHistory: string;
    completeWithNote: string;
    completionNotePlaceholder: string;
    manualNotePlaceholder: string;
    dueAdvanced: (from: string, to: string | null) => string;
    noteLogged: string;
    deleteConfirmTitle: string;
    deleteConfirmBody: string;
  };
  notifications: {
    title: string;
    statusLabel: string;
    granted: string;
    denied: string;
    defaultState: string;
    unsupported: string;
    enableButton: string;
    testButton: string;
    autoCheckLabel: string;
    autoCheckDesc: string;
    deniedHint: string;
    dueTodayTitle: (count: number) => string;
    dueTodaySingle: (title: string, device: string) => string;
    dueTodayMulti: (titles: string) => string;
    noneDueToday: string;
    sentSuccess: string;
  };
  data: {
    title: string;
    backupTitle: string;
    backupDesc: string;
    importModeTitle: string;
    importMerge: string;
    importReplace: string;
    importSuccess: (count: number) => string;
    importError: string;
    resetTitle: string;
    resetDesc: string;
    resetConfirm: string;
    clearConfirm: string;
  };
  calendar: {
    prevMonth: string;
    nextMonth: string;
    today: string;
    tasksOnDate: (date: string) => string;
    noTasksOnDate: string;
    weekdays: string[];
  };
  historyView: {
    title: string;
    subtitle: string;
    empty: string;
    filterAll: string;
  };
  empty: {
    dashboardTitle: string;
    dashboardBody: string;
    filteredTitle: string;
    filteredBody: string;
    allCaughtUp: string;
  };
  toast: {
    markedDone: (title: string, nextDate: string | null) => string;
    reopened: (title: string) => string;
    saved: string;
    deleted: string;
    offlineBanner: string;
  };
  iosInstall: {
    title: string;
    step1: string;
    step2: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Maintenance Calendar',
    nav: {
      dashboard: 'Dashboard',
      tasks: 'All Tasks',
      calendar: 'Calendar',
      history: 'History',
    },
    actions: {
      newTask: 'New Task',
      markDone: 'Mark Done',
      reopen: 'Reopen',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save Task',
      cancel: 'Cancel',
      close: 'Close',
      undo: 'Undo',
      exportJson: 'Export JSON',
      importJson: 'Import JSON',
      addNote: 'Add Note',
      resetSeed: 'Load Starter Tasks',
      clearAll: 'Clear All Data',
      installApp: 'Install App',
      installIos: 'Install',
      dataAndAlerts: 'Backup & Alerts',
    },
    filters: {
      searchPlaceholder: 'Search task, device, or notes...',
      allCategories: 'All categories',
      allStatuses: 'All statuses',
      activeOnly: 'Active',
      completedOnly: 'Completed',
      clearFilters: 'Clear filters',
    },
    sections: {
      overdue: 'Overdue',
      dueThisWeek: 'Due This Week',
      upcoming: 'Upcoming',
      completed: 'Completed One-Time Tasks',
      summaryOverdue: 'Overdue',
      summaryWeek: 'Due This Week',
      summaryUpcoming: 'Upcoming',
      summaryLogged: 'Logs Recorded',
    },
    status: {
      overdue: 'Overdue',
      dueToday: 'Due today',
      dueInDays: (d) => (d === 1 ? 'Tomorrow' : `In ${d}d`),
      overdueByDays: (d) => `${d}d overdue`,
      completed: 'Completed',
    },
    categories: {
      Hardware: 'Hardware',
      Firmware: 'Firmware',
      Backup: 'Backup',
      Licenses: 'Licenses',
      Security: 'Security',
      Other: 'Other',
    },
    frequencies: {
      'one-time': 'One-time',
      weekly: 'Weekly',
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      yearly: 'Yearly',
    },
    form: {
      createTitle: 'New Maintenance Task',
      editTitle: 'Edit Maintenance Task',
      titleLabel: 'Task Title',
      titlePlaceholder: 'e.g., Test UPS batteries',
      categoryLabel: 'Category',
      deviceLabel: 'Linked Device',
      devicePlaceholder: 'e.g., rack-ups-apc-02',
      frequencyLabel: 'Frequency',
      nextDueDateLabel: 'Next Due Date',
      notesLabel: 'Notes / Runbook',
      notesPlaceholder: 'Verification steps, credentials location, expected voltage...',
      titleRequired: 'Please enter a task title.',
      dateRequired: 'Please select a due date.',
    },
    detail: {
      linkedDevice: 'Linked Device',
      cadence: 'Frequency',
      nextDue: 'Next Due Date',
      notes: 'Notes',
      noNotes: 'No notes recorded for this task.',
      historyTitle: 'Task History Log',
      noHistory: 'No maintenance events logged yet.',
      completeWithNote: 'Complete & Advance Due Date',
      completionNotePlaceholder: 'Optional completion note (e.g., all cells 100%, firmware v2.4.1)...',
      manualNotePlaceholder: 'Log an inspection note without changing due date...',
      dueAdvanced: (from, to) =>
        to ? `Due ${from} → ${to}` : `Completed (was due ${from})`,
      noteLogged: 'Inspection note',
      deleteConfirmTitle: 'Delete this task?',
      deleteConfirmBody: 'This removes the task and its entire completion history from local storage.',
    },
    notifications: {
      title: 'Browser Notifications',
      statusLabel: 'Permission',
      granted: 'Granted',
      denied: 'Blocked',
      defaultState: 'Not requested',
      unsupported: 'Unsupported in this browser',
      enableButton: 'Enable Notifications',
      testButton: 'Notify Due Today Now',
      autoCheckLabel: 'Daily due-today alert',
      autoCheckDesc: 'Send a browser notification once per day when tasks are due today.',
      deniedHint: 'Notifications are blocked in browser site settings. Allow them in the address bar lock menu.',
      dueTodayTitle: (n) =>
        n === 1 ? '1 Maintenance Task Due Today' : `${n} Maintenance Tasks Due Today`,
      dueTodaySingle: (title, device) =>
        device ? `${title} (${device})` : title,
      dueTodayMulti: (titles) => titles,
      noneDueToday: 'No tasks are due today.',
      sentSuccess: 'Notification sent.',
    },
    data: {
      title: 'Backup, Import & Alerts',
      backupTitle: 'JSON Backup & Restore',
      backupDesc: 'All tasks and history logs are stored locally in your browser for offline use. Export JSON to share or archive.',
      importModeTitle: 'Import Mode',
      importMerge: 'Merge with existing',
      importReplace: 'Replace all tasks',
      importSuccess: (n) => `Imported ${n} task${n === 1 ? '' : 's'} successfully.`,
      importError: 'Invalid JSON file. Expected an array of tasks or a Maintenance Calendar export.',
      resetTitle: 'Workspace Data',
      resetDesc: 'Restore the built-in IT starter tasks or wipe local storage clean.',
      resetConfirm: 'Replace current tasks with starter tasks?',
      clearConfirm: 'Delete all tasks permanently?',
    },
    calendar: {
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      today: 'Today',
      tasksOnDate: (d) => `Scheduled for ${d}`,
      noTasksOnDate: 'No maintenance tasks scheduled for this date.',
      weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    historyView: {
      title: 'Maintenance Audit Log',
      subtitle: 'Chronological record of completed checks and technician notes across all devices.',
      empty: 'Complete a task or add an inspection note to start building the audit log.',
      filterAll: 'All events',
    },
    empty: {
      dashboardTitle: 'No maintenance tasks yet',
      dashboardBody: 'Create your first scheduled check or load the IT starter template.',
      filteredTitle: 'No matching tasks',
      filteredBody: 'Try clearing the search query or category filter.',
      allCaughtUp: 'Nothing overdue or due this week.',
    },
    toast: {
      markedDone: (title, nextDate) =>
        nextDate
          ? `"${title}" marked done — next due ${nextDate}`
          : `"${title}" completed`,
      reopened: (title) => `"${title}" reopened`,
      saved: 'Task saved',
      deleted: 'Task deleted',
      offlineBanner: 'Offline mode — all changes save locally',
    },
    iosInstall: {
      title: 'Install Maintenance Calendar',
      step1: 'Tap the Share button in the Safari toolbar.',
      step2: 'Scroll down and tap "Add to Home Screen".',
    },
  },
  fr: {
    appName: 'Maintenance Calendar',
    nav: {
      dashboard: 'Tableau de bord',
      tasks: 'Toutes les tâches',
      calendar: 'Calendrier',
      history: 'Historique',
    },
    actions: {
      newTask: 'Nouvelle tâche',
      markDone: 'Terminer',
      reopen: 'Rouvrir',
      edit: 'Modifier',
      delete: 'Supprimer',
      save: 'Enregistrer',
      cancel: 'Annuler',
      close: 'Fermer',
      undo: 'Annuler',
      exportJson: 'Exporter JSON',
      importJson: 'Importer JSON',
      addNote: 'Ajouter note',
      resetSeed: 'Charger tâches types',
      clearAll: 'Tout effacer',
      installApp: 'Installer',
      installIos: 'Installer',
      dataAndAlerts: 'Sauvegarde & Alertes',
    },
    filters: {
      searchPlaceholder: 'Rechercher tâche, équipement ou note...',
      allCategories: 'Toutes catégories',
      allStatuses: 'Tous statuts',
      activeOnly: 'Actives',
      completedOnly: 'Terminées',
      clearFilters: 'Réinitialiser filtres',
    },
    sections: {
      overdue: 'En retard',
      dueThisWeek: 'Cette semaine',
      upcoming: 'À venir',
      completed: 'Tâches ponctuelles terminées',
      summaryOverdue: 'En retard',
      summaryWeek: 'Cette semaine',
      summaryUpcoming: 'À venir',
      summaryLogged: 'Actions journalisées',
    },
    status: {
      overdue: 'En retard',
      dueToday: "Aujourd'hui",
      dueInDays: (d) => (d === 1 ? 'Demain' : `Dans ${d}j`),
      overdueByDays: (d) => `${d}j de retard`,
      completed: 'Terminée',
    },
    categories: {
      Hardware: 'Matériel',
      Firmware: 'Firmware',
      Backup: 'Sauvegarde',
      Licenses: 'Licences',
      Security: 'Sécurité',
      Other: 'Autre',
    },
    frequencies: {
      'one-time': 'Ponctuelle',
      weekly: 'Hebdomadaire',
      monthly: 'Mensuelle',
      quarterly: 'Trimestrielle',
      yearly: 'Annuelle',
    },
    form: {
      createTitle: 'Nouvelle tâche de maintenance',
      editTitle: 'Modifier la tâche',
      titleLabel: 'Titre de la tâche',
      titlePlaceholder: 'ex. Tester les batteries onduleur',
      categoryLabel: 'Catégorie',
      deviceLabel: 'Équipement lié',
      devicePlaceholder: 'ex. rack-ups-apc-02',
      frequencyLabel: 'Fréquence',
      nextDueDateLabel: 'Prochaine échéance',
      notesLabel: 'Notes / Procédure',
      notesPlaceholder: 'Étapes de vérification, emplacement des accès, seuils...',
      titleRequired: 'Veuillez saisir un titre.',
      dateRequired: 'Veuillez choisir une date.',
    },
    detail: {
      linkedDevice: 'Équipement lié',
      cadence: 'Fréquence',
      nextDue: 'Prochaine échéance',
      notes: 'Notes',
      noNotes: 'Aucune note enregistrée pour cette tâche.',
      historyTitle: 'Journal de maintenance',
      noHistory: 'Aucune intervention enregistrée.',
      completeWithNote: 'Valider et planifier la suivante',
      completionNotePlaceholder: 'Note de clôture optionnelle (ex. batteries OK, firmware v2.4.1)...',
      manualNotePlaceholder: 'Ajouter une note sans modifier l’échéance...',
      dueAdvanced: (from, to) =>
        to ? `Échéance ${from} → ${to}` : `Terminée (échéance ${from})`,
      noteLogged: 'Note d’inspection',
      deleteConfirmTitle: 'Supprimer cette tâche ?',
      deleteConfirmBody: 'Cette action supprime la tâche et son historique du stockage local.',
    },
    notifications: {
      title: 'Notifications navigateur',
      statusLabel: 'Autorisation',
      granted: 'Autorisée',
      denied: 'Bloquée',
      defaultState: 'Non demandée',
      unsupported: 'Non supportée par ce navigateur',
      enableButton: 'Activer les notifications',
      testButton: 'Notifier tâches du jour',
      autoCheckLabel: 'Rappel quotidien automatique',
      autoCheckDesc: 'Envoyer une notification une fois par jour si des tâches sont dues aujourd’hui.',
      deniedHint: 'Les notifications sont bloquées dans les réglages du navigateur.',
      dueTodayTitle: (n) =>
        n === 1 ? '1 tâche de maintenance due aujourd’hui' : `${n} tâches de maintenance dues aujourd’hui`,
      dueTodaySingle: (title, device) =>
        device ? `${title} (${device})` : title,
      dueTodayMulti: (titles) => titles,
      noneDueToday: "Aucune tâche n'est due aujourd'hui.",
      sentSuccess: 'Notification envoyée.',
    },
    data: {
      title: 'Sauvegarde, Import & Alertes',
      backupTitle: 'Export & Import JSON',
      backupDesc: 'Les tâches et journaux sont stockés localement pour fonctionner hors ligne. Exportez en JSON pour sauvegarder ou partager.',
      importModeTitle: "Mode d'import",
      importMerge: 'Fusionner avec l’existant',
      importReplace: 'Remplacer toutes les tâches',
      importSuccess: (n) => `${n} tâche${n > 1 ? 's' : ''} importée${n > 1 ? 's' : ''}.`,
      importError: 'Fichier JSON invalide. Attendu : export Maintenance Calendar.',
      resetTitle: 'Données locales',
      resetDesc: 'Restaurer les tâches types IT ou vider le stockage local.',
      resetConfirm: 'Remplacer les tâches actuelles par les tâches types ?',
      clearConfirm: 'Supprimer toutes les tâches définitivement ?',
    },
    calendar: {
      prevMonth: 'Mois précédent',
      nextMonth: 'Mois suivant',
      today: "Aujourd'hui",
      tasksOnDate: (d) => `Planifié le ${d}`,
      noTasksOnDate: 'Aucune tâche prévue à cette date.',
      weekdays: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    },
    historyView: {
      title: 'Journal d’audit',
      subtitle: 'Historique chronologique des interventions et notes techniques sur l’ensemble du parc.',
      empty: 'Validez une tâche ou ajoutez une note pour alimenter le journal.',
      filterAll: 'Tous les événements',
    },
    empty: {
      dashboardTitle: 'Aucune tâche de maintenance',
      dashboardBody: 'Créez votre première vérification planifiée ou chargez les tâches types.',
      filteredTitle: 'Aucun résultat',
      filteredBody: 'Essayez d’effacer la recherche ou le filtre de catégorie.',
      allCaughtUp: 'Aucune tâche en retard ni prévue cette semaine.',
    },
    toast: {
      markedDone: (title, nextDate) =>
        nextDate
          ? `« ${title} » validée — prochaine le ${nextDate}`
          : `« ${title} » terminée`,
      reopened: (title) => `« ${title} » rouverte`,
      saved: 'Tâche enregistrée',
      deleted: 'Tâche supprimée',
      offlineBanner: 'Mode hors ligne — modifications enregistrées localement',
    },
    iosInstall: {
      title: 'Installer Maintenance Calendar',
      step1: 'Touchez le bouton Partager dans la barre Safari.',
      step2: 'Faites défiler et touchez « Sur l’écran d’accueil ».',
    },
  },
};
