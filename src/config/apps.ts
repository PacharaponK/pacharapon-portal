export type AppIconKey = 'portfolio' | 'ta-coe' | 'ui-snippets' | 'ebbflow' | (string & {});

export type AppCategory = 'Personal' | 'Teaching' | 'Tools' | 'Service';

export interface PortalApp {
  id: string;
  name: string;
  shortName: string;
  url: string;
  description: string;
  category: AppCategory;
  accentColor: string;
  icon: AppIconKey;
  pinnedToDock: boolean;
  showOnDesktop: boolean;
}

export const PORTAL_APPS: readonly PortalApp[] = [
  {
    id: 'portfolio',
    name: 'Portfolio Website',
    shortName: 'Portfolio',
    url: 'https://pacharapon.dev/',
    description: 'Personal portfolio, featured projects, and engineering profile.',
    category: 'Personal',
    accentColor: '#38BDF8',
    icon: 'portfolio',
    pinnedToDock: true,
    showOnDesktop: true,
  },
  {
    id: 'ta-coe',
    name: 'TA@CoE',
    shortName: 'TA@CoE',
    url: 'https://ta-coe.pacharapon.dev/',
    description: 'Teaching Assistant hub and course resources for Computer Engineering.',
    category: 'Teaching',
    accentColor: '#818CF8',
    icon: 'ta-coe',
    pinnedToDock: true,
    showOnDesktop: true,
  },
  {
    id: 'ui-snippets',
    name: 'UI Snippets',
    shortName: 'UI Snippets',
    url: 'https://ui-snippets.pacharapon.dev/',
    description: 'Curated collection of reusable UI components and motion snippets.',
    category: 'Tools',
    accentColor: '#F472B6',
    icon: 'ui-snippets',
    pinnedToDock: true,
    showOnDesktop: true,
  },
  {
    id: 'ebbflow',
    name: 'Ebbflow',
    shortName: 'Ebbflow',
    url: 'https://ebbflow.pacharapon.dev/',
    description:
      'Offline-first FSRS spaced repetition flashcards for long-term retention.',
    category: 'Tools',
    accentColor: '#1B4D7A',
    icon: 'ebbflow',
    pinnedToDock: true,
    showOnDesktop: true,
  },
];

export function getAppById(id: string): PortalApp | undefined {
  return PORTAL_APPS.find((app) => app.id === id);
}

export function filterPortalApps(
  apps: readonly PortalApp[],
  query: string,
  category: AppCategory | 'All' = 'All',
): PortalApp[] {
  const normalizedQuery = query.trim().toLowerCase();

  return apps.filter((app) => {
    if (category !== 'All' && app.category !== category) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return [app.name, app.shortName, app.category, app.description, app.url].some(
      (field) => field.toLowerCase().includes(normalizedQuery),
    );
  });
}
