import { useId } from 'react';

interface AppIconProps {
  icon: string;
  name: string;
  accentColor: string;
  size?: number;
}

export function AppIcon({ icon, name, accentColor, size = 56 }: AppIconProps) {
  const uid = useId().replace(/:/g, '');
  const initial = name.trim().charAt(0).toUpperCase() || 'P';

  if (icon === 'portfolio') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        data-icon="portfolio"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id={`${uid}-pf-bg`} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${uid}-pf-bg)`} />
        <rect
          x="2.5"
          y="2.5"
          width="59"
          height="59"
          rx="14.5"
          stroke="rgba(255,255,255,0.28)"
        />
        <circle cx="32" cy="32" r="14" stroke="#E0F2FE" strokeWidth="2.4" />
        <ellipse cx="32" cy="32" rx="6.5" ry="14" stroke="#BAE6FD" strokeWidth="2" />
        <path d="M18.5 32H45.5" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
        <circle cx="44" cy="20" r="3" fill="#7DD3FC" />
      </svg>
    );
  }

  if (icon === 'ta-coe') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        data-icon="ta-coe"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id={`${uid}-ta-bg`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="55%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${uid}-ta-bg)`} />
        <rect
          x="2.5"
          y="2.5"
          width="59"
          height="59"
          rx="14.5"
          stroke="rgba(255,255,255,0.28)"
        />
        <path
          d="M32 18L49 26.5L32 35L15 26.5L32 18Z"
          fill="rgba(255,255,255,0.22)"
          stroke="#EEF2FF"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M21 30.5V39.5C21 42.5 26 45 32 45C38 45 43 42.5 43 39.5V30.5"
          stroke="#EEF2FF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M47 28V40" stroke="#C7D2FE" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (icon === 'ui-snippets') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        data-icon="ui-snippets"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id={`${uid}-ui-bg`} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="55%" stopColor="#DB2777" />
            <stop offset="100%" stopColor="#4C0519" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${uid}-ui-bg)`} />
        <rect
          x="2.5"
          y="2.5"
          width="59"
          height="59"
          rx="14.5"
          stroke="rgba(255,255,255,0.28)"
        />
        <rect
          x="16"
          y="17"
          width="14"
          height="14"
          rx="4"
          fill="rgba(255,255,255,0.28)"
          stroke="#FDF2F8"
          strokeWidth="2"
        />
        <rect
          x="34"
          y="17"
          width="14"
          height="14"
          rx="4"
          stroke="#FCE7F3"
          strokeWidth="2"
        />
        <rect
          x="16"
          y="35"
          width="32"
          height="12"
          rx="4"
          fill="rgba(255,255,255,0.2)"
          stroke="#FDF2F8"
          strokeWidth="2"
        />
      </svg>
    );
  }

  if (icon === 'ebbflow') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        data-icon="ebbflow"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id={`${uid}-ef-bg`} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2E72AD" />
            <stop offset="55%" stopColor="#1B4D7A" />
            <stop offset="100%" stopColor="#0D253D" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${uid}-ef-bg)`} />
        <rect
          x="2.5"
          y="2.5"
          width="59"
          height="59"
          rx="14.5"
          stroke="rgba(255,255,255,0.28)"
        />
        <path
          d="M13.3 28.04C19.24 20.56 26.5 20.56 32 28.04C37.5 35.52 44.76 35.52 50.7 28.04"
          stroke="#F7F6F2"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M13.3 38.16C19.24 30.68 26.5 30.68 32 38.16C37.5 45.64 44.76 45.64 50.7 38.16"
          stroke="#7DD3FC"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        background: `linear-gradient(145deg, ${accentColor}, #0f172a)`,
      }}
      className="flex shrink-0 items-center justify-center rounded-[24%] border border-white/25 text-xl font-semibold text-white shadow-lg"
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}
