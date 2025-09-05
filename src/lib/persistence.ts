import { Project } from '@/types/project';

const KEY = 'kitchen-sketch-project';

export function saveToLocal(project: Project) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(project));
}

export function loadFromLocal(): Project | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Project;
  } catch {
    return null;
  }
}

export function exportJSON(project: Project): string {
  return JSON.stringify(project, null, 2);
}

export function importJSON(raw: string): Project {
  return JSON.parse(raw) as Project;
}
