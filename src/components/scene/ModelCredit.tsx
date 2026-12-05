import type { WallpaperModelCredit } from '../../config/wallpaper';

interface ModelCreditProps {
  credit: WallpaperModelCredit;
  variant: 'floating' | 'inline' | 'card';
}

export function ModelCredit({ credit, variant }: ModelCreditProps) {
  const stopPropagation = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
  };

  if (variant === 'floating') {
    return (
      <aside
        aria-label="3D model attribution"
        className="pointer-events-auto fixed bottom-4 left-4 z-30 max-w-[min(420px,calc(100vw-2rem))]"
      >
        <div className="flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/50 px-3 py-1.5 text-[11px] leading-tight text-white/70 shadow-lg backdrop-blur-md transition hover:border-white/25 hover:bg-slate-950/75 hover:text-white/95">
          <a
            href={credit.modelUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={stopPropagation}
            className="min-w-0 truncate font-medium text-white/90 underline decoration-white/30 underline-offset-2 hover:text-sky-300"
          >
            &quot;{credit.title}&quot;
          </a>
          <span className="shrink-0">by {credit.author}</span>
          <span aria-hidden="true" className="shrink-0">
            ·
          </span>
          <a
            href={credit.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={stopPropagation}
            className="shrink-0 underline decoration-white/30 underline-offset-2 hover:text-sky-300"
          >
            {credit.licenseShortName}
          </a>
        </div>
      </aside>
    );
  }

  if (variant === 'inline') {
    return (
      <p
        aria-label="3D model attribution"
        className="mb-2.5 px-2 text-center text-[10px] leading-relaxed text-white/65"
      >
        <a
          href={credit.modelUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={stopPropagation}
          className="font-medium text-white/85 underline decoration-white/30 underline-offset-2 hover:text-sky-300"
        >
          &quot;{credit.title}&quot;
        </a>{' '}
        by {credit.author} ·{' '}
        <a
          href={credit.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={stopPropagation}
          className="underline decoration-white/30 underline-offset-2 hover:text-sky-300"
        >
          {credit.licenseShortName}
        </a>
      </p>
    );
  }

  return (
    <div
      aria-label="3D model attribution"
      className="space-y-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-left text-xs text-white/70"
    >
      <div className="font-medium text-white/85">3D Model Attribution</div>
      <p className="leading-relaxed">
        <a
          href={credit.modelUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={stopPropagation}
          className="font-medium text-sky-300 underline decoration-sky-300/40 underline-offset-2 hover:text-sky-200"
        >
          &quot;{credit.title}&quot;
        </a>{' '}
        by {credit.author} is licensed under{' '}
        <a
          href={credit.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={stopPropagation}
          className="text-sky-300 underline decoration-sky-300/40 underline-offset-2 hover:text-sky-200"
        >
          {credit.licenseName}
        </a>
        .
      </p>
    </div>
  );
}
