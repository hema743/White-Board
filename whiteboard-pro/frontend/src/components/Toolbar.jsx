import { motion } from 'framer-motion';
import {
  MousePointer2,
  Pen,
  Highlighter,
  Eraser,
  Square,
  Circle,
  Minus,
  ArrowUpRight,
  Type,
  StickyNote,
  Undo2,
  Redo2,
  Grid3x3,
  Magnet,
  ZoomIn,
  ZoomOut,
  Trash2,
} from 'lucide-react';
import useBoardStore from '../store/useBoardStore';
import { emitBoardClear } from '../hooks/useSocketRoom';

const tools = [
  { id: 'select', icon: MousePointer2, label: 'Select (V)' },
  { id: 'pen', icon: Pen, label: 'Pen (P)' },
  { id: 'highlighter', icon: Highlighter, label: 'Highlighter (H)' },
  { id: 'eraser', icon: Eraser, label: 'Eraser (E)' },
  { id: 'rect', icon: Square, label: 'Rectangle (R)' },
  { id: 'circle', icon: Circle, label: 'Circle (O)' },
  { id: 'line', icon: Minus, label: 'Line (L)' },
  { id: 'arrow', icon: ArrowUpRight, label: 'Arrow (A)' },
  { id: 'text', icon: Type, label: 'Text (T)' },
  { id: 'sticky', icon: StickyNote, label: 'Sticky note (S)' },
];

const strokeColors = ['#111827', '#4F46E5', '#EF4444', '#10B981', '#F59E0B', '#FFFFFF'];

export default function Toolbar({ roomCode }) {
  const {
    tool,
    setTool,
    strokeColor,
    setStrokeColor,
    strokeWidth,
    setStrokeWidth,
    strokeStyle,
    setStrokeStyle,
    showGrid,
    toggleGrid,
    snapToGrid,
    toggleSnap,
    zoom,
    setZoom,
    undo,
    redo,
    history,
    future,
    clearBoard,
  } = useBoardStore();

  const handleClear = () => {
    if (!confirm('Clear the entire board? This cannot be undone.')) return;
    clearBoard();
    emitBoardClear(roomCode);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass absolute left-1/2 top-4 z-20 flex -translate-x-1/2 items-center gap-1 rounded-2xl p-1.5 shadow-card"
    >
      {tools.map((t) => (
        <button
          key={t.id}
          title={t.label}
          onClick={() => setTool(t.id)}
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
            tool === t.id
              ? 'bg-primary text-white shadow-soft'
              : 'text-ink/60 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10'
          }`}
        >
          <t.icon size={17} />
        </button>
      ))}

      <div className="mx-1 h-6 w-px bg-border dark:bg-white/10" />

      <div className="flex items-center gap-1 px-1">
        {strokeColors.map((c) => (
          <button
            key={c}
            onClick={() => setStrokeColor(c)}
            className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 ${
              strokeColor === c ? 'ring-2 ring-primary ring-offset-1' : 'border-border'
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
        <input
          type="color"
          value={strokeColor}
          onChange={(e) => setStrokeColor(e.target.value)}
          className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
          title="Custom color"
        />
      </div>

      <div className="mx-1 h-6 w-px bg-border dark:bg-white/10" />

      <input
        type="range"
        min="1"
        max="20"
        value={strokeWidth}
        onChange={(e) => setStrokeWidth(Number(e.target.value))}
        className="w-16 accent-primary"
        title="Brush size"
      />

      <select
        value={strokeStyle}
        onChange={(e) => setStrokeStyle(e.target.value)}
        className="rounded-lg border border-border bg-transparent px-1.5 py-1 text-xs dark:border-white/10"
        title="Stroke style"
      >
        <option value="solid">Solid</option>
        <option value="dashed">Dashed</option>
        <option value="dotted">Dotted</option>
      </select>

      <div className="mx-1 h-6 w-px bg-border dark:bg-white/10" />

      <button
        title="Undo (Ctrl+Z)"
        disabled={history.length === 0}
        onClick={undo}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-ink/60 transition-colors hover:bg-black/5 disabled:opacity-30 dark:text-gray-300 dark:hover:bg-white/10"
      >
        <Undo2 size={17} />
      </button>
      <button
        title="Redo (Ctrl+Shift+Z)"
        disabled={future.length === 0}
        onClick={redo}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-ink/60 transition-colors hover:bg-black/5 disabled:opacity-30 dark:text-gray-300 dark:hover:bg-white/10"
      >
        <Redo2 size={17} />
      </button>

      <div className="mx-1 h-6 w-px bg-border dark:bg-white/10" />

      <button
        title="Toggle grid"
        onClick={toggleGrid}
        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${showGrid ? 'bg-accent text-primary dark:bg-primary/15' : 'text-ink/60 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10'}`}
      >
        <Grid3x3 size={17} />
      </button>
      <button
        title="Snap to grid"
        onClick={toggleSnap}
        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${snapToGrid ? 'bg-accent text-primary dark:bg-primary/15' : 'text-ink/60 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10'}`}
      >
        <Magnet size={17} />
      </button>

      <div className="mx-1 h-6 w-px bg-border dark:bg-white/10" />

      <button
        title="Zoom out"
        onClick={() => setZoom(zoom / 1.2)}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-ink/60 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
      >
        <ZoomOut size={17} />
      </button>
      <span className="w-10 text-center text-xs font-medium text-gray-500">{Math.round(zoom * 100)}%</span>
      <button
        title="Zoom in"
        onClick={() => setZoom(zoom * 1.2)}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-ink/60 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
      >
        <ZoomIn size={17} />
      </button>

      <div className="mx-1 h-6 w-px bg-border dark:bg-white/10" />

      <button
        title="Clear board"
        onClick={handleClear}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
      >
        <Trash2 size={17} />
      </button>
    </motion.div>
  );
}
