import { Task } from './types';

const STORAGE_KEY = 'team-board-tasks-v1';

const DEFAULT_TASKS: Task[] = [
  {
    id: 'seed-1',
    title: 'Write PRD draft',
    assignee: 'Lan',
    status: 'todo',
    createdAt: '2026-12-02',
  },
];

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TASKS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_TASKS;
    return parsed.filter(
      (item): item is Task =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        (item.status === 'todo' || item.status === 'doing' || item.status === 'done') &&
        typeof item.createdAt === 'string'
    );
  } catch {
    return DEFAULT_TASKS;
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
