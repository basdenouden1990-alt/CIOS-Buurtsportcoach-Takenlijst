import React, { useState } from 'react';
import { Bell, CalendarPlus, Trash2 } from 'lucide-react';
import {
  TaskReminder,
  downloadTaskAlarmIcs,
  getBrowserNotificationState,
  requestBrowserNotificationPermission,
} from '../lib/alarms';

interface TaskAlarmEditorProps {
  taskId: string;
  taskTitle: string;
  parentTitle?: string;
  defaultDateISO: string;
  existingReminder?: TaskReminder;
  onSave: (reminder: TaskReminder) => void;
  onDelete?: (taskId: string) => void;
  onCancel: () => void;
}

export const TaskAlarmEditor: React.FC<TaskAlarmEditorProps> = ({
  taskId,
  taskTitle,
  parentTitle,
  defaultDateISO,
  existingReminder,
  onSave,
  onDelete,
  onCancel,
}) => {
  const [dateISO, setDateISO] = useState(
    existingReminder?.dateISO || defaultDateISO || ''
  );
  const [time, setTime] = useState(existingReminder?.time || '09:00');
  const [enabled, setEnabled] = useState(
    existingReminder ? existingReminder.enabled : true
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateISO) return;

    if (enabled && getBrowserNotificationState() === 'default') {
      await requestBrowserNotificationPermission();
    }

    onSave({
      taskId,
      taskTitle,
      parentTitle,
      dateISO,
      time: time || '09:00',
      enabled,
      // Reset triggeredAt when the user edits the date/time or re-enables
      triggeredAt: undefined,
    });
  };

  const handleDownloadIcs = () => {
    if (!dateISO) return;
    downloadTaskAlarmIcs({
      taskId,
      taskTitle,
      parentTitle,
      dateISO,
      time: time || '09:00',
      enabled,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="no-print border-t border-white/15 bg-[#0B243D]/45 px-3.5 py-3 text-white"
    >
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor={`alarm-date-${taskId}`}
            className="block text-[11px] font-semibold text-sky-100"
          >
            Datum
          </label>
          <input
            id={`alarm-date-${taskId}`}
            type="date"
            required
            value={dateISO}
            onChange={(e) => setDateISO(e.target.value)}
            className="mt-1 rounded-md border border-white/25 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2793DD] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`alarm-time-${taskId}`}
            className="block text-[11px] font-semibold text-sky-100"
          >
            Alarmtijd
          </label>
          <input
            id={`alarm-time-${taskId}`}
            type="time"
            required={enabled}
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="mt-1 rounded-md border border-white/25 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-[#2793DD] focus:outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-md border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs text-white hover:bg-white/15">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-white/40 text-[#2793DD] focus:ring-[#2793DD]"
          />
          <Bell className="h-3.5 w-3.5 text-sky-200" />
          <span>Alarm aan</span>
        </label>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {dateISO && (
            <button
              type="button"
              onClick={handleDownloadIcs}
              title="Zet deze datum en het alarm ook in je telefoon- of schoolagenda (.ics)"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-sky-200" />
              Agenda (.ics)
            </button>
          )}

          {existingReminder && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(taskId)}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-red-300/40 bg-red-950/40 px-2.5 py-1.5 text-xs font-medium text-red-100 transition-colors hover:bg-red-900/60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Wissen
            </button>
          )}

          <button
            type="button"
            onClick={onCancel}
            className="whitespace-nowrap shrink-0 rounded-md border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-sky-50 transition-colors hover:bg-white/20"
          >
            Annuleren
          </button>

          <button
            type="submit"
            disabled={!dateISO}
            className="whitespace-nowrap shrink-0 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#0B243D] transition-colors hover:bg-sky-50 disabled:opacity-50"
          >
            Opslaan
          </button>
        </div>
      </div>
    </form>
  );
};
