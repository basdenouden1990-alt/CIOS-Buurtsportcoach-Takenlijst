export interface TaskReminder {
  taskId: string;
  taskTitle: string;
  parentTitle?: string;
  dateISO: string; // YYYY-MM-DD
  time: string; // HH:MM
  enabled: boolean;
  triggeredAt?: string;
}

export function formatReminderShort(dateISO: string, time: string): string {
  if (!dateISO) return '';
  const parts = dateISO.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return time ? `${dateISO} · ${time}` : dateISO;
  }
  const [y, m, d] = parts;
  const dateObj = new Date(y, m - 1, d);
  const formattedDate = new Intl.DateTimeFormat('nl-NL', {
    day: 'numeric',
    month: 'short',
  }).format(dateObj);
  return time ? `${formattedDate} · ${time}` : formattedDate;
}

export function isReminderOverdue(
  reminder: TaskReminder,
  now: Date = new Date()
): boolean {
  if (!reminder.dateISO) return false;
  const timePart = reminder.time || '23:59';
  const target = new Date(`${reminder.dateISO}T${timePart}:00`);
  if (Number.isNaN(target.getTime())) return false;
  return target.getTime() < now.getTime();
}

export function isReminderDueToFire(
  reminder: TaskReminder,
  now: Date = new Date()
): boolean {
  if (!reminder.enabled || reminder.triggeredAt) return false;
  if (!reminder.dateISO || !reminder.time) return false;
  const target = new Date(`${reminder.dateISO}T${reminder.time}:00`);
  if (Number.isNaN(target.getTime())) return false;
  return target.getTime() <= now.getTime();
}

export function playAlarmChime(): boolean {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 2 gentle 3-note ascending chimes
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    [0, 0.75].forEach((offset) => {
      notes.forEach((freq, idx) => {
        const start = now + offset + idx * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 2000);
    return true;
  } catch {
    return false;
  }
}

export type BrowserNotificationState =
  | 'unsupported'
  | 'default'
  | 'granted'
  | 'denied';

export function getBrowserNotificationState(): BrowserNotificationState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function sendBrowserNotification(title: string, body: string): void {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return;
  }
  try {
    new Notification(title, {
      body,
      tag: `cios-bsc-alarm-${title}`,
    });
  } catch {
    // Ignore environments where Notification constructor is blocked
  }
}

function toIcsTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function downloadTaskAlarmIcs(reminder: TaskReminder): void {
  if (!reminder.dateISO) return;
  const timePart = reminder.time || '09:00';
  const start = new Date(`${reminder.dateISO}T${timePart}:00`);
  if (Number.isNaN(start.getTime())) return;
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  const summary = reminder.parentTitle
    ? `${reminder.taskTitle} (${reminder.parentTitle})`
    : reminder.taskTitle;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CIOS Zuidwest-NL//Buurtsportcoach Takenlijst//NL',
    'BEGIN:VEVENT',
    `UID:${reminder.taskId}-${Date.now()}@cios-bsc`,
    `DTSTAMP:${toIcsTimestamp(new Date())}`,
    `DTSTART:${toIcsTimestamp(start)}`,
    `DTEND:${toIcsTimestamp(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText('Persoonlijke taakherinnering uit Takenlijst Datapunten Buurtsportcoach (CIOS Zuidwest-NL).')}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(summary)}`,
    'TRIGGER:-PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `herinnering-${reminder.dateISO}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
