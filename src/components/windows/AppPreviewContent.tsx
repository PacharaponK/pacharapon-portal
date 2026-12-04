import { useEffect, useRef, useState } from 'react';
import type { PortalApp } from '../../config/apps';
import { AppIcon } from '../icons/AppIcon';

interface AppPreviewContentProps {
  app: PortalApp;
  onLaunch: (app: PortalApp) => void;
}

export function AppPreviewContent({ app, onLaunch }: AppPreviewContentProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(app.url);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors in restricted contexts.
    }
  };

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-start gap-4">
        <AppIcon icon={app.icon} name={app.name} accentColor={app.accentColor} size={64} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-white">{app.name}</h2>
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/85">
              {app.category}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-white/75">{app.description}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 px-3.5 py-2.5">
        <span className="truncate font-mono text-xs text-sky-300/90">{app.url}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-white/90 transition hover:bg-white/20"
        >
          {copied ? 'Copied' : 'Copy URL'}
        </button>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={() => onLaunch(app)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-400 active:scale-[0.98]"
        >
          <span>Open Website</span>
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </div>
  );
}
