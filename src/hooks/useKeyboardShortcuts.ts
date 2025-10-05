import { useEffect } from 'react';

interface ShortcutHandlers {
  onNew?: () => void;
  onSave?: () => void;
  onExport?: () => void;
  onSearch?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Ctrl/Cmd key combinations
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'n':
            e.preventDefault();
            handlers.onNew?.();
            break;
          case 's':
            e.preventDefault();
            handlers.onSave?.();
            break;
          case 'e':
            e.preventDefault();
            handlers.onExport?.();
            break;
          case 'f':
            e.preventDefault();
            handlers.onSearch?.();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlers]);
}
