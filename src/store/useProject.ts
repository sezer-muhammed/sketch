import { create } from 'zustand';
import { Asset, PlacedItem, Project, Rotation, Units } from '@/types/project';
import { clampToRoom, intersects, snapToInch } from '@/lib/geometry';
import { projectToSVG } from '@/lib/svg';
import { exportJSON as exportJSONStr, importJSON as importJSONParse, saveToLocal, loadFromLocal } from '@/lib/persistence';

type State = {
  project: Project;
  assets: Record<string, Asset>;
  selectedIds: string[];
  past: Project[];
  future: Project[];
};

type Actions = {
  setAssets: (assets: Asset[]) => void;
  addItem: (assetId: string, x: number, y: number) => void;
  moveItem: (id: string, dx: number, dy: number) => void;
  rotateItem: (id: string, r: Rotation) => void;
  deleteItem: (id: string) => void;
  setRoom: (room: Project['room']) => void;
  select: (ids: string[]) => void;
  nudgeSelected: (dx: number, dy: number) => void;
  undo: () => void;
  redo: () => void;
  exportSVG: () => string;
  exportJSON: () => Project;
  importJSON: (project: Project) => void;
  setUnits: (u: Units) => void;
  newProjectAction: () => void;
  saveLocal: () => void;
  loadLocal: () => void;
};

function newProject(): Project {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name: 'Untitled',
    room: { width: 240, depth: 180 },
    items: [],
    createdAt: now,
    updatedAt: now,
    units: 'ft-inch',
  };
}

export const useProject = create<State & Actions>((set, get) => ({
  project: newProject(),
  assets: {},
  selectedIds: [],
  past: [],
  future: [],

  setAssets: (assets) => set({ assets: Object.fromEntries(assets.map((a) => [a.id, a])) }),

  addItem: (assetId, x, y) => {
    const state = get();
    const asset = state.assets[assetId];
    if (!asset) return;
    const snapped = { x: snapToInch(x), y: snapToInch(y) };
    const clamped = clampToRoom(snapped.x, snapped.y, asset, 0, state.project.room);
    const item: PlacedItem = { id: crypto.randomUUID(), assetId, x: clamped.x, y: clamped.y, rotation: 0 };
    const assetsMap = new Map(Object.entries(state.assets));
    const collides = state.project.items.some((other) => intersects(item, other, assetsMap));
    if (collides) return;
    set((s) => pushHistory({ ...s, project: { ...s.project, items: [...s.project.items, item], updatedAt: new Date().toISOString() } }));
  },

  moveItem: (id, dx, dy) => {
    const state = get();
    const assetsMap = new Map(Object.entries(state.assets));
    const items = state.project.items.map((it) => {
      if (it.id !== id) return it;
      const asset = state.assets[it.assetId];
      const nx = snapToInch(it.x + dx);
      const ny = snapToInch(it.y + dy);
      const clamped = clampToRoom(nx, ny, asset, it.rotation, state.project.room);
      const next = { ...it, x: clamped.x, y: clamped.y };
      const collides = state.project.items.some((other) => other.id !== it.id && intersects(next, other, assetsMap));
      return collides ? it : next;
    });
    set((s) => pushHistory({ ...s, project: { ...s.project, items, updatedAt: new Date().toISOString() } }));
  },

  rotateItem: (id, r) => {
    set((s) => {
      const assetsMap = new Map(Object.entries(s.assets));
      const items = s.project.items.map((it) => {
        if (it.id !== id) return it;
        const rotated = { ...it, rotation: r } as const;
        // clamp after rotation
        const asset = s.assets[it.assetId];
        const clamped = clampToRoom(rotated.x, rotated.y, asset, r, s.project.room);
        const next = { ...rotated, x: clamped.x, y: clamped.y };
        const collides = s.project.items.some((other) => other.id !== it.id && intersects(next, other, assetsMap));
        return collides ? it : next;
      });
      return pushHistory({ ...s, project: { ...s.project, items, updatedAt: new Date().toISOString() } });
    });
  },

  deleteItem: (id) =>
    set((s) => pushHistory({ ...s, project: { ...s.project, items: s.project.items.filter((i) => i.id !== id), updatedAt: new Date().toISOString() } })),

  setRoom: (room) => set((s) => pushHistory({ ...s, project: { ...s.project, room, updatedAt: new Date().toISOString() } })),

  select: (ids) => set({ selectedIds: ids }),

  nudgeSelected: (dx, dy) => {
    const state = get();
    state.selectedIds.forEach((id) => state.moveItem(id, dx, dy));
  },

  undo: () => {
    const { past, project, future } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    set({ project: prev, past: past.slice(0, -1), future: [project, ...future] });
  },

  redo: () => {
    const { past, project, future } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({ project: next, past: [...past, project], future: future.slice(1) });
  },

  exportSVG: () => {
    const state = get();
    const assets = new Map(Object.values(state.assets).map((a) => [a.id, a] as const));
    return projectToSVG(state.project, assets, { scale: 1 });
  },

  exportJSON: () => get().project,

  importJSON: (project) => set((s) => ({ ...s, project, past: [], future: [] })),

  setUnits: (u) => set((s) => ({ project: { ...s.project, units: u } })),

  newProjectAction: () => set({ project: newProject(), past: [], future: [], selectedIds: [] }),
  saveLocal: () => saveToLocal(get().project),
  loadLocal: () => {
    const p = loadFromLocal();
    if (p) {
      set({ project: p, past: [], future: [], selectedIds: [] });
    }
  },
}));

function pushHistory(state: State): State {
  return { ...state, past: [...state.past, state.project], future: [] };
}
