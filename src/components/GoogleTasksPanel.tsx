import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  FolderPlus,
  ListTodo,
  LogOut,
  Plus,
  QrCode,
  RefreshCw,
  Rocket,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { DatapuntTask } from '../data/datapunten';
import {
  GoogleTask,
  GoogleTaskList,
  buildGoogleTaskTitle,
} from '../lib/googleTasks';
import { GoogleSignInButton } from './GoogleSignInButton';

interface GoogleTasksPanelProps {
  user: User | null;
  isConnected: boolean;
  isLoggingIn: boolean;
  onLogin: () => void;
  onLoginRedirect: () => void;
  onLogout: () => void;
  taskLists: GoogleTaskList[];
  selectedListId: string;
  onSelectList: (listId: string) => void;
  googleTasks: GoogleTask[];
  isLoadingTasks: boolean;
  isMutating: boolean;
  error: string | null;
  onRefreshTasks: () => void;
  onRequestCreateBscList: () => void;
  onRequestSyncAllDatapunten: (includeSubtasks: boolean) => void;
  onRequestOneClickRollout: (includeSubtasks: boolean) => void;
  onRequestToggleTask: (task: GoogleTask) => void;
  onRequestDeleteTask: (task: GoogleTask) => void;
  onRequestCreateCustomTask: (
    title: string,
    dueISO: string,
    notes: string
  ) => void;
  datapunten: DatapuntTask[];
  onOpenQrModal?: () => void;
  onGoToChecklist?: () => void;
}

export const GoogleTasksPanel: React.FC<GoogleTasksPanelProps> = ({
  user,
  isConnected,
  isLoggingIn,
  onLogin,
  onLoginRedirect,
  onLogout,
  taskLists,
  selectedListId,
  onSelectList,
  googleTasks,
  isLoadingTasks,
  isMutating,
  error,
  onRefreshTasks,
  onRequestCreateBscList,
  onRequestSyncAllDatapunten,
  onRequestOneClickRollout,
  onRequestToggleTask,
  onRequestDeleteTask,
  onRequestCreateCustomTask,
  datapunten,
  onOpenQrModal,
  onGoToChecklist,
}) => {
  const [includeSubtasks, setIncludeSubtasks] = useState(true);
  const [customTitle, setCustomTitle] = useState('');
  const [customDue, setCustomDue] = useState('');
  const [customNotes, setCustomNotes] = useState('');

  if (!isConnected) {
    return (
      <div className="rounded-xl border border-[#0B243D]/25 bg-[#125E84] p-6 text-white sm:p-8">
        <div className="max-w-2xl space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white">
              <ListTodo className="h-5 w-5" />
            </div>
            {onOpenQrModal && (
              <button
                type="button"
                onClick={onOpenQrModal}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <QrCode className="h-3.5 w-3.5" />
                QR-code voor studenten
              </button>
            )}
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white">
              Takenlijst uitrollen in Google Tasks
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-sky-50/90">
              Log in met je eigen Google-account om alle 14 datapunten van het
              profieljaar Buurtsportcoach (inclusief deadlines, rubric-eisen en
              subtaken) direct in jouw Google Tasks-app te zetten.
            </p>
          </div>

          <ol className="space-y-1.5 border-y border-white/15 py-4 text-xs text-sky-50">
            <li>
              <span className="font-mono font-semibold text-sky-200">1.</span>{' '}
              Klik hieronder op <strong>Inloggen met Google</strong> en geef
              toestemming voor Google Tasks.
            </li>
            <li>
              <span className="font-mono font-semibold text-sky-200">2.</span>{' '}
              Klik op <strong>Rol takenlijst uit naar Google Tasks</strong>: er
              wordt direct een overzichtelijke lijst aangemaakt met alle 14
              datapunten.
            </li>
            <li>
              <span className="font-mono font-semibold text-sky-200">3.</span>{' '}
              Open de Google Tasks-app op je telefoon of in Gmail/Agenda om je
              deadlines af te vinken.
            </li>
          </ol>

          {error && (
            <div className="rounded-lg border border-red-300/40 bg-red-950/40 px-4 py-3 text-sm text-red-100">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <GoogleSignInButton
              onClick={onLogin}
              disabled={isLoggingIn}
              label={isLoggingIn ? 'Bezig met inloggen...' : 'Inloggen met Google'}
            />
            <button
              type="button"
              onClick={onLoginRedirect}
              disabled={isLoggingIn}
              className="rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-medium text-sky-50 transition-colors hover:bg-white/20 disabled:opacity-50"
            >
              Pop-up geblokkeerd? Login via omleiding
            </button>
          </div>

          {onGoToChecklist && (
            <div className="border-t border-white/15 pt-4 text-xs text-sky-100/90">
              Liever zonder Google-login werken?{' '}
              <button
                type="button"
                onClick={onGoToChecklist}
                className="font-semibold text-white underline underline-offset-2 hover:text-sky-200"
              >
                Open jouw persoonlijke takenlijst direct op de site
              </button>{' '}
              (voortgang, eigen taken en alarmen worden los van anderen op jouw
              apparaat opgeslagen).
            </div>
          )}
        </div>
      </div>
    );
  }

  // Group Google Tasks into top-level and child subtasks
  const topLevelTasks = googleTasks.filter((t) => !t.parent);
  const subtasksByParent = googleTasks.reduce<Record<string, GoogleTask[]>>(
    (acc, task) => {
      if (task.parent) {
        if (!acc[task.parent]) acc[task.parent] = [];
        acc[task.parent].push(task);
      }
      return acc;
    },
    {}
  );

  const existingTitlesLower = new Set(
    topLevelTasks.map((t) => t.title.trim().toLowerCase())
  );
  const missingDatapuntenCount = datapunten.filter(
    (dp) =>
      !existingTitlesLower.has(buildGoogleTaskTitle(dp).toLowerCase()) &&
      !existingTitlesLower.has(dp.title.toLowerCase())
  ).length;

  const dedicatedList = taskLists.find((l) =>
    l.title.toLowerCase().includes('buurtsportcoach')
  );
  const isDedicatedListSelected = dedicatedList?.id === selectedListId;
  const isFullyRolledOut =
    isDedicatedListSelected && missingDatapuntenCount === 0;

  const handleAddCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onRequestCreateCustomTask(
      customTitle.trim(),
      customDue,
      customNotes.trim()
    );
    setCustomTitle('');
    setCustomDue('');
    setCustomNotes('');
  };

  return (
    <div className="space-y-6">
      {/* 1-Click Student Rollout Card */}
      <div className="rounded-xl border border-[#0B243D]/25 bg-[#125E84] p-6 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/15 pb-5">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-white">
              {isFullyRolledOut
                ? 'Takenlijst is uitgerold in jouw Google Tasks'
                : 'Stap 2: Rol alle 14 datapunten uit in Google Tasks'}
            </h2>
            <p className="text-sm text-sky-100/90">
              Verbonden als{' '}
              <span className="font-medium text-white">
                {user?.email ?? user?.displayName ?? 'Google-gebruiker'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenQrModal && (
              <button
                type="button"
                onClick={onOpenQrModal}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <QrCode className="h-3.5 w-3.5" />
                QR-code
              </button>
            )}
            <button
              type="button"
              onClick={onRefreshTasks}
              disabled={isLoadingTasks || isMutating}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoadingTasks ? 'animate-spin' : ''}`}
              />
              Vernieuwen
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Uitloggen
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-300/40 bg-red-950/40 px-4 py-3 text-sm text-red-100">
            {error}
          </div>
        )}

        {/* Highlighted 1-Click Rollout Action */}
        <div className="mt-5 rounded-xl border border-white/20 bg-[#0B243D]/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-xl space-y-1.5">
              <div className="flex items-center gap-2">
                {isFullyRolledOut ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <Rocket className="h-5 w-5 shrink-0 text-sky-300" />
                )}
                <h3 className="text-sm font-semibold text-white">
                  {dedicatedList
                    ? `Lijst "${dedicatedList.title}"`
                    : 'Nieuwe lijst “Datapunten Buurtsportcoach 2026-2027” aanmaken & vullen'}
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-sky-100/90">
                {isFullyRolledOut
                  ? 'Alle 14 datapunten staan klaar in je aparte Buurtsportcoach-lijst. Open de Google Tasks-app op je telefoon om ze te bekijken en meldingen in te stellen.'
                  : 'Met één klik maken we een aparte lijst in jouw Google Tasks aan (zodat je privétaken apart blijven) en zetten alle 14 datapunten met deadlines en instructielinks erin.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isFullyRolledOut && (
                <button
                  type="button"
                  onClick={() => onRequestOneClickRollout(includeSubtasks)}
                  disabled={isMutating || isLoadingTasks}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#0B243D] shadow-xs transition-colors hover:bg-sky-50 disabled:opacity-50"
                >
                  <Rocket className="h-4 w-4 text-[#125E84]" />
                  {dedicatedList
                    ? `Ontbrekende datapunten uitrollen (${missingDatapuntenCount})`
                    : 'Rol alle 14 datapunten uit naar Google Tasks'}
                </button>
              )}
              <a
                href="https://tasks.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Google Tasks
              </a>
            </div>
          </div>

          <label className="mt-3.5 flex cursor-pointer items-center gap-2 text-xs text-sky-100/90">
            <input
              type="checkbox"
              checked={includeSubtasks}
              onChange={(e) => setIncludeSubtasks(e.target.checked)}
              className="h-4 w-4 rounded border-white/40 text-[#2793DD] focus:ring-white"
            />
            <span>
              Inleveronderdelen ook als subtaken in Google Tasks aanmaken
            </span>
          </label>
        </div>

        {/* Manual List Selector + Push into Custom Existing List */}
        <div className="mt-5 grid gap-6 border-t border-white/15 pt-5 lg:grid-cols-2">
          <div className="space-y-2.5">
            <label
              htmlFor="google-task-list-select"
              className="block text-xs font-semibold text-sky-50"
            >
              Of kies een andere Google Tasks-lijst
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                id="google-task-list-select"
                value={selectedListId}
                onChange={(e) => onSelectList(e.target.value)}
                disabled={isLoadingTasks || isMutating}
                className="min-w-[200px] flex-1 rounded-lg border border-white/25 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2793DD] focus:outline-none"
              >
                {taskLists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={onRequestCreateBscList}
                disabled={isMutating}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20 disabled:opacity-50"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                Losse lijst aanmaken
              </button>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-white/15 pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sky-50">
                Status in geselecteerde lijst
              </span>
              <span className="font-mono text-xs text-sky-100/80 tabular-nums">
                {datapunten.length - missingDatapuntenCount}/{datapunten.length}{' '}
                aanwezig
              </span>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onRequestSyncAllDatapunten(includeSubtasks)}
                disabled={
                  !selectedListId || missingDatapuntenCount === 0 || isMutating
                }
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20 disabled:opacity-50"
              >
                <UploadCloud className="h-4 w-4" />
                {missingDatapuntenCount === 0
                  ? 'Alle 14 datapunten staan in deze lijst'
                  : `${missingDatapuntenCount} datapunten toevoegen aan gekozen lijst`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add Custom Task Directly to Google Tasks */}
      <form
        onSubmit={handleAddCustomSubmit}
        className="rounded-xl border border-[#0B243D]/25 bg-[#125E84] p-5 text-white"
      >
        <h3 className="text-sm font-semibold text-white">
          Losse taak toevoegen aan Google Tasks
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_170px_auto]">
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="Titel van de taak (bijv. BPV-overleg voorbereiden)"
            className="rounded-lg border border-white/25 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2793DD] focus:outline-none"
          />
          <input
            type="date"
            value={customDue}
            onChange={(e) => setCustomDue(e.target.value)}
            aria-label="Deadline"
            className="rounded-lg border border-white/25 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#2793DD] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!customTitle.trim() || !selectedListId || isMutating}
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#0B243D] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0B243D]/90 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Taak aanmaken
          </button>
        </div>
        <input
          type="text"
          value={customNotes}
          onChange={(e) => setCustomNotes(e.target.value)}
          placeholder="Optionele toelichting of notitie..."
          className="mt-2.5 w-full rounded-lg border border-white/25 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2793DD] focus:outline-none"
        />
      </form>

      {/* Live Google Tasks List */}
      <div className="overflow-hidden rounded-xl border border-[#0B243D]/25 bg-[#125E84] text-white">
        <div className="flex items-center justify-between border-b border-white/15 bg-[#0B243D]/30 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-white">
            Taken in Google Tasks
          </h3>
          <span className="font-mono text-xs text-sky-100/80 tabular-nums">
            {topLevelTasks.length} hoofdtaken
          </span>
        </div>

        {isLoadingTasks ? (
          <div className="divide-y divide-white/15">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <div className="h-4 w-64 animate-pulse rounded bg-white/15" />
                <div className="h-4 w-24 animate-pulse rounded bg-white/15" />
              </div>
            ))}
          </div>
        ) : topLevelTasks.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-sky-50">
              Deze Google Tasks-lijst bevat nog geen taken.
            </p>
            <p className="mt-1 text-xs text-sky-200/80">
              Gebruik de knop hierboven om alle 14 datapunten in één keer toe te
              voegen.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/15">
            {topLevelTasks.map((gTask) => {
              const isDone = gTask.status === 'completed';
              const childTasks = subtasksByParent[gTask.id] ?? [];
              const dueDisplay = gTask.due ? gTask.due.slice(0, 10) : null;

              return (
                <div key={gTask.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onRequestToggleTask(gTask)}
                        disabled={isMutating}
                        aria-label={`Markeer ${gTask.title} in Google Tasks als ${
                          isDone ? 'openstaand' : 'afgerond'
                        }`}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          isDone
                            ? 'border-emerald-400 bg-emerald-500 text-white'
                            : 'border-white/40 bg-white/10 hover:border-white'
                        }`}
                      >
                        {isDone && (
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            isDone
                              ? 'text-sky-200/60 line-through'
                              : 'text-white'
                          }`}
                        >
                          {gTask.title}
                        </p>
                        {gTask.notes && (
                          <p className="mt-1 line-clamp-2 whitespace-pre-line text-xs text-sky-100/80">
                            {gTask.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {dueDisplay && (
                        <span className="font-mono text-xs text-sky-100/85 tabular-nums">
                          {dueDisplay}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onRequestDeleteTask(gTask)}
                        disabled={isMutating}
                        aria-label={`Verwijder ${gTask.title} uit Google Tasks`}
                        className="rounded p-1.5 text-sky-200/80 transition-colors hover:bg-red-900/50 hover:text-red-100 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {childTasks.length > 0 && (
                    <ul className="mt-2.5 ml-8 space-y-1.5 border-t border-white/15 pt-2.5">
                      {childTasks.map((sub) => {
                        const subDone = sub.status === 'completed';
                        return (
                          <li
                            key={sub.id}
                            className="flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => onRequestToggleTask(sub)}
                                disabled={isMutating}
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                  subDone
                                    ? 'border-emerald-400 bg-emerald-500 text-white'
                                    : 'border-white/40 bg-white/10 hover:border-white'
                                }`}
                              >
                                {subDone && (
                                  <Check className="h-3 w-3 stroke-[2.5]" />
                                )}
                              </button>
                              <span
                                className={
                                  subDone
                                    ? 'text-sky-200/60 line-through'
                                    : 'text-sky-50'
                                }
                              >
                                {sub.title}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRequestDeleteTask(sub)}
                              disabled={isMutating}
                              aria-label={`Verwijder subtaak ${sub.title}`}
                              className="rounded p-1 text-sky-200/80 transition-colors hover:bg-red-900/50 hover:text-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
