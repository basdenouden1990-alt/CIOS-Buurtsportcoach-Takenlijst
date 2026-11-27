import React, { useState } from 'react';
import { Bell, X } from 'lucide-react';
import { DATAPUNTEN_TASKS } from '../data/datapunten';
import {
  getBrowserNotificationState,
  requestBrowserNotificationPermission,
} from '../lib/alarms';

export interface CustomUserTask {
  id: string;
  title: string;
  deadlineISO: string;
  notes: string;
  completed: boolean;
}

export interface AddTaskFormData {
  title: string;
  datapuntId: string; // '' for standalone task, or datapunt id
  deadlineISO: string;
  alarmTime: string;
  alarmEnabled: boolean;
  notes: string;
  syncToGoogleTasks: boolean;
}

interface AddTaskModalProps {
  open: boolean;
  isGoogleConnected: boolean;
  hasGoogleList: boolean;
  defaultDatapuntId?: string;
  defaultDateISO: string;
  onClose: () => void;
  onAdd: (data: AddTaskFormData) => void;
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  open,
  isGoogleConnected,
  hasGoogleList,
  defaultDatapuntId = '',
  defaultDateISO,
  onClose,
  onAdd,
}) => {
  const [title, setTitle] = useState('');
  const [datapuntId, setDatapuntId] = useState(defaultDatapuntId);
  const [deadlineISO, setDeadlineISO] = useState(defaultDateISO);
  const [alarmTime, setAlarmTime] = useState('09:00');
  const [alarmEnabled, setAlarmEnabled] = useState(true);
  const [notes, setNotes] = useState('');
  const [syncToGoogleTasks, setSyncToGoogleTasks] = useState(false);

  if (!open) return null;

  const handleDatapuntChange = (newId: string) => {
    setDatapuntId(newId);
    const dp = DATAPUNTEN_TASKS.find((d) => d.id === newId);
    if (dp) {
      setDeadlineISO(dp.deadlineISO);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (
      deadlineISO &&
      alarmEnabled &&
      getBrowserNotificationState() === 'default'
    ) {
      await requestBrowserNotificationPermission();
    }

    onAdd({
      title: title.trim(),
      datapuntId,
      deadlineISO,
      alarmTime: alarmTime || '09:00',
      alarmEnabled: Boolean(deadlineISO && alarmEnabled),
      notes: notes.trim(),
      syncToGoogleTasks: isGoogleConnected && hasGoogleList && syncToGoogleTasks,
    });
    setTitle('');
    setDatapuntId('');
    setDeadlineISO(defaultDateISO);
    setAlarmTime('09:00');
    setAlarmEnabled(true);
    setNotes('');
    setSyncToGoogleTasks(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-task-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2
            id="add-task-title"
            className="text-base font-semibold text-slate-900"
          >
            Nieuwe taak toevoegen
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluiten"
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="custom-task-title"
              className="block text-xs font-semibold text-slate-700"
            >
              Wat moet je doen?
            </label>
            <input
              id="custom-task-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Bijv. Rubric uitprinten voor stagebegeleider"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#125E84] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="custom-task-datapunt"
              className="block text-xs font-semibold text-slate-700"
            >
              Koppelen aan datapunt (optioneel)
            </label>
            <select
              id="custom-task-datapunt"
              value={datapuntId}
              onChange={(e) => handleDatapuntChange(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#125E84] focus:outline-none"
            >
              <option value="">Algemene eigen taak (los van datapunt)</option>
              {DATAPUNTEN_TASKS.map((dp) => (
                <option key={dp.id} value={dp.id}>
                  {String(dp.order).padStart(2, '0')}. {dp.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="custom-task-date"
                className="block text-xs font-semibold text-slate-700"
              >
                Datum (optioneel)
              </label>
              <input
                id="custom-task-date"
                type="date"
                value={deadlineISO}
                onChange={(e) => setDeadlineISO(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-800 focus:border-[#125E84] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="custom-task-time"
                className="block text-xs font-semibold text-slate-700"
              >
                Alarmtijd
              </label>
              <input
                id="custom-task-time"
                type="time"
                value={alarmTime}
                disabled={!deadlineISO}
                onChange={(e) => setAlarmTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-800 focus:border-[#125E84] focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>
          </div>

          {deadlineISO && (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={alarmEnabled}
                onChange={(e) => setAlarmEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#125E84] focus:ring-[#125E84]"
              />
              <Bell className="h-3.5 w-3.5 text-[#125E84]" />
              <span>Alarm aanzetten op deze datum en tijd</span>
            </label>
          )}

          {!datapuntId && (
            <div>
              <label
                htmlFor="custom-task-notes"
                className="block text-xs font-semibold text-slate-700"
              >
                Toelichting (optioneel)
              </label>
              <textarea
                id="custom-task-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notities of benodigde documenten..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#125E84] focus:outline-none"
              />
            </div>
          )}

          {isGoogleConnected && hasGoogleList && !datapuntId && (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={syncToGoogleTasks}
                onChange={(e) => setSyncToGoogleTasks(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#125E84] focus:ring-[#125E84]"
              />
              <span>Ook direct toevoegen aan mijn Google Tasks-lijst</span>
            </label>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Annuleren
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="whitespace-nowrap shrink-0 rounded-lg bg-[#125E84] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B243D] disabled:opacity-50"
            >
              Taak toevoegen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
