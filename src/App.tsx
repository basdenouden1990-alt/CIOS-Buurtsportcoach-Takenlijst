import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Bell,
  BellOff,
  BellPlus,
  BellRing,
  Check,
  CheckCheck,
  Copy,
  Download,
  FileText,
  ListChecks,
  Plus,
  Printer,
  QrCode,
  Search,
  Send,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  AssessorCategory,
  DATAPUNTEN_TASKS,
  DatapuntTask,
} from './data/datapunten';
import {
  clearCachedToken,
  getAccessToken,
  googleSignIn,
  googleSignInRedirect,
  initAuth,
  logout,
} from './lib/googleAuth';
import {
  GoogleTask,
  GoogleTaskList,
  GoogleTasksAuthError,
  buildGoogleTaskNotes,
  buildGoogleTaskTitle,
  createTask,
  createTaskList,
  deleteTask,
  listTaskLists,
  listTasks,
  patchTask,
  toRfc3339Due,
} from './lib/googleTasks';
import {
  BrowserNotificationState,
  TaskReminder,
  formatReminderShort,
  getBrowserNotificationState,
  isReminderDueToFire,
  isReminderOverdue,
  playAlarmChime,
  requestBrowserNotificationPermission,
  sendBrowserNotification,
} from './lib/alarms';
import { GoogleSignInButton } from './components/GoogleSignInButton';
import { ConfirmDialogOptions, ConfirmModal } from './components/ConfirmModal';
import { CustomSubtask, TaskRow } from './components/TaskRow';
import { TimelineView } from './components/TimelineView';
import { GoogleTasksPanel } from './components/GoogleTasksPanel';
import {
  AddTaskFormData,
  AddTaskModal,
  CustomUserTask,
} from './components/AddTaskModal';
import { CiosLogo } from './components/CiosLogo';
import { InstructionModal } from './components/InstructionModal';
import { QrShareModal } from './components/QrShareModal';
import { TaskAlarmEditor } from './components/TaskAlarmEditor';

type ActiveTab = 'takenlijst' | 'tijdlijn' | 'google-tasks';
type StatusFilter = 'alle' | 'openstaand' | 'voorwaardelijk' | 'afgerond';

const LOCAL_STORAGE_KEY = 'bsc_datapunten_progress_v1';

interface StoredProgress {
  completedTasks: Record<string, boolean>;
  completedSubtasks: Record<string, boolean>;
  customSubtasks: Record<string, CustomSubtask[]>;
  customTasks: CustomUserTask[];
  reminders: Record<string, TaskReminder>;
}

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadStoredProgress(): StoredProgress {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredProgress>;
      return {
        completedTasks: parsed.completedTasks ?? {},
        completedSubtasks: parsed.completedSubtasks ?? {},
        customSubtasks: parsed.customSubtasks ?? {},
        customTasks: parsed.customTasks ?? [],
        reminders: parsed.reminders ?? {},
      };
    }
  } catch {
    // Ignore invalid storage
  }
  return {
    completedTasks: {},
    completedSubtasks: {},
    customSubtasks: {},
    customTasks: [],
    reminders: {},
  };
}

export default function App() {
  const todayISO = useMemo(() => getTodayISO(), []);

  // Navigation & UI state
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => {
    if (typeof window === 'undefined') return 'takenlijst';
    const param = new URLSearchParams(window.location.search).get('tab');
    if (param === 'google-tasks' || param === 'tijdlijn') {
      return param;
    }
    return 'takenlijst';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('alle');
  const [assessorFilter, setAssessorFilter] = useState<
    'alle' | AssessorCategory
  >('alle');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'dp-05-bvb-1': true,
  });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedInstructionTask, setSelectedInstructionTask] =
    useState<DatapuntTask | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [editingCustomAlarmId, setEditingCustomAlarmId] = useState<
    string | null
  >(null);
  const [activeAlarms, setActiveAlarms] = useState<TaskReminder[]>([]);
  const [notifPermission, setNotifPermission] =
    useState<BrowserNotificationState>(() => getBrowserNotificationState());

  // Local progress state
  const [progress, setProgress] = useState<StoredProgress>(() =>
    loadStoredProgress()
  );

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Helper to check if a task/subtask is already completed
  const isIndividualTaskCompleted = useCallback(
    (taskId: string, state: StoredProgress) => {
      if (state.completedSubtasks[taskId]) return true;
      const customMatch = state.customTasks.find((ct) => ct.id === taskId);
      if (customMatch?.completed) return true;
      return false;
    },
    []
  );

  // Check for due alarms every 10 seconds and on reminder changes
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const dueList = Object.values(progress.reminders).filter(
        (rem) =>
          !isIndividualTaskCompleted(rem.taskId, progress) &&
          isReminderDueToFire(rem, now)
      );

      if (dueList.length === 0) return;

      const firedTimestamp = now.toISOString();
      setProgress((prev) => {
        const nextReminders = { ...prev.reminders };
        dueList.forEach((rem) => {
          if (nextReminders[rem.taskId]) {
            nextReminders[rem.taskId] = {
              ...nextReminders[rem.taskId],
              triggeredAt: firedTimestamp,
            };
          }
        });
        return { ...prev, reminders: nextReminders };
      });

      setActiveAlarms((prev) => {
        const existingIds = new Set(prev.map((a) => a.taskId));
        const additions = dueList.filter((d) => !existingIds.has(d.taskId));
        return additions.length > 0 ? [...prev, ...additions] : prev;
      });

      playAlarmChime();
      dueList.forEach((rem) => {
        sendBrowserNotification(
          `Herinnering: ${rem.taskTitle}`,
          rem.parentTitle
            ? `${rem.parentTitle} · ${formatReminderShort(rem.dateISO, rem.time)}`
            : `Gepland op ${formatReminderShort(rem.dateISO, rem.time)}`
        );
      });
    };

    checkAlarms();
    const interval = setInterval(checkAlarms, 10000);
    return () => clearInterval(interval);
  }, [progress, isIndividualTaskCompleted]);

  // Google Auth & Google Tasks state
  const [user, setUser] = useState<User | null>(null);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [taskLists, setTaskLists] = useState<GoogleTaskList[]>([]);
  const [selectedListId, setSelectedListId] = useState<string>('');
  const [googleTasks, setGoogleTasks] = useState<GoogleTask[]>([]);
  const [isLoadingGoogleTasks, setIsLoadingGoogleTasks] = useState(false);
  const [isMutatingGoogleTasks, setIsMutatingGoogleTasks] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [confirmProgressText, setConfirmProgressText] = useState<string | null>(
    null
  );

  // Confirmation modal state for all Google Tasks mutations
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    options: ConfirmDialogOptions | null;
    onConfirm: (() => Promise<void>) | null;
  }>({
    open: false,
    options: null,
    onConfirm: null,
  });

  const handleGoogleAuthError = useCallback((err: unknown) => {
    if (err instanceof GoogleTasksAuthError) {
      clearCachedToken();
      setIsGoogleConnected(false);
      setGoogleError(err.message);
      return true;
    }
    setGoogleError(
      err instanceof Error
        ? err.message
        : 'Er is een fout opgetreden bij het verbinden met Google Tasks.'
    );
    return false;
  }, []);

  const loadGoogleListsAndTasks = useCallback(
    async (token: string, preferredListId?: string) => {
      setIsLoadingGoogleTasks(true);
      setGoogleError(null);
      try {
        const lists = await listTaskLists(token);
        setTaskLists(lists);

        const targetList =
          lists.find((l) => l.id === preferredListId) ??
          lists.find((l) =>
            l.title.toLowerCase().includes('buurtsportcoach')
          ) ??
          lists[0];

        if (targetList) {
          setSelectedListId(targetList.id);
          const tasks = await listTasks(token, targetList.id);
          setGoogleTasks(tasks);
        } else {
          setSelectedListId('');
          setGoogleTasks([]);
        }
      } catch (err) {
        handleGoogleAuthError(err);
      } finally {
        setIsLoadingGoogleTasks(false);
      }
    },
    [handleGoogleAuthError]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (authUser, token) => {
        setUser(authUser);
        setIsGoogleConnected(true);
        setGoogleError(null);
        loadGoogleListsAndTasks(token);
      },
      () => {
        setIsGoogleConnected(false);
      },
      (redirectErrMsg) => {
        setGoogleError(redirectErrMsg);
      }
    );
    return () => unsubscribe();
  }, [loadGoogleListsAndTasks]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setGoogleError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setIsGoogleConnected(true);
        await loadGoogleListsAndTasks(result.accessToken);
        showToast('Verbonden met Google Tasks');
      }
    } catch (err) {
      setGoogleError(
        err instanceof Error
          ? err.message
          : 'Inloggen met Google is mislukt of geannuleerd.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLoginRedirect = async () => {
    setIsLoggingIn(true);
    setGoogleError(null);
    try {
      await googleSignInRedirect();
    } catch (err) {
      setGoogleError(
        err instanceof Error
          ? err.message
          : 'Inloggen via omleiding is mislukt.'
      );
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setIsGoogleConnected(false);
    setTaskLists([]);
    setSelectedListId('');
    setGoogleTasks([]);
    setGoogleError(null);
    showToast('Uitgelogd bij Google');
  };

  const handleSelectList = async (listId: string) => {
    setSelectedListId(listId);
    const token = await getAccessToken();
    if (!token) {
      setIsGoogleConnected(false);
      return;
    }
    setIsLoadingGoogleTasks(true);
    setGoogleError(null);
    try {
      const tasks = await listTasks(token, listId);
      setGoogleTasks(tasks);
    } catch (err) {
      handleGoogleAuthError(err);
    } finally {
      setIsLoadingGoogleTasks(false);
    }
  };

  const handleRefreshGoogleTasks = async () => {
    const token = await getAccessToken();
    if (!token || !selectedListId) return;
    await handleSelectList(selectedListId);
  };

  // Confirmation helper for any Google Tasks mutation
  const requestConfirmation = (
    options: ConfirmDialogOptions,
    action: () => Promise<void>
  ) => {
    setConfirmState({
      open: true,
      options,
      onConfirm: action,
    });
  };

  const executeConfirmedAction = async () => {
    if (!confirmState.onConfirm) return;
    setIsMutatingGoogleTasks(true);
    setConfirmProgressText(null);
    setGoogleError(null);
    try {
      await confirmState.onConfirm();
      setConfirmState({ open: false, options: null, onConfirm: null });
    } catch (err) {
      handleGoogleAuthError(err);
      setConfirmState({ open: false, options: null, onConfirm: null });
    } finally {
      setIsMutatingGoogleTasks(false);
      setConfirmProgressText(null);
    }
  };

  // Google Tasks Mutating Operations (ALL wrapped in requestConfirmation)
  const handleRequestCreateBscList = () => {
    const newTitle = 'Datapunten Buurtsportcoach 2026-2027';
    requestConfirmation(
      {
        title: 'Nieuwe Google Tasks-lijst aanmaken?',
        description: `Er wordt een nieuwe takenlijst "${newTitle}" aangemaakt in je Google Tasks-account.`,
        confirmLabel: 'Lijst aanmaken',
      },
      async () => {
        const token = await getAccessToken();
        if (!token) throw new GoogleTasksAuthError('Log opnieuw in met Google.');
        const created = await createTaskList(token, newTitle);
        await loadGoogleListsAndTasks(token, created.id);
        showToast(`Lijst "${created.title}" aangemaakt in Google Tasks`);
      }
    );
  };

  const handleRequestSyncAllDatapunten = (includeSubtasks: boolean) => {
    const activeList = taskLists.find((l) => l.id === selectedListId);
    const existingTitles = new Set(
      googleTasks
        .filter((t) => !t.parent)
        .map((t) => t.title.trim().toLowerCase())
    );

    const missing = DATAPUNTEN_TASKS.filter(
      (dp) =>
        !existingTitles.has(buildGoogleTaskTitle(dp).toLowerCase()) &&
        !existingTitles.has(dp.title.toLowerCase())
    );

    if (missing.length === 0) {
      showToast('Alle 14 datapunten staan al in deze Google Tasks-lijst');
      return;
    }

    const totalSubtasks = includeSubtasks
      ? missing.reduce((sum, dp) => sum + dp.subtasks.length, 0)
      : 0;

    requestConfirmation(
      {
        title: `${missing.length} datapunten toevoegen aan Google Tasks?`,
        description: `Deze actie maakt ${missing.length} hoofdtaken${
          includeSubtasks ? ` en ${totalSubtasks} subtaken` : ''
        } aan in de lijst "${activeList?.title ?? 'Geselecteerde lijst'}".`,
        items: missing.map(
          (dp) => `${buildGoogleTaskTitle(dp)} (deadline ${dp.deadlineLabel})`
        ),
        confirmLabel: `${missing.length} taken toevoegen`,
      },
      async () => {
        const token = await getAccessToken();
        if (!token) throw new GoogleTasksAuthError('Log opnieuw in met Google.');

        // Insert in reverse order so Google Tasks places 01..14 chronologically at the top
        const ordered = [...missing].reverse();
        for (let i = 0; i < ordered.length; i++) {
          const dp = ordered[i];
          setConfirmProgressText(
            `Bezig met uitrollen: ${i + 1} van ${ordered.length} (${dp.title})...`
          );
          const isDone = Boolean(progress.completedTasks[dp.id]);
          const parentTask = await createTask(token, selectedListId, {
            title: buildGoogleTaskTitle(dp),
            notes: buildGoogleTaskNotes(dp, !includeSubtasks),
            due: toRfc3339Due(dp.deadlineISO),
            status: isDone ? 'completed' : 'needsAction',
          });

          if (includeSubtasks) {
            const allSubs = [
              ...dp.subtasks,
              ...(progress.customSubtasks[dp.id] ?? []),
            ];
            for (const sub of [...allSubs].reverse()) {
              const subDone = Boolean(progress.completedSubtasks[sub.id]);
              const rem = progress.reminders[sub.id];
              await createTask(
                token,
                selectedListId,
                {
                  title: sub.title,
                  due: rem?.dateISO ? toRfc3339Due(rem.dateISO) : undefined,
                  notes: rem
                    ? `Persoonlijk alarm: ${rem.dateISO} om ${rem.time}${
                        rem.enabled ? ' (actief)' : ' (gepauzeerd)'
                      }`
                    : undefined,
                  status: subDone ? 'completed' : 'needsAction',
                },
                parentTask.id
              );
            }
          }
        }

        const refreshed = await listTasks(token, selectedListId);
        setGoogleTasks(refreshed);
        showToast(
          `${missing.length} datapunten toegevoegd aan Google Tasks`
        );
      }
    );
  };

  const handleRequestOneClickRollout = async (includeSubtasks: boolean) => {
    const dedicatedList = taskLists.find((l) =>
      l.title.toLowerCase().includes('buurtsportcoach')
    );
    const newListTitle = 'Datapunten Buurtsportcoach 2026-2027';

    let missing = DATAPUNTEN_TASKS;
    if (dedicatedList) {
      let existingInDedicated = googleTasks;
      if (dedicatedList.id !== selectedListId) {
        const token = await getAccessToken();
        if (token) {
          try {
            existingInDedicated = await listTasks(token, dedicatedList.id);
          } catch {
            existingInDedicated = [];
          }
        }
      }
      const existingTitles = new Set(
        existingInDedicated
          .filter((t) => !t.parent)
          .map((t) => t.title.trim().toLowerCase())
      );
      missing = DATAPUNTEN_TASKS.filter(
        (dp) =>
          !existingTitles.has(buildGoogleTaskTitle(dp).toLowerCase()) &&
          !existingTitles.has(dp.title.toLowerCase())
      );
    }

    if (missing.length === 0 && dedicatedList) {
      await handleSelectList(dedicatedList.id);
      showToast('Alle 14 datapunten staan al in je Buurtsportcoach-lijst');
      return;
    }

    const totalSubtasks = includeSubtasks
      ? missing.reduce((sum, dp) => sum + dp.subtasks.length, 0)
      : 0;

    requestConfirmation(
      {
        title: dedicatedList
          ? `${missing.length} datapunten uitrollen naar "${dedicatedList.title}"?`
          : 'Nieuwe lijst aanmaken & alle 14 datapunten uitrollen?',
        description: dedicatedList
          ? `Er worden ${missing.length} hoofdtaken${
              includeSubtasks ? ` en ${totalSubtasks} subtaken` : ''
            } toegevoegd aan jouw lijst "${dedicatedList.title}".`
          : `Er wordt een aparte Google Tasks-lijst "${newListTitle}" aangemaakt met alle ${missing.length} datapunten${
              includeSubtasks ? ` en ${totalSubtasks} subtaken` : ''
            }.`,
        items: missing.map(
          (dp) => `${buildGoogleTaskTitle(dp)} (deadline ${dp.deadlineLabel})`
        ),
        confirmLabel: 'Nu uitrollen in Google Tasks',
      },
      async () => {
        const token = await getAccessToken();
        if (!token) throw new GoogleTasksAuthError('Log opnieuw in met Google.');

        let targetListId = dedicatedList?.id;
        let targetListTitle = dedicatedList?.title ?? newListTitle;

        if (!targetListId) {
          setConfirmProgressText(
            `Lijst "${newListTitle}" aanmaken in Google Tasks...`
          );
          const created = await createTaskList(token, newListTitle);
          targetListId = created.id;
          targetListTitle = created.title;
        }

        const ordered = [...missing].reverse();
        for (let i = 0; i < ordered.length; i++) {
          const dp = ordered[i];
          setConfirmProgressText(
            `Bezig met uitrollen: datapunt ${i + 1} van ${ordered.length} (${dp.title})...`
          );
          const isDone = Boolean(progress.completedTasks[dp.id]);
          const parentTask = await createTask(token, targetListId, {
            title: buildGoogleTaskTitle(dp),
            notes: buildGoogleTaskNotes(dp, !includeSubtasks),
            due: toRfc3339Due(dp.deadlineISO),
            status: isDone ? 'completed' : 'needsAction',
          });

          if (includeSubtasks) {
            const allSubs = [
              ...dp.subtasks,
              ...(progress.customSubtasks[dp.id] ?? []),
            ];
            for (const sub of [...allSubs].reverse()) {
              const subDone = Boolean(progress.completedSubtasks[sub.id]);
              const rem = progress.reminders[sub.id];
              await createTask(
                token,
                targetListId,
                {
                  title: sub.title,
                  due: rem?.dateISO ? toRfc3339Due(rem.dateISO) : undefined,
                  notes: rem
                    ? `Persoonlijk alarm: ${rem.dateISO} om ${rem.time}${
                        rem.enabled ? ' (actief)' : ' (gepauzeerd)'
                      }`
                    : undefined,
                  status: subDone ? 'completed' : 'needsAction',
                },
                parentTask.id
              );
            }
          }
        }

        await loadGoogleListsAndTasks(token, targetListId);
        showToast(
          `Gelukt! Alle datapunten staan nu in "${targetListTitle}" in Google Tasks`
        );
      }
    );
  };

  const handleRequestPushSingleDatapunt = (dp: DatapuntTask) => {
    const activeList = taskLists.find((l) => l.id === selectedListId);
    if (!selectedListId) {
      setActiveTab('google-tasks');
      return;
    }

    requestConfirmation(
      {
        title: 'Datapunt toevoegen aan Google Tasks?',
        description: `De taak "${buildGoogleTaskTitle(
          dp
        )}" wordt met ${dp.subtasks.length} subtaken en deadline ${
          dp.deadlineLabel
        } toegevoegd aan de lijst "${activeList?.title ?? 'Google Tasks'}".`,
        items: dp.subtasks.map((s) => s.title),
        confirmLabel: 'Toevoegen aan Google Tasks',
      },
      async () => {
        const token = await getAccessToken();
        if (!token) throw new GoogleTasksAuthError('Log opnieuw in met Google.');
        const isDone = Boolean(progress.completedTasks[dp.id]);
        const parentTask = await createTask(token, selectedListId, {
          title: buildGoogleTaskTitle(dp),
          notes: buildGoogleTaskNotes(dp, false),
          due: toRfc3339Due(dp.deadlineISO),
          status: isDone ? 'completed' : 'needsAction',
        });

        const allSubs = [
          ...dp.subtasks,
          ...(progress.customSubtasks[dp.id] ?? []),
        ];
        for (const sub of [...allSubs].reverse()) {
          const rem = progress.reminders[sub.id];
          await createTask(
            token,
            selectedListId,
            {
              title: sub.title,
              due: rem?.dateISO ? toRfc3339Due(rem.dateISO) : undefined,
              notes: rem
                ? `Persoonlijk alarm: ${rem.dateISO} om ${rem.time}${
                    rem.enabled ? ' (actief)' : ' (gepauzeerd)'
                  }`
                : undefined,
              status: progress.completedSubtasks[sub.id]
                ? 'completed'
                : 'needsAction',
            },
            parentTask.id
          );
        }

        const refreshed = await listTasks(token, selectedListId);
        setGoogleTasks(refreshed);
        showToast(`"${dp.title}" toegevoegd aan Google Tasks`);
      }
    );
  };

  const handleRequestToggleGoogleTask = (gTask: GoogleTask) => {
    const nextStatus =
      gTask.status === 'completed' ? 'needsAction' : 'completed';
    const actionLabel =
      nextStatus === 'completed'
        ? 'markeren als afgerond'
        : 'opnieuw openen';

    requestConfirmation(
      {
        title: `Taak ${actionLabel} in Google Tasks?`,
        description: `De status van "${gTask.title}" wordt in Google Tasks gewijzigd naar "${
          nextStatus === 'completed' ? 'Afgerond' : 'Openstaand'
        }".`,
        confirmLabel:
          nextStatus === 'completed' ? 'Markeer als afgerond' : 'Heropenen',
      },
      async () => {
        const token = await getAccessToken();
        if (!token) throw new GoogleTasksAuthError('Log opnieuw in met Google.');
        await patchTask(token, selectedListId, gTask.id, {
          status: nextStatus,
          completed:
            nextStatus === 'completed' ? new Date().toISOString() : null,
        });
        const refreshed = await listTasks(token, selectedListId);
        setGoogleTasks(refreshed);
        showToast(`Taak bijgewerkt in Google Tasks`);
      }
    );
  };

  const handleRequestDeleteGoogleTask = (gTask: GoogleTask) => {
    requestConfirmation(
      {
        title: 'Taak verwijderen uit Google Tasks?',
        description: `Weet je zeker dat je "${gTask.title}" definitief wilt verwijderen uit Google Tasks? Deze actie kan niet ongedaan worden gemaakt.`,
        confirmLabel: 'Verwijderen uit Google Tasks',
        variant: 'danger',
      },
      async () => {
        const token = await getAccessToken();
        if (!token) throw new GoogleTasksAuthError('Log opnieuw in met Google.');
        await deleteTask(token, selectedListId, gTask.id);
        const refreshed = await listTasks(token, selectedListId);
        setGoogleTasks(refreshed);
        showToast(`"${gTask.title}" verwijderd uit Google Tasks`);
      }
    );
  };

  const handleRequestCreateCustomGoogleTask = (
    title: string,
    dueISO: string,
    notes: string
  ) => {
    const activeList = taskLists.find((l) => l.id === selectedListId);
    requestConfirmation(
      {
        title: 'Nieuwe taak aanmaken in Google Tasks?',
        description: `Taak "${title}"${
          dueISO ? ` (deadline ${dueISO})` : ''
        } wordt toegevoegd aan de lijst "${activeList?.title ?? 'Google Tasks'}".`,
        confirmLabel: 'Taak aanmaken',
      },
      async () => {
        const token = await getAccessToken();
        if (!token) throw new GoogleTasksAuthError('Log opnieuw in met Google.');
        await createTask(token, selectedListId, {
          title,
          notes: notes || undefined,
          due: dueISO ? toRfc3339Due(dueISO) : undefined,
        });
        const refreshed = await listTasks(token, selectedListId);
        setGoogleTasks(refreshed);
        showToast(`Taak "${title}" aangemaakt in Google Tasks`);
      }
    );
  };

  // Match local datapunten to Google Tasks by title
  const matchedGoogleTaskByDatapuntId = useMemo(() => {
    const map: Record<string, GoogleTask | undefined> = {};
    const topLevel = googleTasks.filter((t) => !t.parent);
    for (const dp of DATAPUNTEN_TASKS) {
      const formattedTitle = buildGoogleTaskTitle(dp).toLowerCase();
      const plainTitle = dp.title.toLowerCase();
      map[dp.id] = topLevel.find(
        (gt) =>
          gt.title.trim().toLowerCase() === formattedTitle ||
          gt.title.trim().toLowerCase() === plainTitle
      );
    }
    return map;
  }, [googleTasks]);

  // Local checklist handlers
  const handleToggleTask = (taskId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedTasks: {
        ...prev.completedTasks,
        [taskId]: !prev.completedTasks[taskId],
      },
    }));
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedSubtasks: {
        ...prev.completedSubtasks,
        [subtaskId]: !prev.completedSubtasks[subtaskId],
      },
    }));
  };

  const handleAddCustomSubtask = (
    taskId: string,
    title: string,
    reminder?: { dateISO: string; time: string; enabled: boolean }
  ) => {
    const subtaskId = `${taskId}-custom-${Date.now()}`;
    const newSub: CustomSubtask = {
      id: subtaskId,
      title,
      isCustom: true,
    };
    const parentDp = DATAPUNTEN_TASKS.find((dp) => dp.id === taskId);

    setProgress((prev) => {
      const nextReminders = { ...prev.reminders };
      if (reminder && reminder.dateISO) {
        nextReminders[subtaskId] = {
          taskId: subtaskId,
          taskTitle: title,
          parentTitle: parentDp?.title,
          dateISO: reminder.dateISO,
          time: reminder.time || '09:00',
          enabled: reminder.enabled,
        };
      }
      return {
        ...prev,
        customSubtasks: {
          ...prev.customSubtasks,
          [taskId]: [...(prev.customSubtasks[taskId] ?? []), newSub],
        },
        reminders: nextReminders,
      };
    });
    showToast(
      reminder?.dateISO
        ? `Taak toegevoegd met alarm op ${formatReminderShort(
            reminder.dateISO,
            reminder.time
          )}`
        : 'Taak toegevoegd onder datapunt'
    );
  };

  const handleDeleteCustomSubtask = (taskId: string, subtaskId: string) => {
    setProgress((prev) => {
      const nextReminders = { ...prev.reminders };
      delete nextReminders[subtaskId];
      return {
        ...prev,
        customSubtasks: {
          ...prev.customSubtasks,
          [taskId]: (prev.customSubtasks[taskId] ?? []).filter(
            (s) => s.id !== subtaskId
          ),
        },
        reminders: nextReminders,
      };
    });
    setActiveAlarms((prev) => prev.filter((a) => a.taskId !== subtaskId));
  };

  const handleSaveReminder = (reminder: TaskReminder) => {
    setNotifPermission(getBrowserNotificationState());
    setProgress((prev) => ({
      ...prev,
      customTasks: prev.customTasks.map((ct) =>
        ct.id === reminder.taskId
          ? { ...ct, deadlineISO: reminder.dateISO }
          : ct
      ),
      reminders: {
        ...prev.reminders,
        [reminder.taskId]: reminder,
      },
    }));
    setActiveAlarms((prev) => prev.filter((a) => a.taskId !== reminder.taskId));
    showToast(
      reminder.enabled
        ? `Datum & alarm ingesteld voor ${formatReminderShort(
            reminder.dateISO,
            reminder.time
          )}`
        : `Datum opgeslagen (${formatReminderShort(
            reminder.dateISO,
            reminder.time
          )}, alarm gepauzeerd)`
    );
  };

  const handleDeleteReminder = (taskId: string) => {
    setProgress((prev) => {
      const nextReminders = { ...prev.reminders };
      delete nextReminders[taskId];
      return {
        ...prev,
        reminders: nextReminders,
      };
    });
    setActiveAlarms((prev) => prev.filter((a) => a.taskId !== taskId));
    showToast('Datum & alarm verwijderd');
  };

  const handleSnoozeAlarm = (alarm: TaskReminder, minutes = 15) => {
    const now = new Date(Date.now() + minutes * 60 * 1000);
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const updated: TaskReminder = {
      ...alarm,
      dateISO: `${y}-${m}-${d}`,
      time: `${hh}:${mm}`,
      enabled: true,
      triggeredAt: undefined,
    };
    handleSaveReminder(updated);
    showToast(`Alarm uitgesteld met ${minutes} minuten (${hh}:${mm})`);
  };

  const handleCompleteFromAlarm = (alarm: TaskReminder) => {
    setProgress((prev) => {
      const isCustom = prev.customTasks.some((ct) => ct.id === alarm.taskId);
      return {
        ...prev,
        completedSubtasks: isCustom
          ? prev.completedSubtasks
          : { ...prev.completedSubtasks, [alarm.taskId]: true },
        customTasks: isCustom
          ? prev.customTasks.map((ct) =>
              ct.id === alarm.taskId ? { ...ct, completed: true } : ct
            )
          : prev.customTasks,
      };
    });
    setActiveAlarms((prev) => prev.filter((a) => a.taskId !== alarm.taskId));
    showToast(`"${alarm.taskTitle}" afgevinkt`);
  };

  const handleEnableBrowserNotifications = async () => {
    const status = await requestBrowserNotificationPermission();
    setNotifPermission(status);
    if (status === 'granted') {
      showToast('Browsermeldingen voor alarmen ingeschakeld');
    } else if (status === 'denied') {
      showToast(
        'Browsermeldingen zijn geblokkeerd. Je krijgt nog wel melding en geluid in de app.'
      );
    }
  };

  const handleAddCustomTask = (data: AddTaskFormData) => {
    setNotifPermission(getBrowserNotificationState());
    if (data.datapuntId) {
      handleAddCustomSubtask(
        data.datapuntId,
        data.title,
        data.deadlineISO
          ? {
              dateISO: data.deadlineISO,
              time: data.alarmTime || '09:00',
              enabled: data.alarmEnabled,
            }
          : undefined
      );
      setExpandedIds((prev) => ({ ...prev, [data.datapuntId]: true }));
      return;
    }

    const customId = `custom-task-${Date.now()}`;
    const item: CustomUserTask = {
      id: customId,
      title: data.title,
      deadlineISO: data.deadlineISO,
      notes: data.notes,
      completed: false,
    };
    setProgress((prev) => {
      const nextReminders = { ...prev.reminders };
      if (data.deadlineISO) {
        nextReminders[customId] = {
          taskId: customId,
          taskTitle: data.title,
          dateISO: data.deadlineISO,
          time: data.alarmTime || '09:00',
          enabled: data.alarmEnabled,
        };
      }
      return {
        ...prev,
        customTasks: [...prev.customTasks, item],
        reminders: nextReminders,
      };
    });

    if (data.syncToGoogleTasks && isGoogleConnected && selectedListId) {
      const alarmLine =
        data.deadlineISO && data.alarmEnabled
          ? `Alarm ingesteld: ${data.deadlineISO} om ${data.alarmTime || '09:00'}`
          : '';
      const combinedNotes = [data.notes, alarmLine].filter(Boolean).join('\n');
      handleRequestCreateCustomGoogleTask(
        data.title,
        data.deadlineISO,
        combinedNotes
      );
    } else {
      showToast(
        data.deadlineISO && data.alarmEnabled
          ? `Eigen taak toegevoegd met alarm op ${formatReminderShort(
              data.deadlineISO,
              data.alarmTime
            )}`
          : 'Eigen taak toegevoegd aan je takenlijst'
      );
    }
  };

  const handleToggleCustomTask = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      customTasks: prev.customTasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleDeleteCustomTask = (id: string) => {
    setProgress((prev) => {
      const nextReminders = { ...prev.reminders };
      delete nextReminders[id];
      return {
        ...prev,
        customTasks: prev.customTasks.filter((t) => t.id !== id),
        reminders: nextReminders,
      };
    });
    setActiveAlarms((prev) => prev.filter((a) => a.taskId !== id));
  };

  // Computed metrics
  const completedCount = DATAPUNTEN_TASKS.filter(
    (t) => progress.completedTasks[t.id]
  ).length;
  const totalSubtasksCount = DATAPUNTEN_TASKS.reduce(
    (sum, t) =>
      sum + t.subtasks.length + (progress.customSubtasks[t.id]?.length ?? 0),
    0
  );
  const completedSubtasksCount = DATAPUNTEN_TASKS.reduce((sum, t) => {
    const allSubs = [...t.subtasks, ...(progress.customSubtasks[t.id] ?? [])];
    return (
      sum + allSubs.filter((s) => progress.completedSubtasks[s.id]).length
    );
  }, 0);

  const conditionalTasks = DATAPUNTEN_TASKS.filter(
    (t) => t.isConditionalForB1K1
  );
  const completedConditionalCount = conditionalTasks.filter(
    (t) => progress.completedTasks[t.id]
  ).length;

  const nextUpcomingTask = DATAPUNTEN_TASKS.find(
    (t) => !progress.completedTasks[t.id] && t.deadlineISO >= todayISO
  );

  const upcomingPersonalReminders = useMemo(() => {
    return Object.values(progress.reminders)
      .filter(
        (r) => r.enabled && !isIndividualTaskCompleted(r.taskId, progress)
      )
      .sort((a, b) =>
        `${a.dateISO}T${a.time}`.localeCompare(`${b.dateISO}T${b.time}`)
      );
  }, [progress, isIndividualTaskCompleted]);

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DATAPUNTEN_TASKS.filter((task) => {
      const done = Boolean(progress.completedTasks[task.id]);
      if (statusFilter === 'openstaand' && done) return false;
      if (statusFilter === 'afgerond' && !done) return false;
      if (statusFilter === 'voorwaardelijk' && !task.isConditionalForB1K1)
        return false;

      if (
        assessorFilter !== 'alle' &&
        task.assessorCategory !== assessorFilter
      ) {
        return false;
      }

      if (q) {
        const haystack = [
          task.title,
          task.description,
          task.assessor,
          task.context,
          task.deadlineLabel,
          ...(task.themes ?? []),
          ...task.rubricCriteria.map((c) => `${c.area} ${c.target}`),
          ...task.subtasks.map((s) => s.title),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    searchQuery,
    statusFilter,
    assessorFilter,
    progress.completedTasks,
  ]);

  const anyExpanded = filteredTasks.some((t) => expandedIds[t.id]);
  const toggleAllExpanded = () => {
    if (anyExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      filteredTasks.forEach((t) => {
        next[t.id] = true;
      });
      setExpandedIds(next);
    }
  };

  // Export functions
  const handleCopyMarkdown = async () => {
    const lines: string[] = [
      '# Takenlijst Datapunten — Profieljaar Buurtsportcoach (CIOS Zuidwest-NL)',
      '',
    ];
    DATAPUNTEN_TASKS.forEach((dp) => {
      const mark = progress.completedTasks[dp.id] ? 'x' : ' ';
      lines.push(
        `## [${mark}] ${String(dp.order).padStart(2, '0')}. ${dp.title}`
      );
      lines.push(
        `- **Deadline:** ${dp.deadlineLabel} | **Beoordeling:** ${dp.assessor} | **Locatie:** ${dp.context}`
      );
      if (dp.prerequisiteNote) {
        lines.push(`- **Voorwaarde:** ${dp.prerequisiteNote}`);
      }
      if (dp.themes && dp.themes.length > 0) {
        lines.push(`- **Thema's:** ${dp.themes.join(', ')}`);
      }
      if (dp.rubricCriteria.length > 0) {
        lines.push('- **Beoordeling (Rubric):**');
        dp.rubricCriteria.forEach((c) => {
          lines.push(`  - *${c.area}:* ${c.target}`);
        });
      }
      lines.push('');
      const allSubs = [
        ...dp.subtasks,
        ...(progress.customSubtasks[dp.id] ?? []),
      ];
      allSubs.forEach((s) => {
        const subMark = progress.completedSubtasks[s.id] ? 'x' : ' ';
        const rem = progress.reminders[s.id];
        const remLabel = rem
          ? ` *(alarm: ${rem.dateISO} ${rem.time})*`
          : '';
        lines.push(`  - [${subMark}] ${s.title}${remLabel}`);
      });
      lines.push('');
    });

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Volledige takenlijst gekopieerd als Markdown');
    } catch {
      showToast('Kopiëren naar klembord mislukt');
    }
  };

  const handleDownloadCsv = () => {
    const header = [
      'Nr',
      'Datapunt',
      'Deadline',
      'Beoordelaar',
      'Locatie',
      'Voorwaardelijk B1K1',
      'Status',
      'Actiepunten',
    ];
    const escapeCsv = (val: string) =>
      `"${val.replace(/"/g, '""')}"`;

    const rows = DATAPUNTEN_TASKS.map((dp) => {
      const allSubs = [
        ...dp.subtasks,
        ...(progress.customSubtasks[dp.id] ?? []),
      ];
      return [
        String(dp.order),
        dp.title,
        dp.deadlineISO,
        dp.assessor,
        dp.context,
        dp.isConditionalForB1K1 ? 'Ja' : 'Nee',
        progress.completedTasks[dp.id] ? 'Afgerond' : 'Openstaand',
        allSubs.map((s) => s.title).join(' | '),
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'datapunten_buurtsportcoach_takenlijst.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('CSV-bestand gedownload');
  };

  return (
    <div className="min-h-screen bg-[#F5F8FB] text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones (Wordmark — Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-3">
          <button
            type="button"
            onClick={() => setActiveTab('takenlijst')}
            className="flex items-center gap-3 text-left text-base font-bold tracking-tight text-[#0B243D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2793DD]"
          >
            <CiosLogo className="h-7 w-auto" />
            <span>Buurtsportcoach Takenlijst</span>
          </button>

          <nav
            aria-label="Hoofdnavigatie"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('takenlijst')}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors ${
                activeTab === 'takenlijst'
                  ? 'border-[#2793DD] text-[#0B243D] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-[#0B243D]'
              }`}
            >
              Takenlijst
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tijdlijn')}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors ${
                activeTab === 'tijdlijn'
                  ? 'border-[#2793DD] text-[#0B243D] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-[#0B243D]'
              }`}
            >
              Tijdlijn
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('google-tasks')}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors ${
                activeTab === 'google-tasks'
                  ? 'border-[#2793DD] text-[#0B243D] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-[#0B243D]'
              }`}
            >
              Google Tasks
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            {isGoogleConnected ? (
              <button
                type="button"
                onClick={() => setActiveTab('google-tasks')}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0B243D] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#125E84] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2793DD]"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Google Tasks beheren
              </button>
            ) : (
              <GoogleSignInButton
                onClick={handleLogin}
                disabled={isLoggingIn}
                label={isLoggingIn ? 'Bezig...' : 'Inloggen met Google'}
              />
            )}
          </div>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="flex items-center gap-5 border-t border-slate-100 px-6 py-2 md:hidden">
          <button
            type="button"
            onClick={() => setActiveTab('takenlijst')}
            className={`whitespace-nowrap shrink-0 text-xs font-medium ${
              activeTab === 'takenlijst'
                ? 'text-[#125E84] font-semibold'
                : 'text-slate-600'
            }`}
          >
            Takenlijst
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tijdlijn')}
            className={`whitespace-nowrap shrink-0 text-xs font-medium ${
              activeTab === 'tijdlijn'
                ? 'text-[#125E84] font-semibold'
                : 'text-slate-600'
            }`}
          >
            Tijdlijn
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('google-tasks')}
            className={`whitespace-nowrap shrink-0 text-xs font-medium ${
              activeTab === 'google-tasks'
                ? 'text-[#125E84] font-semibold'
                : 'text-slate-600'
            }`}
          >
            Google Tasks
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-8">
        {/* CIOS Zuidwest-NL Signature Two-Tone Banner */}
        <section className="mb-8 grid overflow-hidden rounded-xl border border-slate-200 bg-[#125E84] text-white sm:grid-cols-[1fr_250px]">
          <div className="flex flex-col justify-between gap-5 px-7 py-6">
            <div>
              <p className="text-xs font-medium text-sky-100">
                Overzicht Datapunten · Schooljaar 2026–2027
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
                Takenlijst Datapunten Buurtsportcoach
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-sky-50/90">
                Alle 14 praktijkopdrachten met concrete inleveronderdelen,
                beoordelaars en deadlines. Vink stappen af en zet de lijst
                direct over naar Google Tasks.
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2.5">
              <a
                href="/assets/aistudio/Datapunten_profieljaar_7efe6223.pdf"
                download="Overzicht_datapunten_Buurtsportcoach.pdf"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <FileText className="h-3.5 w-3.5" />
                Bronbestand (PDF)
              </a>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <QrCode className="h-3.5 w-3.5" />
                QR-code voor studenten
              </button>
              {isGoogleConnected && activeTab === 'takenlijst' && (
                <button
                  type="button"
                  onClick={() => handleRequestSyncAllDatapunten(true)}
                  disabled={isMutatingGoogleTasks || !selectedListId}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#0B243D] transition-colors hover:bg-sky-50 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  Alles naar Google Tasks
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-white/10 bg-[#0B243D] px-6 py-6 sm:border-l sm:border-t-0">
            <div className="inline-flex self-start rounded-lg bg-white px-3.5 py-2.5">
              <CiosLogo className="h-10 w-auto" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Profieljaar Buurtsportcoach
              </p>
              <p className="mt-0.5 text-xs text-sky-200/80">
                BPV & Profieldag · B1K1 voorbereiding
              </p>
            </div>
          </div>
        </section>

        {/* Active Alarm Alert Banner (when an individual task alarm fires) */}
        {activeAlarms.length > 0 && (
          <section
            role="alert"
            aria-live="assertive"
            className="no-print mb-6 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BellRing className="h-5 w-5 text-amber-700 shrink-0" />
                <h2 className="text-sm font-semibold text-amber-950">
                  Taakalarm gaat af ({activeAlarms.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => playAlarmChime()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100/60"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Geluid opnieuw afspelen
              </button>
            </div>

            <div className="mt-3 divide-y divide-amber-200/80 border-t border-amber-200/80">
              {activeAlarms.map((alarm) => (
                <div
                  key={alarm.taskId}
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {alarm.taskTitle}
                    </p>
                    <p className="text-xs text-amber-900/80">
                      {alarm.parentTitle ? `${alarm.parentTitle} · ` : ''}
                      <span className="font-mono tabular-nums">
                        {formatReminderShort(alarm.dateISO, alarm.time)}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCompleteFromAlarm(alarm)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#125E84] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0B243D]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Afvinken
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSnoozeAlarm(alarm, 15)}
                      className="whitespace-nowrap rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-amber-100/60"
                    >
                      +15 min snooze
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveAlarms((prev) =>
                          prev.filter((a) => a.taskId !== alarm.taskId)
                        )
                      }
                      className="whitespace-nowrap rounded-lg border border-amber-200 bg-transparent px-2.5 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100/60"
                    >
                      Sluiten
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Toast Notification */}
        {toastMessage && (
          <div className="no-print mb-6 flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Melding sluiten"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {activeTab === 'takenlijst' && (
          <div className="grid gap-8 lg:grid-cols-[260px_1fr] items-start">
            {/* Left Workspace Sidebar */}
            <aside className="space-y-6 rounded-xl border border-[#0B243D]/25 bg-[#125E84] p-5 text-white">
              {/* Progress Summary */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">
                    Voortgang datapunten
                  </span>
                  <span className="font-mono text-xs font-semibold text-white tabular-nums">
                    {completedCount}/14
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-[#67C7FF] transition-all duration-300"
                    style={{
                      width: `${Math.round((completedCount / 14) * 100)}%`,
                    }}
                  />
                </div>
                <div className="space-y-1 text-xs text-sky-100/80">
                  <div className="flex justify-between">
                    <span>Actiepunten voltooid</span>
                    <span className="font-mono tabular-nums text-white">
                      {completedSubtasksCount}/{totalSubtasksCount}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Voorwaardelijk B1K1</span>
                    <span className="font-mono tabular-nums text-white">
                      {completedConditionalCount}/{conditionalTasks.length}
                    </span>
                  </div>
                </div>
              </div>

              {nextUpcomingTask && (
                <div className="border-t border-white/15 pt-4">
                  <span className="text-xs font-semibold text-white">
                    Eerstvolgende deadline
                  </span>
                  <p className="mt-1 text-sm font-medium text-sky-50">
                    {nextUpcomingTask.title}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-medium text-sky-200 tabular-nums">
                    {nextUpcomingTask.deadlineLabel}
                  </p>
                </div>
              )}

              {/* Personal Task Alarms Summary */}
              <div className="no-print border-t border-white/15 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">
                    Persoonlijke alarmen
                  </span>
                  <span className="font-mono text-xs font-semibold text-sky-100 tabular-nums">
                    {upcomingPersonalReminders.length}
                  </span>
                </div>
                {upcomingPersonalReminders.length > 0 ? (
                  <div className="mt-1.5 space-y-1">
                    <p className="truncate text-xs font-medium text-sky-50">
                      {upcomingPersonalReminders[0].taskTitle}
                    </p>
                    <p className="font-mono text-xs text-sky-200 tabular-nums">
                      {formatReminderShort(
                        upcomingPersonalReminders[0].dateISO,
                        upcomingPersonalReminders[0].time
                      )}
                    </p>
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-sky-100/80">
                    Stel per losse taak een datum en alarm in.
                  </p>
                )}
                {notifPermission === 'default' && (
                  <button
                    type="button"
                    onClick={handleEnableBrowserNotifications}
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    Browsermeldingen aanzetten
                  </button>
                )}
              </div>

              {/* Assessor Filter */}
              <div className="border-t border-white/15 pt-4">
                <span className="block text-xs font-semibold text-white">
                  Filter op beoordelaar
                </span>
                <div className="mt-2 space-y-1">
                  {(
                    [
                      ['alle', 'Alle beoordelaars', 14],
                      ['profieldocent', 'Profieldocent', 9],
                      ['bpv', 'BPV-begeleider', 4],
                      ['zelf', 'Zelfevaluatie', 1],
                    ] as const
                  ).map(([val, label, count]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAssessorFilter(val)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        assessorFilter === val
                          ? 'bg-white font-semibold text-[#0B243D]'
                          : 'text-sky-50 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className={`font-mono tabular-nums ${
                          assessorFilter === val
                            ? 'text-[#125E84]'
                            : 'text-sky-200/80'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Export & Utility Actions */}
              <div className="no-print space-y-1.5 border-t border-white/15 pt-4">
                <span className="mb-2 block text-xs font-semibold text-white">
                  Acties & Export
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-sky-50 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5 text-sky-200" />
                  Eigen taak toevoegen
                </button>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-sky-50 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Copy className="h-3.5 w-3.5 text-sky-200" />
                  Kopieer als Markdown
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-sky-50 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5 text-sky-200" />
                  Exporteer als CSV
                </button>
                <button
                  type="button"
                  onClick={() => setIsQrModalOpen(true)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-sky-50 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <QrCode className="h-3.5 w-3.5 text-sky-200" />
                  QR-code voor studenten
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-sky-50 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <Printer className="h-3.5 w-3.5 text-sky-200" />
                  Afdrukken
                </button>
              </div>
            </aside>

            {/* Main Task List Viewport */}
            <div className="min-w-0 space-y-5">
              {/* Filter & Search Bar */}
              <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
                  {(
                    [
                      ['alle', 'Alle'],
                      ['openstaand', 'Openstaand'],
                      ['voorwaardelijk', 'Voorwaardelijk B1K1'],
                      ['afgerond', 'Afgerond'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStatusFilter(val)}
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        statusFilter === val
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-initial">
                  <div className="relative min-w-[200px] flex-1 sm:w-64">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Zoek datapunt of thema..."
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2793DD] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={toggleAllExpanded}
                    className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    {anyExpanded ? 'Alles inklappen' : 'Alles uitklappen'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#125E84] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0B243D]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Taak toevoegen
                  </button>
                </div>
              </div>

              {/* Datapunten List Container */}
              <div className="overflow-hidden rounded-xl border border-[#0B243D]/25 bg-[#125E84] text-white">
                <div className="flex items-center justify-between border-b border-white/15 bg-[#0B243D]/30 px-5 py-2.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-sky-50">
                    <ListChecks className="h-4 w-4 text-sky-200" />
                    <span className="tabular-nums">
                      {filteredTasks.length} van {DATAPUNTEN_TASKS.length}{' '}
                      datapunten weergegeven
                    </span>
                  </div>
                  <span className="hidden text-xs text-sky-200/80 sm:inline">
                    Klik op een regel voor volledige opdracht & inleverlijst
                  </span>
                </div>

                {filteredTasks.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <p className="text-sm font-medium text-white">
                      Geen datapunten gevonden voor deze filterselectie.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('alle');
                        setAssessorFilter('alle');
                      }}
                      className="mt-3 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B243D] hover:bg-sky-50"
                    >
                      Filters herstellen
                    </button>
                  </div>
                ) : (
                  <div>
                    {filteredTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        isCompleted={Boolean(progress.completedTasks[task.id])}
                        completedSubtasks={progress.completedSubtasks}
                        customSubtasks={progress.customSubtasks[task.id] ?? []}
                        todayISO={todayISO}
                        isExpanded={Boolean(expandedIds[task.id])}
                        onToggleExpand={() =>
                          setExpandedIds((prev) => ({
                            ...prev,
                            [task.id]: !prev[task.id],
                          }))
                        }
                        onToggleTask={handleToggleTask}
                        onToggleSubtask={handleToggleSubtask}
                        onAddCustomSubtask={handleAddCustomSubtask}
                        onDeleteCustomSubtask={handleDeleteCustomSubtask}
                        reminders={progress.reminders}
                        onSaveReminder={handleSaveReminder}
                        onDeleteReminder={handleDeleteReminder}
                        onOpenInstruction={(dp) =>
                          setSelectedInstructionTask(dp)
                        }
                        isGoogleConnected={isGoogleConnected}
                        matchedGoogleTask={
                          matchedGoogleTaskByDatapuntId[task.id]
                        }
                        onPushToGoogleTasks={handleRequestPushSingleDatapunt}
                        onToggleGoogleTaskStatus={handleRequestToggleGoogleTask}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Custom Student Tasks Section */}
              {progress.customTasks.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-[#0B243D]/25 bg-[#125E84] text-white">
                  <div className="flex items-center justify-between border-b border-white/15 bg-[#0B243D]/30 px-5 py-2.5">
                    <span className="text-xs font-semibold text-white">
                      Eigen toegevoegde taken ({progress.customTasks.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(true)}
                      className="text-xs font-medium text-sky-100 hover:text-white hover:underline"
                    >
                      + Nieuwe taak
                    </button>
                  </div>
                  <div className="divide-y divide-white/15">
                    {progress.customTasks.map((ct) => {
                      const reminder = progress.reminders[ct.id];
                      const isEditing = editingCustomAlarmId === ct.id;
                      const reminderOverdue =
                        !ct.completed && reminder
                          ? isReminderOverdue(reminder)
                          : false;

                      return (
                        <div key={ct.id}>
                          <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-3.5">
                            <div className="flex min-w-[200px] flex-1 items-start gap-3">
                              <button
                                type="button"
                                onClick={() => handleToggleCustomTask(ct.id)}
                                aria-label={`Markeer ${ct.title}`}
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                  ct.completed
                                    ? 'border-emerald-400 bg-emerald-500 text-white'
                                    : 'border-white/40 bg-white/10 hover:border-white'
                                }`}
                              >
                                {ct.completed && (
                                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                )}
                              </button>
                              <div className="min-w-0">
                                <p
                                  className={`text-sm font-medium ${
                                    ct.completed
                                      ? 'text-sky-200/60 line-through'
                                      : 'text-white'
                                  }`}
                                >
                                  {ct.title}
                                </p>
                                {ct.notes && (
                                  <p className="mt-0.5 text-xs text-sky-100/80">
                                    {ct.notes}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 pl-8 sm:pl-0 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingCustomAlarmId(
                                    isEditing ? null : ct.id
                                  )
                                }
                                className={`no-print inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border px-2.5 py-1 text-xs transition-colors ${
                                  reminder
                                    ? reminderOverdue
                                      ? 'border-red-300/60 bg-red-950/50 font-medium text-red-100 hover:bg-red-900/60'
                                      : reminder.enabled
                                      ? 'border-white/40 bg-[#0B243D]/70 font-medium text-white hover:bg-[#0B243D]'
                                      : 'border-white/20 bg-white/5 text-sky-200/80 hover:bg-white/15'
                                    : 'border-white/25 bg-white/10 text-sky-50 hover:bg-white/20'
                                }`}
                              >
                                {reminder ? (
                                  <>
                                    {reminder.enabled ? (
                                      <Bell className="h-3 w-3 shrink-0" />
                                    ) : (
                                      <BellOff className="h-3 w-3 shrink-0" />
                                    )}
                                    <span className="font-mono tabular-nums">
                                      {formatReminderShort(
                                        reminder.dateISO,
                                        reminder.time
                                      )}
                                    </span>
                                  </>
                                ) : ct.deadlineISO ? (
                                  <>
                                    <BellPlus className="h-3 w-3 shrink-0" />
                                    <span className="font-mono tabular-nums">
                                      {ct.deadlineISO} · + alarm
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <BellPlus className="h-3 w-3 shrink-0" />
                                    <span>Datum & alarm</span>
                                  </>
                                )}
                              </button>

                              {isGoogleConnected && selectedListId && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const alarmNote = reminder
                                      ? `Alarm ingesteld: ${reminder.dateISO} om ${reminder.time}`
                                      : '';
                                    const combinedNotes = [ct.notes, alarmNote]
                                      .filter(Boolean)
                                      .join('\n');
                                    handleRequestCreateCustomGoogleTask(
                                      ct.title,
                                      reminder?.dateISO || ct.deadlineISO,
                                      combinedNotes
                                    );
                                  }}
                                  className="whitespace-nowrap text-xs font-medium text-sky-100 hover:text-white hover:underline"
                                >
                                  Naar Google Tasks
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDeleteCustomTask(ct.id)}
                                aria-label={`Verwijder ${ct.title}`}
                                className="rounded p-1 text-sky-200/80 hover:bg-red-900/50 hover:text-red-100"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          {isEditing && (
                            <TaskAlarmEditor
                              taskId={ct.id}
                              taskTitle={ct.title}
                              defaultDateISO={ct.deadlineISO || todayISO}
                              existingReminder={reminder}
                              onSave={(saved) => {
                                handleSaveReminder(saved);
                                setEditingCustomAlarmId(null);
                              }}
                              onDelete={(id) => {
                                handleDeleteReminder(id);
                                setEditingCustomAlarmId(null);
                              }}
                              onCancel={() => setEditingCustomAlarmId(null)}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'tijdlijn' && (
          <TimelineView
            tasks={DATAPUNTEN_TASKS}
            completedTasks={progress.completedTasks}
            todayISO={todayISO}
            onToggleTask={handleToggleTask}
            onSelectTaskToView={(taskId) => {
              setExpandedIds((prev) => ({ ...prev, [taskId]: true }));
              setActiveTab('takenlijst');
            }}
            onOpenInstruction={(dp) => setSelectedInstructionTask(dp)}
          />
        )}

        {activeTab === 'google-tasks' && (
          <GoogleTasksPanel
            user={user}
            isConnected={isGoogleConnected}
            isLoggingIn={isLoggingIn}
            onLogin={handleLogin}
            onLoginRedirect={handleLoginRedirect}
            onLogout={handleLogout}
            taskLists={taskLists}
            selectedListId={selectedListId}
            onSelectList={handleSelectList}
            googleTasks={googleTasks}
            isLoadingTasks={isLoadingGoogleTasks}
            isMutating={isMutatingGoogleTasks}
            error={googleError}
            onRefreshTasks={handleRefreshGoogleTasks}
            onRequestCreateBscList={handleRequestCreateBscList}
            onRequestSyncAllDatapunten={handleRequestSyncAllDatapunten}
            onRequestOneClickRollout={handleRequestOneClickRollout}
            onRequestToggleTask={handleRequestToggleGoogleTask}
            onRequestDeleteTask={handleRequestDeleteGoogleTask}
            onRequestCreateCustomTask={handleRequestCreateCustomGoogleTask}
            datapunten={DATAPUNTEN_TASKS}
            onOpenQrModal={() => setIsQrModalOpen(true)}
            onGoToChecklist={() => setActiveTab('takenlijst')}
          />
        )}
      </main>

      {/* Institutional Footer */}
      <footer className="no-print mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <CiosLogo className="h-6 w-auto" />
            <span>Profieljaar Buurtsportcoach · Overzicht Datapunten</span>
          </div>
          <span>CIOS Zuidwest-NL</span>
        </div>
      </footer>

      {/* Modals */}
      <AddTaskModal
        open={isAddModalOpen}
        isGoogleConnected={isGoogleConnected}
        hasGoogleList={Boolean(selectedListId)}
        defaultDateISO={todayISO}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddCustomTask}
      />

      <QrShareModal
        open={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />

      <InstructionModal
        task={selectedInstructionTask}
        onClose={() => setSelectedInstructionTask(null)}
      />

      <ConfirmModal
        open={confirmState.open}
        options={confirmState.options}
        isLoading={isMutatingGoogleTasks}
        progressText={confirmProgressText}
        onConfirm={executeConfirmedAction}
        onCancel={() => {
          if (!isMutatingGoogleTasks) {
            setConfirmState({ open: false, options: null, onConfirm: null });
          }
        }}
      />
    </div>
  );
}
