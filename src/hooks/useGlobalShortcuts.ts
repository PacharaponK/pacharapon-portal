import { useEffect } from 'react';

interface UseGlobalShortcutsOptions {
  isSpotlightOpen: boolean;
  onToggleSpotlight: () => void;
  onCloseSpotlight: () => void;
  onCloseTopWindow: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName;
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return true;
  }

  return target.isContentEditable;
}

export function useGlobalShortcuts({
  isSpotlightOpen,
  onToggleSpotlight,
  onCloseSpotlight,
  onCloseTopWindow,
}: UseGlobalShortcutsOptions): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onToggleSpotlight();
        return;
      }

      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault();
        onToggleSpotlight();
        return;
      }

      if (event.key === 'Escape') {
        if (isSpotlightOpen) {
          event.preventDefault();
          onCloseSpotlight();
        } else {
          onCloseTopWindow();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSpotlightOpen, onToggleSpotlight, onCloseSpotlight, onCloseTopWindow]);
}
