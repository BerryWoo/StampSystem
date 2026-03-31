import { useState, useCallback } from 'react';

interface UndoRedoState<T> {
  state: T;
  setState: (value: T) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  clearHistory: () => void;
}

export function useUndoRedo<T>(initialState: T, maxHistory: number = 50): UndoRedoState<T> {
  const [history, setHistory] = useState<T[]>([initialState]);
  const [pointer, setPointer] = useState(0);

  const state = history[pointer];

  const setState = useCallback(
    (value: T) => {
      setHistory((prev) => {
        const newHistory = prev.slice(0, pointer + 1);
        newHistory.push(value);
        if (newHistory.length > maxHistory) {
          newHistory.shift();
          return newHistory;
        }
        return newHistory;
      });
      setPointer((prev) => Math.min(prev + 1, maxHistory - 1));
    },
    [pointer, maxHistory],
  );

  const undo = useCallback(() => {
    if (pointer > 0) {
      setPointer((prev) => prev - 1);
    }
  }, [pointer]);

  const redo = useCallback(() => {
    if (pointer < history.length - 1) {
      setPointer((prev) => prev + 1);
    }
  }, [pointer, history.length]);

  const clearHistory = useCallback(() => {
    setHistory([state]);
    setPointer(0);
  }, [state]);

  return {
    state,
    setState,
    undo,
    redo,
    canUndo: pointer > 0,
    canRedo: pointer < history.length - 1,
    clearHistory,
  };
}
