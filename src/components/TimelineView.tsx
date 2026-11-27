import React from 'react';
import { Check, FileText, ShieldAlert } from 'lucide-react';
import { DatapuntTask } from '../data/datapunten';

interface TimelineViewProps {
  tasks: DatapuntTask[];
  completedTasks: Record<string, boolean>;
  todayISO: string;
  onToggleTask: (taskId: string) => void;
  onSelectTaskToView: (taskId: string) => void;
  onOpenInstruction: (task: DatapuntTask) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  tasks,
  completedTasks,
  todayISO,
  onToggleTask,
  onSelectTaskToView,
  onOpenInstruction,
}) => {
  const periods = Array.from(new Set(tasks.map((t) => t.period)));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Jaarplanning & Deadlines 2026–2027
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Chronologisch overzicht van alle 14 datapunten verdeeld over vier
            stage- en profielperiodes, met directe link naar elke
            toetsinstructie.
          </p>
        </div>
        <div className="font-mono text-xs text-slate-500 tabular-nums">
          Vandaag: {todayISO}
        </div>
      </div>

      <div className="space-y-10">
        {periods.map((period) => {
          const periodTasks = tasks.filter((t) => t.period === period);
          const doneCount = periodTasks.filter(
            (t) => completedTasks[t.id]
          ).length;

          return (
            <section key={period} className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  {period}
                </h3>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {doneCount}/{periodTasks.length} afgerond
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#0B243D]/25 bg-[#125E84] text-white divide-y divide-white/15">
                {periodTasks.map((task) => {
                  const done = Boolean(completedTasks[task.id]);
                  const overdue = !done && task.deadlineISO < todayISO;

                  return (
                    <div
                      key={task.id}
                      className={`flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 transition-colors ${
                        done
                          ? 'bg-[#0E4E6E] hover:bg-[#0E4E6E]/80'
                          : 'hover:bg-white/10'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-label={`Markeer ${task.title} als ${
                            done ? 'openstaand' : 'afgerond'
                          }`}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                            done
                              ? 'border-emerald-400 bg-emerald-500 text-white'
                              : 'border-white/40 bg-white/10 hover:border-white'
                          }`}
                        >
                          {done && (
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                            <span className="font-mono text-xs text-sky-200/80 tabular-nums">
                              {String(task.order).padStart(2, '0')}.
                            </span>
                            <button
                              type="button"
                              onClick={() => onSelectTaskToView(task.id)}
                              className={`text-left text-sm font-semibold hover:text-sky-100 hover:underline ${
                                done
                                  ? 'text-sky-200/60 line-through'
                                  : 'text-white'
                              }`}
                            >
                              {task.title}
                            </button>
                            {task.isConditionalForB1K1 && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-200">
                                <ShieldAlert className="h-3.5 w-3.5" />
                                Voorwaardelijk voor B1K1
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 pl-7 text-xs text-sky-100/80">
                            {task.assessor} · {task.context} ·{' '}
                            <span className="tabular-nums">
                              {task.subtasks.length} actiepunten
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 pl-9 sm:pl-0 shrink-0">
                        {task.instructionUrl && (
                          <button
                            type="button"
                            onClick={() => onOpenInstruction(task)}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Toetsinstructie
                          </button>
                        )}

                        <div className="text-right min-w-[92px]">
                          <div
                            className={`font-mono text-xs tabular-nums ${
                              done
                                ? 'text-sky-200/60'
                                : overdue
                                ? 'font-medium text-red-200'
                                : 'text-sky-50'
                            }`}
                          >
                            {task.deadlineLabel}
                          </div>
                          <div className="mt-0.5 text-xs text-sky-200/80">
                            {done
                              ? 'Afgerond'
                              : overdue
                              ? 'Verstreken'
                              : 'Gepland'}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
