import { useMemo, useState } from 'react';
import {
  filterPortalApps,
  type AppCategory,
  type PortalApp,
} from '../../config/apps';
import { AppIcon } from '../icons/AppIcon';

interface AllServicesContentProps {
  apps: readonly PortalApp[];
  onLaunch: (app: PortalApp) => void;
  onOpenInfo: (app: PortalApp) => void;
}

const BASE_CATEGORIES: readonly (AppCategory | 'All')[] = [
  'All',
  'Personal',
  'Teaching',
  'Tools',
];

export function AllServicesContent({
  apps,
  onLaunch,
  onOpenInfo,
}: AllServicesContentProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AppCategory | 'All'>('All');

  const categories = useMemo(() => {
    const extra = apps
      .map((a) => a.category)
      .filter((c) => !BASE_CATEGORIES.includes(c));
    return [...BASE_CATEGORIES, ...Array.from(new Set(extra))];
  }, [apps]);

  const filtered = useMemo(
    () => filterPortalApps(apps, query, selectedCategory),
    [apps, query, selectedCategory],
  );

  return (
    <div className="space-y-4 p-5">
      <div className="flex flex-col gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search services, URLs, or categories..."
          aria-label="Search services"
          className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-sky-400/60 focus:outline-none"
        />

        <div className="flex flex-wrap gap-1.5">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'bg-white/10 text-white/75 hover:bg-white/15 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 py-10 text-center text-sm text-white/55">
          No matching services found.
        </div>
      ) : (
        <div className="grid max-h-[340px] gap-2.5 overflow-y-auto pr-1 mac-scrollbar sm:grid-cols-2">
          {filtered.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              <div className="flex items-start gap-3">
                <AppIcon
                  icon={app.icon}
                  name={app.name}
                  accentColor={app.accentColor}
                  size={44}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-semibold text-white">
                      {app.name}
                    </h3>
                    <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/75">
                      {app.category}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-white/65">
                    {app.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                <span className="truncate font-mono text-[11px] text-white/45">
                  {app.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenInfo(app)}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white/85 transition hover:bg-white/15"
                  >
                    Info
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunch(app)}
                    className="rounded-lg bg-sky-500 px-2.5 py-1 text-xs font-medium text-slate-950 transition hover:bg-sky-400"
                  >
                    Open ↗
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
