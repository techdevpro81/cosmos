import { useEffect, useState } from 'react';
import { MousePointerClick, X } from 'lucide-react';

const HINT_STORAGE_KEY = 'cosmos-4d-hint-dismissed-v1';

function readHintDismissed(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(HINT_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistHintDismissed(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(HINT_STORAGE_KEY, '1');
    }
  } catch {
    // Ignore storage errors
  }
}

export function InteractionHint() {
  const [dismissed, setDismissed] = useState<boolean>(() => readHintDismissed());

  const dismiss = () => {
    setDismissed(true);
    persistHintDismissed();
  };

  useEffect(() => {
    if (dismissed) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'CANVAS') {
        dismiss();
      }
    };
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [dismissed]);

  if (dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto absolute bottom-3 left-1/2 z-10 -translate-x-1/2 flex items-center gap-2 rounded-full border border-sky-400/35 bg-slate-950/80 px-3.5 py-1.5 text-[11px] text-slate-200 shadow-lg backdrop-blur-md whitespace-nowrap max-w-[calc(100vw-1.5rem)]"
    >
      <MousePointerClick className="w-3.5 h-3.5 shrink-0 text-sky-300" />
      <span className="truncate sm:hidden">
        Drag to orbit · Pinch to zoom · Tap any object
      </span>
      <span className="hidden sm:inline">
        Drag to orbit · Scroll to zoom · Click any object ·{' '}
        <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-200 border border-slate-700">
          Ctrl/⌘K
        </kbd>{' '}
        to jump
      </span>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss navigation hint"
        className="ml-0.5 rounded-full p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
}
