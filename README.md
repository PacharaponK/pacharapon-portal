# pacharapon.dev — macOS-Style 3D Web Portal

A fast, 100% static macOS-style desktop portal for personal and close-circle access to Pacharapon's web services (`pacharapon.dev`, `ta-coe.pacharapon.dev`, `ui-snippets.pacharapon.dev`, `ebbflow.pacharapon.dev`), powered by React, TypeScript, Tailwind CSS, and a lazy-loaded Three.js 3D wallpaper.

## Features

- **Live 3D Wallpaper:** Interactive mouse-following 3D centerpiece with 3 built-in procedural presets (`Midnight Glass`, `Aurora Prism`, `Obsidian Rings`) and drop-in `.glb` model support.
- **Hybrid macOS Desktop UI:**
  - **Dock:** 1-click direct website launch + magnification hover + minimized window restore.
  - **Desktop Icons:** Single-click for App Preview window (description, copyable URL, launch CTA); double-click for direct launch.
  - **Spotlight Launcher (`⌘K` / `Ctrl+K` / `/`):** Keyboard-first search and instant launch.
- **Responsive Mobile Mode (`< 768px`):** Switches automatically to an iOS Home Screen grid with 1-tap launch and slide-up bottom sheets.
- **Resilient & Static:** Instant CSS backdrop first paint, automatic WebGL error fallback, `prefers-reduced-motion` support, and zero backend dependencies.

## Local Development

```bash
npm install
npm run dev
```

Run tests, typecheck, and production build:

```bash
npm run test
npm run typecheck
npm run build
```

## Adding or Editing Services

Edit `PORTAL_APPS` in `src/config/apps.ts`:

```ts
{
  id: 'my-new-app',
  name: 'My New Service',
  shortName: 'New App',
  url: 'https://app.pacharapon.dev/',
  description: 'Short description shown in preview and Spotlight.',
  category: 'Tools',
  accentColor: '#34D399',
  icon: 'my-new-app', // custom SVG key or automatic initial squircle fallback
  pinnedToDock: true,
  showOnDesktop: true,
}
```

## Using Your Own `.glb` 3D Model

1. Place your `.glb` file in `public/models/` (for example, `public/models/centerpiece.glb`).
2. Open `src/config/wallpaper.ts` and switch `mode` from `'procedural'` to `'glb'`:

```ts
export const WALLPAPER_CONFIG: WallpaperConfig = {
  mode: 'glb',
  defaultPreset: 'midnight-glass',
  glb: {
    path: '/models/centerpiece.glb',
    scale: 1,
    position: [0, 0, 0],
    rotationOffset: [0, 0, 0],
  },
  // ...
};
```

The loader automatically centers the model via its bounding box and normalizes scale to fit the viewport. If the file cannot be loaded, it falls back seamlessly to the procedural 3D centerpiece.

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel (**Framework Preset: Vite**, **Build Command: `npm run build`**, **Output Directory: `dist`**).
3. `vercel.json` is already included with immutable cache headers for `/assets/*` and `/models/*`.
