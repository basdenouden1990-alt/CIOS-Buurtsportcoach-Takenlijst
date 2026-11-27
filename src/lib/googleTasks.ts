import { DatapuntTask } from '../data/datapunten';

const TASKS_API_BASE = 'https://tasks.googleapis.com/tasks/v1';

export interface GoogleTaskList {
  kind: string;
  id: string;
  etag: string;
  title: string;
  updated: string;
  selfLink: string;
}

export interface GoogleTask {
  kind: string;
  id: string;
  etag: string;
  title: string;
  updated: string;
  selfLink: string;
  parent?: string;
  position?: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
  completed?: string;
  deleted?: boolean;
  hidden?: boolean;
  webViewLink?: string;
}

export class GoogleTasksAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GoogleTasksAuthError';
  }
}

async function tasksRequest<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {},
  attempt = 0
): Promise<T> {
  const res = await fetch(`${TASKS_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  if (
    (res.status === 429 || res.status === 503 || res.status === 500) &&
    attempt < 3
  ) {
    const delayMs = 450 * Math.pow(2, attempt);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return tasksRequest<T>(path, accessToken, init, attempt + 1);
  }

  if (res.status === 401 || res.status === 403) {
    throw new GoogleTasksAuthError(
      'De Google-sessie is verlopen of mist rechten voor Google Tasks. Log opnieuw in.'
    );
  }

  if (!res.ok) {
    let message = `Google Tasks fout (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // Ignore parse error
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export async function listTaskLists(
  accessToken: string
): Promise<GoogleTaskList[]> {
  const data = await tasksRequest<{ items?: GoogleTaskList[] }>(
    '/users/@me/lists?maxResults=100',
    accessToken
  );
  return data.items ?? [];
}

export async function createTaskList(
  accessToken: string,
  title: string
): Promise<GoogleTaskList> {
  return tasksRequest<GoogleTaskList>('/users/@me/lists', accessToken, {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}

export async function listTasks(
  accessToken: string,
  taskListId: string
): Promise<GoogleTask[]> {
  const params = new URLSearchParams({
    showCompleted: 'true',
    showHidden: 'true',
    maxResults: '100',
  });
  const data = await tasksRequest<{ items?: GoogleTask[] }>(
    `/lists/${encodeURIComponent(taskListId)}/tasks?${params.toString()}`,
    accessToken
  );
  return (data.items ?? []).filter((t) => !t.deleted);
}

export interface CreateTaskPayload {
  title: string;
  notes?: string;
  due?: string;
  status?: 'needsAction' | 'completed';
}

export async function createTask(
  accessToken: string,
  taskListId: string,
  payload: CreateTaskPayload,
  parentTaskId?: string
): Promise<GoogleTask> {
  const query = parentTaskId
    ? `?parent=${encodeURIComponent(parentTaskId)}`
    : '';
  return tasksRequest<GoogleTask>(
    `/lists/${encodeURIComponent(taskListId)}/tasks${query}`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export interface PatchTaskPayload {
  title?: string;
  notes?: string;
  due?: string | null;
  status?: 'needsAction' | 'completed';
  completed?: string | null;
}

export async function patchTask(
  accessToken: string,
  taskListId: string,
  taskId: string,
  payload: PatchTaskPayload
): Promise<GoogleTask> {
  return tasksRequest<GoogleTask>(
    `/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteTask(
  accessToken: string,
  taskListId: string,
  taskId: string
): Promise<void> {
  return tasksRequest<void>(
    `/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
    accessToken,
    {
      method: 'DELETE',
    }
  );
}

export function toRfc3339Due(isoDate: string): string {
  // Google Tasks API expects RFC 3339 timestamp with UTC midnight
  return `${isoDate}T00:00:00.000Z`;
}

export function buildGoogleTaskTitle(dp: DatapuntTask): string {
  return `${String(dp.order).padStart(2, '0')}. ${dp.title}`;
}

export function buildGoogleTaskNotes(
  dp: DatapuntTask,
  includeChecklistInNotes: boolean
): string {
  const lines: string[] = [
    `Beoordeling: ${dp.assessor}`,
    `Locatie: ${dp.context}`,
    `Deadline: ${dp.deadlineLabel}`,
  ];

  if (dp.prerequisiteNote) {
    lines.push(`Belangrijk: ${dp.prerequisiteNote}`);
  }

  lines.push('', dp.description);

  if (dp.themes && dp.themes.length > 0) {
    lines.push('', 'Behandelde thema’s:');
    dp.themes.forEach((theme) => lines.push(`- ${theme}`));
  }

  if (dp.rubricCriteria.length > 0) {
    lines.push('', 'Beoordeling (Rubric-eisen):');
    dp.rubricCriteria.forEach((c) => lines.push(`- ${c.area}: ${c.target}`));
  }

  if (includeChecklistInNotes && dp.subtasks.length > 0) {
    lines.push('', 'Actiepunten:');
    dp.subtasks.forEach((sub) => lines.push(`[ ] ${sub.title}`));
  }

  if (dp.instructionLabel && dp.instructionUrl) {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    lines.push(
      '',
      `${dp.instructionLabel}: ${origin}${dp.instructionUrl}`
    );
  }

  return lines.join('\n');
}
