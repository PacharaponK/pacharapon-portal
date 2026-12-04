import { useEffect, useMemo, useRef, useState } from 'react';
import { filterPortalApps, type PortalApp } from '../../config/apps';
import { AppIcon } from '../icons/AppIcon';

interface SpotlightModalProps {
  isOpen: boolean;
  apps: readonly PortalApp[];
  onClose: () => void;
  onLaunchApp: (app: PortalApp) => void;
  onOpenPreview: (app: PortalApp) => void;
}

export function SpotlightModal({
  isOpen,
  apps,
  onClose,
  onLaunchApp,
  onOpenPreview,
}: SpotlightModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => filterPortalApps(apps, query), [apps, query]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setActiveIndex(0);
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    if (activeIndex >= results.length) {
      setActiveIndex(0);
    }
  }, [results.length, activeIndex]);

  if (!isOpen) {
    return null;
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
      return;
    }

    if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      onLaunchApp(results[activeIndex]);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[16vh]">
      <div
        data-testid="spotlight-backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Spotlight Quick Launcher"
        className="mac-glass relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-white/20"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0 text-white/60"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
            <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search pacharapon.dev services..."
            aria-label="Spotlight search"
            className="w-full bg-transparent text-base text-white placeholder:text-white/45 focus:outline-none"
          />
          <kbd className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white/60">
            Esc
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 mac-scrollbar">
          {results.length === 0 ? (
            <div className="py-8 text-center text-sm text-white/50">
              No matching services for &ldquo;{query}&rdquo;
            </div>
          ) : (
            results.map((app, index) => {
              const selected = index === activeIndex;
              return (
                <div
                  key={app.id}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition ${
                    selected ? 'bg-sky-500/25 ring-1 ring-sky-400/40' : 'hover:bg-white/10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onLaunchApp(app);
                      onClose();
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
                  >
                    <AppIcon
                      icon={app.icon}
                      name={app.name}
                      accentColor={app.accentColor}
                      size={36}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-white">
                          {app.name}
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/70">
                          {app.category}
                        </span>
                      </div>
                      <div className="truncate font-mono text-[11px] text-white/50">
                        {app.url}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onOpenPreview(app);
                      onClose();
                    }}
                    className="shrink-0 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs text-white/80 transition hover:bg-white/20"
                  >
                    Preview
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
