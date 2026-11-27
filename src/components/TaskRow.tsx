import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  BellPlus,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Plus,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { DatapuntTask, SubtaskItem } from '../data/datapunten';
import { GoogleTask } from '../lib/googleTasks';
import {
  TaskReminder,
  formatReminderShort,
  getBrowserNotificationState,
  isReminderOverdue,
  requestBrowserNotificationPermission,
} from '../lib/alarms';
import { TaskAlarmEditor } from './TaskAlarmEditor';

export interface CustomSubtask extends SubtaskItem {
  isCustom?: boolean;
}

interface TaskRowProps {
  task: DatapuntTask;
  isCompleted: boolean;
  completedSubtasks: Record<string, boolean>;
  customSubtasks: CustomSubtask[];
  todayISO: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleTask: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddCustomSubtask: (
    taskId: string,
    title: string,
    reminder?: { dateISO: string; time: string; enabled: boolean }
  ) => void;
  onDeleteCustomSubtask: (taskId: string, subtaskId: string) => void;
  reminders: Record<string, TaskReminder>;
  onSaveReminder: (reminder: TaskReminder) => void;
  onDeleteReminder: (taskId: string) => void;
  onOpenInstruction: (task: DatapuntTask) => void;
  isGoogleConnected: boolean;
  matchedGoogleTask?: GoogleTask;
  onPushToGoogleTasks: (task: DatapuntTask) => void;
  onToggleGoogleTaskStatus?: (googleTask: GoogleTask) => void;
}

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  isCompleted,
  completedSubtasks,
  customSubtasks,
  todayISO,
  isExpanded,
  onToggleExpand,
  onToggleTask,
  onToggleSubtask,
  onAddCustomSubtask,
  onDeleteCustomSubtask,
  reminders,
  onSaveReminder,
  onDeleteReminder,
  onOpenInstruction,
  isGoogleConnected,
  matchedGoogleTask,
  onPushToGoogleTasks,
  onToggleGoogleTaskStatus,
}) => {
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newSubtaskDate, setNewSubtaskDate] = useState('');
  const [newSubtaskTime, setNewSubtaskTime] = useState('09:00');
  const [newSubtaskAlarm, setNewSubtaskAlarm] = useState(true);
  const [editingAlarmSubtaskId, setEditingAlarmSubtaskId] = useState<
    string | null
  >(null);

  const allSubtasks: CustomSubtask[] = [...task.subtasks, ...customSubtasks];
  const doneSubtaskCount = allSubtasks.filter(
    (s) => completedSubtasks[s.id]
  ).length;

  const isOverdue = !isCompleted && task.deadlineISO < todayISO;

  const daysUntil = Math.ceil(
    (new Date(`${task.deadlineISO}T00:00:00`).getTime() -
      new Date(`${todayISO}T00:00:00`).getTime()) /
      (1000 * 60 * 60 * 24)
  );
  const isUpcomingSoon = !isCompleted && !isOverdue && daysUntil <= 21;

  const handleAddSubtaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;

    if (
      newSubtaskDate &&
      newSubtaskAlarm &&
      getBrowserNotificationState() === 'default'
    ) {
      await requestBrowserNotificationPermission();
    }

    onAddCustomSubtask(
      task.id,
      trimmed,
      newSubtaskDate
        ? {
            dateISO: newSubtaskDate,
            time: newSubtaskTime || '09:00',
            enabled: newSubtaskAlarm,
          }
        : undefined
    );
    setNewSubtaskTitle('');
    setNewSubtaskDate('');
    setNewSubtaskTime('09:00');
    setNewSubtaskAlarm(true);
  };

  return (
    <div
      className={`border-b border-white/15 last:border-b-0 transition-colors ${
        isCompleted ? 'bg-[#0E4E6E]' : 'bg-[#125E84]'
      }`}
    >
      {/* Main Compact Row */}
      <div className="flex items-start gap-3.5 px-5 py-3.5 hover:bg-white/10 transition-colors sm:items-center">
        <button
          type="button"
          onClick={() => onToggleTask(task.id)}
          aria-label={`Markeer ${task.title} als ${
            isCompleted ? 'niet afgerond' : 'afgerond'
          }`}
          className={`mt-0.5 sm:mt-0 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            isCompleted
              ? 'border-emerald-400 bg-emerald-500 text-white'
              : 'border-white/40 bg-white/10 hover:border-white'
          }`}
        >
          {isCompleted && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
        </button>

        {/* Expandable Summary Click Area */}
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex min-w-0 flex-1 flex-col gap-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-row sm:items-center sm:justify-between sm:gap-4"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-medium text-sky-200/80 tabular-nums shrink-0">
                {String(task.order).padStart(2, '0')}.
              </span>
              <span
                className={`text-sm font-semibold leading-snug ${
                  isCompleted
                    ? 'text-sky-200/60 line-through'
                    : 'text-white'
                }`}
              >
                {task.title}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-7 text-xs text-sky-100/80">
              <span>{task.assessor}</span>
              <span aria-hidden="true">·</span>
              <span>{task.context}</span>
              {task.isConditionalForB1K1 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-amber-200">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                    Voorwaardelijk B1K1
                  </span>
                </>
              )}
              {matchedGoogleTask && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-sky-100">
                    In Google Tasks (
                    {matchedGoogleTask.status === 'completed'
                      ? 'afgerond'
                      : 'open'}
                    )
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right Metadata & Counters */}
          <div className="flex items-center gap-4 pl-7 sm:pl-0 shrink-0">
            <span className="font-mono text-xs text-sky-100/85 tabular-nums whitespace-nowrap">
              {doneSubtaskCount}/{allSubtasks.length} stappen
            </span>

            <div className="flex items-center gap-1.5 whitespace-nowrap">
              {isOverdue && (
                <AlertCircle
                  className="h-3.5 w-3.5 text-red-200 shrink-0"
                  aria-hidden="true"
                />
              )}
              {isUpcomingSoon && (
                <Clock
                  className="h-3.5 w-3.5 text-amber-200 shrink-0"
                  aria-hidden="true"
                />
              )}
              <span
                className={`font-mono text-xs tabular-nums ${
                  isCompleted
                    ? 'text-sky-200/60'
                    : isOverdue
                    ? 'font-medium text-red-200'
                    : isUpcomingSoon
                    ? 'font-medium text-amber-200'
                    : 'text-sky-50'
                }`}
              >
                {task.deadlineLabel}
              </span>
            </div>

            <span className="text-sky-200">
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </span>
          </div>
        </button>

        {/* Direct Link to Toetsinstructie on the row */}
        {task.instructionUrl && (
          <button
            type="button"
            onClick={() => onOpenInstruction(task)}
            title={task.instructionLabel ?? `Toetsinstructie ${task.title}`}
            className="no-print hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" />
            Instructie
          </button>
        )}
      </div>

      {/* Expanded Detail Section */}
      {isExpanded && (
        <div className="border-t border-white/15 bg-[#0B243D]/35 px-5 py-5 pl-12 text-white">
          <div className="max-w-3xl space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-sky-100/80">
                  {task.period} · Pagina {task.pageRef} van overzicht
                  {task.deadlineTime ? ` · Inleveren voor ${task.deadlineTime}` : ''}
                </span>
                {isOverdue && (
                  <span className="text-xs font-medium text-red-200">
                    Deadline verstreken ({Math.abs(daysUntil)} dagen geleden)
                  </span>
                )}
                {isUpcomingSoon && (
                  <span className="text-xs font-medium text-amber-200">
                    Nog {daysUntil} {daysUntil === 1 ? 'dag' : 'dagen'} tot deadline
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-sky-50/95">
                {task.description}
              </p>

              {task.prerequisiteNote && (
                <p className="text-xs font-medium text-amber-200">
                  Let op: {task.prerequisiteNote}
                </p>
              )}
            </div>

            {/* Direct Toetsinstructie Links */}
            <div className="border-t border-white/15 pt-4">
              <h4 className="text-xs font-semibold text-white">
                Toetsinstructie & Beoordelingsrubric
              </h4>
              {task.instructionUrl ? (
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenInstruction(task)}
                    className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#0B243D] transition-colors hover:bg-sky-50"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {task.instructionLabel ?? 'Toetsinstructie openen'}
                  </button>
                  <a
                    href={task.instructionUrl}
                    download
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
                  >
                    <Download className="h-3.5 w-3.5 text-sky-100" />
                    Download PDF
                  </a>
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-sky-100/80">
                  {task.instructionNote ??
                    'Instructie en format via stagebegeleider / Cumlaude.'}
                </p>
              )}
            </div>

            {task.themes && task.themes.length > 0 && (
              <div className="border-t border-white/15 pt-4">
                <h4 className="text-xs font-semibold text-white">
                  Behandelde thema’s voor deze defense
                </h4>
                <ul className="mt-2 space-y-1 text-sm text-sky-50/90">
                  {task.themes.map((theme) => (
                    <li key={theme} className="flex items-center gap-2">
                      <span className="text-sky-200/70" aria-hidden="true">
                        –
                      </span>
                      <span>{theme}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Rubric Assessment Criteria */}
            {task.rubricCriteria.length > 0 && (
              <div className="border-t border-white/15 pt-4">
                <h4 className="text-xs font-semibold text-white">
                  Waarop je beoordeeld wordt (Rubric-eisen)
                </h4>
                <dl className="mt-2.5 divide-y divide-white/15 border-y border-white/15 bg-[#125E84]/80">
                  {task.rubricCriteria.map((criterion) => (
                    <div
                      key={criterion.area}
                      className="grid gap-1 px-3.5 py-2.5 sm:grid-cols-[200px_1fr] sm:gap-4"
                    >
                      <dt className="text-xs font-semibold text-white">
                        {criterion.area}
                      </dt>
                      <dd className="text-xs leading-relaxed text-sky-50/90">
                        {criterion.target}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Actionable Checklist */}
            <div className="border-t border-white/15 pt-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold text-white">
                  Checklist / In te leveren onderdelen
                </h4>
                <span className="font-mono text-xs text-sky-100/80 tabular-nums">
                  {doneSubtaskCount} van {allSubtasks.length} voltooid
                </span>
              </div>

              <ul className="mt-3 divide-y divide-white/15 border-y border-white/15 bg-[#125E84]/80">
                {allSubtasks.map((sub) => {
                  const subDone = Boolean(completedSubtasks[sub.id]);
                  const reminder = reminders[sub.id];
                  const isEditingAlarm = editingAlarmSubtaskId === sub.id;
                  const reminderOverdue =
                    !subDone && reminder ? isReminderOverdue(reminder) : false;

                  return (
                    <li key={sub.id} className="transition-colors">
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 hover:bg-white/10">
                        <label className="flex min-w-[200px] flex-1 cursor-pointer items-start gap-3">
                          <input
                            type="checkbox"
                            checked={subDone}
                            onChange={() => onToggleSubtask(task.id, sub.id)}
                            className="mt-0.5 h-4 w-4 rounded border-white/40 text-[#2793DD] focus:ring-white"
                          />
                          <span
                            className={`text-sm leading-snug ${
                              subDone
                                ? 'text-sky-200/50 line-through'
                                : 'text-white'
                            }`}
                          >
                            {sub.title}
                          </span>
                        </label>

                        <div className="no-print flex items-center gap-1.5 pl-7 sm:pl-0 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingAlarmSubtaskId(
                                isEditingAlarm ? null : sub.id
                              )
                            }
                            title={
                              reminder
                                ? 'Datum & alarm wijzigen'
                                : 'Datum en alarm toevoegen aan deze taak'
                            }
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border px-2 py-1 text-xs transition-colors ${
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
                            ) : (
                              <>
                                <BellPlus className="h-3 w-3 shrink-0" />
                                <span>Datum & alarm</span>
                              </>
                            )}
                          </button>

                          {sub.isCustom && (
                            <button
                              type="button"
                              onClick={() =>
                                onDeleteCustomSubtask(task.id, sub.id)
                              }
                              aria-label={`Verwijder eigen taak ${sub.title}`}
                              className="rounded p-1 text-sky-200/80 transition-colors hover:bg-red-900/50 hover:text-red-100 shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {isEditingAlarm && (
                        <TaskAlarmEditor
                          taskId={sub.id}
                          taskTitle={sub.title}
                          parentTitle={task.title}
                          defaultDateISO={todayISO || task.deadlineISO}
                          existingReminder={reminder}
                          onSave={(saved) => {
                            onSaveReminder(saved);
                            setEditingAlarmSubtaskId(null);
                          }}
                          onDelete={(id) => {
                            onDeleteReminder(id);
                            setEditingAlarmSubtaskId(null);
                          }}
                          onCancel={() => setEditingAlarmSubtaskId(null)}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* Add Custom Subtask with optional Date & Alarm */}
              <form
                onSubmit={handleAddSubtaskSubmit}
                className="no-print mt-3 space-y-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    placeholder="Zelf een taak of voorbereidingsstap onder dit datapunt toevoegen..."
                    className="min-w-[220px] flex-1 rounded-lg border border-white/25 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2793DD] focus:outline-none"
                  />
                  <input
                    type="date"
                    aria-label="Datum voor nieuwe taak"
                    value={newSubtaskDate}
                    onChange={(e) => setNewSubtaskDate(e.target.value)}
                    className="rounded-lg border border-white/25 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2793DD] focus:outline-none"
                  />
                  {newSubtaskDate && (
                    <>
                      <input
                        type="time"
                        aria-label="Alarmtijd voor nieuwe taak"
                        value={newSubtaskTime}
                        onChange={(e) => setNewSubtaskTime(e.target.value)}
                        className="rounded-lg border border-white/25 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2793DD] focus:outline-none"
                      />
                      <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs text-white hover:bg-white/15">
                        <input
                          type="checkbox"
                          checked={newSubtaskAlarm}
                          onChange={(e) => setNewSubtaskAlarm(e.target.checked)}
                          className="h-3.5 w-3.5 rounded border-white/40 text-[#2793DD] focus:ring-white"
                        />
                        <Bell className="h-3.5 w-3.5 text-sky-200" />
                        <span>Alarm</span>
                      </label>
                    </>
                  )}
                  <button
                    type="submit"
                    disabled={!newSubtaskTitle.trim()}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#0B243D] transition-colors hover:bg-sky-50 disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Taak toevoegen
                  </button>
                </div>
              </form>
            </div>

            {/* Google Tasks Integration Actions for this Datapunt */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
              {isGoogleConnected ? (
                matchedGoogleTask ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs text-sky-100">
                      Gekoppeld aan Google Tasks ({matchedGoogleTask.title})
                    </span>
                    {onToggleGoogleTaskStatus && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleGoogleTaskStatus(matchedGoogleTask)
                        }
                        className="whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
                      >
                        {matchedGoogleTask.status === 'completed'
                          ? 'Heropen in Google Tasks'
                          : 'Afronden in Google Tasks'}
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onPushToGoogleTasks(task)}
                    className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B243D] transition-colors hover:bg-sky-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Toevoegen aan Google Tasks
                  </button>
                )
              ) : (
                <span className="text-xs text-sky-100/80">
                  Log in met Google om dit datapunt naar Google Tasks te sturen.
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
