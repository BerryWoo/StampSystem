import { useEffect, useCallback } from 'react';

interface ShortcutHandlers {
  onPrevPage?: () => void;
  onNextPage?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onProcess?: () => void;
  onDeleteLastStamp?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              handlers.onRedo?.();
            } else {
              handlers.onUndo?.();
            }
            break;
          case 'y':
            e.preventDefault();
            handlers.onRedo?.();
            break;
          case 'Enter':
            e.preventDefault();
            handlers.onProcess?.();
            break;
        }
      } else {
        switch (e.key) {
          case 'ArrowLeft':
            handlers.onPrevPage?.();
            break;
          case 'ArrowRight':
            handlers.onNextPage?.();
            break;
          case 'Delete':
          case 'Backspace':
            handlers.onDeleteLastStamp?.();
            break;
        }
      }
    },
    [handlers],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
