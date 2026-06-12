'use client';

import { useEffect } from 'react';
import { playClickSound } from '@/lib/useClickSound';

/**
 * Global click-sound provider.
 *
 * Mount once (e.g. in the root layout's <Providers>) and every click on a
 * <button>, [role="button"], or <a> will trigger the Glass Ting sound.
 *
 * The listener is registered on the document in the *capture* phase so
 * it fires before any stopPropagation() in individual handlers.
 */
export default function ClickSoundProvider() {
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Walk up to 6 levels to find a clickable ancestor
      let el: HTMLElement | null = target;
      for (let depth = 0; el && depth < 6; depth++) {
        const tag = el.tagName?.toLowerCase();
        const role = el.getAttribute('role');

        if (
          tag === 'button' ||
          tag === 'a' ||
          role === 'button' ||
          role === 'tab' ||
          role === 'menuitem' ||
          el.classList.contains('btn-primary') ||
          el.classList.contains('btn-secondary')
        ) {
          // Don't play for disabled buttons
          if ((el as HTMLButtonElement).disabled) return;
          playClickSound();
          return;
        }

        el = el.parentElement;
      }
    }

    // Capture phase ensures we fire even if the event is stopped
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  return null;
}
