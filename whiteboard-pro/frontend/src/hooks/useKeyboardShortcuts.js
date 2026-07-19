import { useEffect } from 'react';

/**
 * Registers global keyboard shortcuts for the whiteboard editor.
 * `handlers` maps shortcut key (lowercase, e.g. "ctrl+z", "delete", "v") to a callback.
 */
export function useKeyboardShortcuts(handlers, deps = []) {
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable) return;

      const ctrl = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (ctrl && key === 'z' && e.shiftKey && handlers.redo) {
        e.preventDefault();
        handlers.redo();
      } else if (ctrl && key === 'z' && handlers.undo) {
        e.preventDefault();
        handlers.undo();
      } else if (ctrl && key === 'y' && handlers.redo) {
        e.preventDefault();
        handlers.redo();
      } else if (ctrl && key === 'd' && handlers.duplicate) {
        e.preventDefault();
        handlers.duplicate();
      } else if ((key === 'delete' || key === 'backspace') && handlers.delete) {
        e.preventDefault();
        handlers.delete();
      } else if (key === 'v' && handlers.selectTool) handlers.selectTool('select');
      else if (key === 'p' && handlers.selectTool) handlers.selectTool('pen');
      else if (key === 'h' && handlers.selectTool) handlers.selectTool('highlighter');
      else if (key === 'e' && handlers.selectTool) handlers.selectTool('eraser');
      else if (key === 'r' && handlers.selectTool) handlers.selectTool('rect');
      else if (key === 'o' && handlers.selectTool) handlers.selectTool('circle');
      else if (key === 'l' && handlers.selectTool) handlers.selectTool('line');
      else if (key === 'a' && handlers.selectTool) handlers.selectTool('arrow');
      else if (key === 't' && handlers.selectTool) handlers.selectTool('text');
      else if (key === 's' && handlers.selectTool) handlers.selectTool('sticky');
      else if (key === 'escape' && handlers.escape) handlers.escape();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
