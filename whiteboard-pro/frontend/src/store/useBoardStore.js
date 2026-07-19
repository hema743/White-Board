import { create } from 'zustand';

const MAX_HISTORY = 50;

/**
 * Central whiteboard state. Shapes are stored in a plain array (render order
 * = z-order). History is a simple stack of full-board snapshots, which is
 * intentionally straightforward: whiteboard edits are infrequent enough
 * (relative to, say, keystrokes) that snapshotting the whole board on every
 * committed action is cheap and eliminates a whole class of diff/patch bugs.
 */
const useBoardStore = create((set, get) => ({
  shapes: [],
  selectedIds: [],
  tool: 'select',
  strokeColor: '#111827',
  fillColor: 'transparent',
  strokeWidth: 3,
  opacity: 1,
  strokeStyle: 'solid',
  zoom: 1,
  stagePos: { x: 0, y: 0 },
  showGrid: false,
  snapToGrid: false,
  background: '#FFFFFF',
  history: [],
  future: [],
  peerCursors: {},
  peerSelections: {},

  setTool: (tool) => set({ tool, selectedIds: tool === 'select' ? get().selectedIds : [] }),
  setStrokeColor: (strokeColor) => set({ strokeColor }),
  setFillColor: (fillColor) => set({ fillColor }),
  setStrokeWidth: (strokeWidth) => set({ strokeWidth }),
  setOpacity: (opacity) => set({ opacity }),
  setStrokeStyle: (strokeStyle) => set({ strokeStyle }),
  setZoom: (zoom) => set({ zoom: Math.min(Math.max(zoom, 0.1), 5) }),
  setStagePos: (stagePos) => set({ stagePos }),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleSnap: () => set((s) => ({ snapToGrid: !s.snapToGrid })),
  setBackground: (background) => set({ background }),

  setShapesFromServer: (shapes) =>
    set({ shapes: shapes.map((s) => s.data || s), history: [], future: [] }),

  pushHistory: () => {
    const { shapes, history } = get();
    const snapshot = JSON.parse(JSON.stringify(shapes));
    const next = [...history, snapshot].slice(-MAX_HISTORY);
    set({ history: next, future: [] });
  },

  addShape: (shape, { record = true } = {}) => {
    if (record) get().pushHistory();
    set((s) => ({ shapes: [...s.shapes, shape] }));
  },

  updateShape: (id, patch, { record = false } = {}) => {
    if (record) get().pushHistory();
    set((s) => ({
      shapes: s.shapes.map((sh) => (sh.id === id ? { ...sh, ...patch } : sh)),
    }));
  },

  upsertRemoteShape: (shape) => {
    set((s) => {
      const exists = s.shapes.some((sh) => sh.id === shape.id);
      return {
        shapes: exists
          ? s.shapes.map((sh) => (sh.id === shape.id ? shape : sh))
          : [...s.shapes, shape],
      };
    });
  },

  removeShapeRemote: (id) => {
    set((s) => ({ shapes: s.shapes.filter((sh) => sh.id !== id) }));
  },

  deleteShapes: (ids) => {
    get().pushHistory();
    set((s) => ({
      shapes: s.shapes.filter((sh) => !ids.includes(sh.id)),
      selectedIds: [],
    }));
  },

  duplicateShapes: (ids) => {
    get().pushHistory();
    const { shapes } = get();
    const toDupe = shapes.filter((s) => ids.includes(s.id));
    const copies = toDupe.map((s) => ({
      ...s,
      id: `${s.type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      x: (s.x || 0) + 20,
      y: (s.y || 0) + 20,
    }));
    set((s) => ({ shapes: [...s.shapes, ...copies], selectedIds: copies.map((c) => c.id) }));
    return copies;
  },

  reorderShape: (id, direction) => {
    get().pushHistory();
    set((s) => {
      const idx = s.shapes.findIndex((sh) => sh.id === id);
      if (idx === -1) return s;
      const newShapes = [...s.shapes];
      const [item] = newShapes.splice(idx, 1);
      if (direction === 'front') newShapes.push(item);
      else if (direction === 'back') newShapes.unshift(item);
      else if (direction === 'forward') newShapes.splice(Math.min(idx + 1, newShapes.length), 0, item);
      else if (direction === 'backward') newShapes.splice(Math.max(idx - 1, 0), 0, item);
      return { shapes: newShapes };
    });
  },

  setSelectedIds: (selectedIds) => set({ selectedIds }),

  clearBoard: () => {
    get().pushHistory();
    set({ shapes: [], selectedIds: [] });
  },

  undo: () => {
    const { history, shapes, future } = get();
    if (history.length === 0) return null;
    const prev = history[history.length - 1];
    const newHistory = history.slice(0, -1);
    const newFuture = [...future, JSON.parse(JSON.stringify(shapes))].slice(-MAX_HISTORY);
    set({ shapes: prev, history: newHistory, future: newFuture, selectedIds: [] });
    return prev;
  },

  redo: () => {
    const { future, shapes, history } = get();
    if (future.length === 0) return null;
    const next = future[future.length - 1];
    const newFuture = future.slice(0, -1);
    const newHistory = [...history, JSON.parse(JSON.stringify(shapes))].slice(-MAX_HISTORY);
    set({ shapes: next, history: newHistory, future: newFuture, selectedIds: [] });
    return next;
  },

  setPeerCursor: (socketId, cursor) =>
    set((s) => ({ peerCursors: { ...s.peerCursors, [socketId]: cursor } })),

  removePeerCursor: (socketId) =>
    set((s) => {
      const next = { ...s.peerCursors };
      delete next[socketId];
      return { peerCursors: next };
    }),

  setPeerSelection: (socketId, selection) =>
    set((s) => ({ peerSelections: { ...s.peerSelections, [socketId]: selection } })),

  reset: () =>
    set({
      shapes: [],
      selectedIds: [],
      history: [],
      future: [],
      peerCursors: {},
      peerSelections: {},
      tool: 'select',
    }),
}));

export default useBoardStore;
