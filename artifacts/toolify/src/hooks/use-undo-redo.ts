import { useState, useCallback, useEffect } from 'react';

export function useUndoRedo<T>(initialState: T, maxHistory = 50) {
  const [history, setHistory] = useState<T[]>([initialState]);
  const [index, setIndex] = useState(0);

  const current = history[index];
  const canUndo = index > 0;
  const canRedo = index < history.length - 1;

  const setState = useCallback((newState: T) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, index + 1);
      newHistory.push(newState);
      if (newHistory.length > maxHistory) newHistory.shift();
      return newHistory;
    });
    setIndex(prev => Math.min(prev + 1, maxHistory - 1));
  }, [index, maxHistory]);

  const undo = useCallback(() => {
    if (canUndo) setIndex(i => i - 1);
  }, [canUndo]);

  const redo = useCallback(() => {
    if (canRedo) setIndex(i => i + 1);
  }, [canRedo]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  return { state: current, setState, undo, redo, canUndo, canRedo };
}
