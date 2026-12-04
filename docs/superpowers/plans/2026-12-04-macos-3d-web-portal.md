# pacharapon.dev macOS-Style 3D Static Web Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 100% static macOS-style desktop web portal with a lazy-loaded Three.js 3D mouse-reactive wallpaper (3 built-in procedural presets + drop-in `.glb` support), hybrid quick-launch & draggable macOS windows, Spotlight search, and iOS Home Screen mobile mode ready for zero-config Vercel deployment.

**Architecture:** Vite compiles a React + TypeScript + Tailwind CSS v4 static bundle (`dist/`). Configuration lives in two typed files (`src/config/apps.ts`, `src/config/wallpaper.ts`), window stacking/dragging and `localStorage` preferences live in pure state modules (`src/state/`), and the Three.js / React Three Fiber 3D scene is lazy-loaded behind an instant Layer 0 CSS backdrop and `SceneErrorBoundary`.

**Tech Stack:** Vite 6, React 19, TypeScript 5 (strict), Tailwind CSS 4 (`@tailwindcss/vite`), Three.js, `@react-three/fiber` v9, `@react-three/drei` v10, Vitest 3, React Testing Library, jsdom, Vercel static hosting.

**Spec:** `docs/superpowers/specs/2026-12-04-macos-3d-web-portal-design.md`

## Global Constraints

- Output must be 100% static (`npm run build` -> `dist/`) for zero-config Vercel deployment; no backend, SSR, database, or runtime CMS.
- Initial apps must be exactly: `Portfolio Website` (`https://pacharapon.dev/`, `Personal`), `TA@CoE` (`https://ta-coe.pacharapon.dev/`, `Teaching`), and `UI Snippets` (`https://ui-snippets.pacharapon.dev/`, `Tools`), all with `pinnedToDock: true` and `showOnDesktop: true`.
- No external HDRI CDNs, paid APIs, or remote 3D model URLs at runtime; studio lighting must use procedural `<Environment>` + `<Lightformer>`.
- Desktop shell (`>= 768px`) fits within `100dvh` (`overflow: hidden`) with no blocking windows open on initial load; mobile (`< 768px`) switches to an iOS Home Screen layout with 1-tap launch and bottom sheets.
- 3D canvas wrapper must use `pointer-events: none`; mouse tracking uses a mutable ref (zero React re-renders per pointer move); caps DPR (`[1, 2]` desktop / `[1, 1.5]` mobile), pauses when `document.hidden`, respects `prefers-reduced-motion: reduce`, and degrades silently via `SceneErrorBoundary` to Layer 0 CSS backdrop.
- UI chrome uses concise English macOS labels with SF-Pro system font stack + Thai fallback (`Noto Sans Thai`, system Thai sans) so Thai descriptions render crisply.
- Local runtime: Node `v22.13.1`, npm `11.0.0`, Git `2.47.1`.

## Review Focus

- **Typing `/` inside a search input triggers Spotlight:** Pressing `/` while focus is inside `<input>`, `<textarea>`, or `[contenteditable]` must type `/` normally and never open Spotlight (pinned in Task 6).
- **Corrupt or unavailable `localStorage` crashes startup:** Invalid JSON or storage exceptions (e.g., private browsing) must fall back cleanly to defaults without throwing (pinned in Task 2).
- **Double-clicking or re-clicking a Desktop Icon spawns duplicate preview windows:** Single-clicking an already-open or minimized app's icon must focus/restore the single instance, and double-clicking must launch the site directly without duplicating windows (pinned in Tasks 2 and 5).
- **Dragging a window off-screen hides its title bar under the Menu Bar or Dock:** Dragging must clamp coordinates within safe viewport bounds so the title bar always remains grabbable (pinned in Task 2).
- **WebGL failure or missing `.glb` file breaks the portal UI:** `SceneErrorBoundary` and `GlbModel` error handling must degrade gracefully to the CSS backdrop or procedural centerpiece while keeping desktop icons, Dock, and windows fully usable (pinned in Task 3).

---

## File Map

- Config & static metadata: `package.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, `index.html`, `public/favicon.svg`, `public/models/.gitkeep`, `src/index.css`, `src/config/apps.ts`, `src/config/wallpaper.ts`, `README.md`
- State & hooks: `src/state/windowManager.ts`, `src/state/preferences.ts`, `src/hooks/useClock.ts`, `src/hooks/useViewportMode.ts`, `src/hooks/usePointerParallax.ts`, `src/hooks/useGlobalShortcuts.ts`
- 3D scene: `src/components/scene/WallpaperBackdrop.tsx`, `src/components/scene/SceneErrorBoundary.tsx`, `src/components/scene/ProceduralCenterpiece.tsx`, `src/components/scene/GlbModel.tsx`, `src/components/scene/WallpaperCanvas.tsx`
- Icons & windows: `src/components/icons/AppIcon.tsx`, `src/components/windows/AppPreviewContent.tsx`, `src/components/windows/AllServicesContent.tsx`, `src/components/windows/WallpaperSettingsContent.tsx`, `src/components/windows/AboutPortalContent.tsx`
- Desktop, Spotlight, Mobile & root: `src/components/desktop/MenuBar.tsx`, `src/components/desktop/DesktopIcons.tsx`, `src/components/desktop/Dock.tsx`, `src/components/desktop/MacWindow.tsx`, `src/components/spotlight/SpotlightModal.tsx`, `src/components/mobile/MobileHomeScreen.tsx`, `src/App.tsx`, `src/main.tsx`

---

### Task 1: Project Scaffolding, Git Setup, Core Config & Vercel Static Files

**Files:**
- Create: `.gitignore`, `package.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, `index.html`, `public/favicon.svg`, `public/models/.gitkeep`, `src/index.css`, `src/test/setup.ts`, `src/config/apps.ts`, `src/config/wallpaper.ts`
- Test: `src/config/config.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `src/config/apps.ts`: `AppIconKey`, `AppCategory`, `PortalApp`, `PORTAL_APPS: readonly PortalApp[]`, `getAppById(id: string): PortalApp | undefined`, `filterPortalApps(apps: readonly PortalApp[], query: string, category?: AppCategory | 'All'): PortalApp[]`
  - `src/config/wallpaper.ts`: `WallpaperPresetId`, `WallpaperPresetMeta`, `WallpaperConfig`, `WALLPAPER_PRESETS: Record<WallpaperPresetId, WallpaperPresetMeta>`, `WALLPAPER_CONFIG: WallpaperConfig`, `computeNormalizedGlbScale(size: [number, number, number], targetExtent?: number, overrideScale?: number): number`

- [ ] **Step 1: Initialize git repo and commit design docs**
  Run `git init` in `d:\web-portal`, create `.gitignore` (ignoring `node_modules`, `dist`, `.vite`, `.env*`, `.superpowers/`), commit `docs/superpowers/`.
- [ ] **Step 2: Scaffold Vite + React 19 + TS + Tailwind v4 + R3F + Vitest + Vercel config**
  Create `package.json` (`vite@^6.3.0`, `@vitejs/plugin-react@^4.4.0`, `react@^19.0.0`, `react-dom@^19.0.0`, `three@^0.175.0`, `@react-three/fiber@^9.1.0`, `@react-three/drei@^10.0.0`, `tailwindcss@^4.1.0`, `@tailwindcss/vite@^4.1.0`, `typescript@^5.8.0`, `@types/react@^19.0.0`, `@types/react-dom@^19.0.0`, `@types/three@^0.175.0`, `vitest@^3.1.0`, `@testing-library/react@^16.2.0`, `@testing-library/jest-dom@^6.6.0`, `@testing-library/user-event@^14.6.0`, `jsdom@^26.0.0`), `tsconfig.json` (`strict: true`), `vite.config.ts` (React + Tailwind v4 + Vitest `jsdom` + `setupFiles: './src/test/setup.ts'`), `vercel.json` (immutable cache headers for `/assets/*` and `/models/*`), `index.html` (`<title>pacharapon.dev — Portal</title>`, OG tags, `/favicon.svg`), `public/favicon.svg`, `public/models/.gitkeep`, `src/index.css` (Tailwind v4 import, SF-Pro + `Noto Sans Thai` font stack, glassmorphism helper classes), `src/test/setup.ts`. Run `npm install`.
- [ ] **Step 3: Write failing config tests in `src/config/config.test.ts`**
  Assert:
  - `PORTAL_APPS` has length 3 with exact IDs (`portfolio`, `ta-coe`, `ui-snippets`), exact URLs (`https://pacharapon.dev/`, `https://ta-coe.pacharapon.dev/`, `https://ui-snippets.pacharapon.dev/`), and all `pinnedToDock: true`, `showOnDesktop: true`.
  - `getAppById('ta-coe')?.name === 'TA@CoE'` and `getAppById('unknown') === undefined`.
  - `filterPortalApps` matches case-insensitively on `name`, `shortName`, `category`, `description`, and `url`, and filters by `category`.
  - `WALLPAPER_CONFIG.mode === 'procedural'`, `defaultPreset === 'midnight-glass'`, `mouseParallax` defaults (`enabled: true`, `maxYawDeg: 14`, `maxPitchDeg: 9`), and `WALLPAPER_PRESETS` defines `midnight-glass`, `aurora-prism`, `obsidian-rings`.
  - `computeNormalizedGlbScale([4, 2, 1], 2.4)` returns `0.6`, handles zero-size `[0, 0, 0]` safely (returns `1`), and multiplies by `overrideScale` when provided.
- [ ] **Step 4: Run test to verify failure**
  Run: `npx vitest run src/config/config.test.ts` — Expected: FAIL (module not found).
- [ ] **Step 5: Implement `src/config/apps.ts` and `src/config/wallpaper.ts`**
  Implement exact exported types, initial 3 services, 3 preset definitions (`Midnight Glass`, `Aurora Prism`, `Obsidian Rings` with backdrop gradient CSS & 3D color/material config), and helper functions.
- [ ] **Step 6: Verify tests & typecheck pass, then commit**
  Run: `npx vitest run src/config/config.test.ts` and `npm run typecheck` — Expected: PASS. Commit `feat: scaffold project, core app/wallpaper config, and vercel setup`.

---

### Task 2: Window Manager State & Preferences Persistence

**Files:**
- Create: `src/state/windowManager.ts`, `src/state/preferences.ts`
- Test: `src/state/windowManager.test.ts`, `src/state/preferences.test.ts`

**Interfaces:**
- Consumes: `WallpaperPresetId` from `src/config/wallpaper.ts`
- Produces:
  - `src/state/windowManager.ts`:
    - `WindowKind = 'app-preview' | 'all-services' | 'wallpaper' | 'about'`
    - `WindowRecord` (`id: string`, `kind: WindowKind`, `title: string`, `appId?: string`, `x: number`, `y: number`, `width: number`, `expanded: boolean`, `minimized: boolean`, `zIndex: number`)
    - `ViewportBounds = { width: number; height: number; menuBarHeight?: number; dockHeight?: number }`
    - `WindowManagerState = { windows: WindowRecord[]; nextZIndex: number }`
    - `WindowAction` (`OPEN_WINDOW`, `CLOSE_WINDOW`, `FOCUS_WINDOW`, `MINIMIZE_WINDOW`, `RESTORE_WINDOW`, `TOGGLE_EXPAND_WINDOW`, `MOVE_WINDOW`)
    - `INITIAL_WINDOW_STATE: WindowManagerState`
    - `clampWindowPosition(x: number, y: number, windowWidth: number, bounds: ViewportBounds): { x: number; y: number }`
    - `windowManagerReducer(state: WindowManagerState, action: WindowAction): WindowManagerState`
    - `getTopVisibleWindow(state: WindowManagerState): WindowRecord | undefined`
  - `src/state/preferences.ts`:
    - `UserPreferences = { preset: WallpaperPresetId; mouseFollow: boolean; idleFloat: boolean }`
    - `PREFERENCES_STORAGE_KEY = 'pacharapon-portal:prefs:v1'`
    - `getDefaultPreferences(reducedMotion: boolean): UserPreferences`
    - `loadPreferences(storage?: Pick<Storage, 'getItem'> | null, reducedMotion?: boolean): UserPreferences`
    - `savePreferences(prefs: UserPreferences, storage?: Pick<Storage, 'setItem'> | null): void`

- [ ] **Step 1: Write failing tests in `src/state/windowManager.test.ts` and `src/state/preferences.test.ts`**
  Assert:
  - Opening a window creates it with clamped initial coordinates and ascending `zIndex`; opening the same window `id` again does NOT duplicate it—instead restores (`minimized: false`) and focuses it on top.
  - Minimizing hides from `getTopVisibleWindow`; restoring brings it back on top; closing removes it.
  - `TOGGLE_EXPAND_WINDOW` toggles `expanded` and updates width.
  - `clampWindowPosition` keeps `y >= menuBarHeight` (default `30`), `y <= height - dockHeight - 44` (default `dockHeight: 88`), and keeps the title bar horizontally reachable within viewport bounds.
  - `getDefaultPreferences(true)` sets `mouseFollow: false, idleFloat: false`; `getDefaultPreferences(false)` sets `mouseFollow: true, idleFloat: true`.
  - `loadPreferences` reads valid stored prefs, ignores unknown preset IDs, and falls back safely on corrupt JSON or throwing `storage.getItem`.
  - `savePreferences` persists JSON and swallows storage quota/security errors silently.
- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run src/state/` — Expected: FAIL.
- [ ] **Step 3: Implement `src/state/windowManager.ts` and `src/state/preferences.ts`**
  Implement pure reducer with staggered default placement for multiple open windows and safe storage wrapper.
- [ ] **Step 4: Run tests & typecheck, then commit**
  Run: `npx vitest run src/state/` and `npm run typecheck` — Expected: PASS. Commit `feat: add macOS window manager state and preferences persistence`.

---

### Task 3: 3D Wallpaper Layer (Backdrop, ErrorBoundary, Procedural Scene, `.glb` Loader, Lazy Canvas)

**Files:**
- Create: `src/hooks/usePointerParallax.ts`, `src/components/scene/WallpaperBackdrop.tsx`, `src/components/scene/SceneErrorBoundary.tsx`, `src/components/scene/ProceduralCenterpiece.tsx`, `src/components/scene/GlbModel.tsx`, `src/components/scene/WallpaperCanvas.tsx`
- Test: `src/components/scene/SceneErrorBoundary.test.tsx`

**Interfaces:**
- Consumes: `WallpaperPresetId`, `WALLPAPER_PRESETS`, `WALLPAPER_CONFIG`, `computeNormalizedGlbScale` from `src/config/wallpaper.ts`
- Produces:
  - `src/hooks/usePointerParallax.ts`: `PointerRef = MutableRefObject<{ x: number; y: number }>`, `usePointerParallax(enabled: boolean): PointerRef`
  - `src/components/scene/WallpaperBackdrop.tsx`: `WallpaperBackdrop({ preset }: { preset: WallpaperPresetId })`
  - `src/components/scene/SceneErrorBoundary.tsx`: `SceneErrorBoundary({ children, fallback?, onError? })`
  - `src/components/scene/WallpaperCanvas.tsx` (default export for `React.lazy`): `WallpaperCanvasProps = { preset: WallpaperPresetId; mouseFollow: boolean; idleFloat: boolean; isMobile: boolean; onFallback?: () => void }`

- [ ] **Step 1: Write failing tests in `src/components/scene/SceneErrorBoundary.test.tsx`**
  Assert:
  - `SceneErrorBoundary` renders children normally when healthy; when a child throws (simulating WebGL init failure or broken `.glb` load), it catches without propagating, renders `fallback` (default `null`), and invokes `onError`.
  - `WallpaperBackdrop` renders with `data-preset="<preset>"` and `aria-hidden="true"` for all 3 presets (`midnight-glass`, `aurora-prism`, `obsidian-rings`).
  - `usePointerParallax` updates its ref `{ x, y }` into `[-1, 1]` on `window` `pointermove` without causing component re-renders, and resets toward `{ x: 0, y: 0 }` when disabled.
- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run src/components/scene/SceneErrorBoundary.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement 3D wallpaper modules**
  - `usePointerParallax`: registers passive `window` `pointermove` listener updating a mutable ref (zero `setState` calls).
  - `WallpaperBackdrop`: instant-paint fixed full-viewport CSS radial/mesh gradient matching each preset.
  - `SceneErrorBoundary`: React class ErrorBoundary returning `fallback ?? null`.
  - `ProceduralCenterpiece`: Three.js sculptural centerpiece (translucent/iridescent geometric core + orbiting metallic rings + subtle ambient accent nodes) styled per preset with procedural `<Environment resolution={256}>` and `<Lightformer>` studio lights (zero external HDR files).
  - `GlbModel`: loads `path` via `useGLTF`, clones scene, computes `THREE.Box3` to center at `(0,0,0)` and scale via `computeNormalizedGlbScale`, wrapped in its own `SceneErrorBoundary` falling back to `ProceduralCenterpiece`.
  - `WallpaperCanvas`: fixed `<Canvas>` inside a `pointer-events-none` container (`dpr={isMobile ? [1, 1.5] : [1, 2]}`, `frameloop` paused when `document.hidden`), smooth damped lerp rotation in `useFrame` clamped to `WALLPAPER_CONFIG.mouseParallax` bounds (`±14°` yaw, `±9°` pitch) + optional `<Float>` when `idleFloat` is true. Detects missing WebGL context gracefully.
- [ ] **Step 4: Run tests & typecheck, then commit**
  Run: `npx vitest run src/components/scene/SceneErrorBoundary.test.tsx` and `npm run typecheck` — Expected: PASS. Commit `feat: add 3D wallpaper canvas with procedural presets, glb loader, and WebGL fallback`.

---

### Task 4: macOS Squircle App Icons & Window Content Views

**Files:**
- Create: `src/components/icons/AppIcon.tsx`, `src/components/windows/AppPreviewContent.tsx`, `src/components/windows/AllServicesContent.tsx`, `src/components/windows/WallpaperSettingsContent.tsx`, `src/components/windows/AboutPortalContent.tsx`
- Test: `src/components/windows/WindowContents.test.tsx`

**Interfaces:**
- Consumes: `PortalApp`, `PORTAL_APPS`, `filterPortalApps` (`src/config/apps.ts`), `WallpaperPresetId`, `WALLPAPER_PRESETS`, `WALLPAPER_CONFIG` (`src/config/wallpaper.ts`), `UserPreferences` (`src/state/preferences.ts`)
- Produces:
  - `AppIcon({ icon, name, accentColor, size? }: { icon: string; name: string; accentColor: string; size?: number })`
  - `AppPreviewContent({ app, onLaunch }: { app: PortalApp; onLaunch: (app: PortalApp) => void })`
  - `AllServicesContent({ apps, onLaunch, onOpenInfo }: { apps: readonly PortalApp[]; onLaunch: (app: PortalApp) => void; onOpenInfo: (app: PortalApp) => void })`
  - `WallpaperSettingsContent({ prefs, webglAvailable, onUpdatePrefs }: { prefs: UserPreferences; webglAvailable: boolean; onUpdatePrefs: (patch: Partial<UserPreferences>) => void })`
  - `AboutPortalContent({ appCount, wallpaperMode }: { appCount: number; wallpaperMode: 'procedural' | 'glb' })`

- [ ] **Step 1: Write failing tests in `src/components/windows/WindowContents.test.tsx`**
  Assert:
  - `AppIcon` renders bespoke SVG artwork for `portfolio`, `ta-coe`, `ui-snippets` and renders a fallback squircle containing the initial letter for an unknown icon key.
  - `AppPreviewContent` shows app name, category badge, URL, calls `onLaunch(app)` when clicking `Open Website`, and copies `app.url` via `navigator.clipboard.writeText` showing `"Copied"` feedback.
  - `AllServicesContent` filters by search text and category chips (`All`, `Personal`, `Teaching`, `Tools`), and wires both `Open` and `Info` buttons.
  - `WallpaperSettingsContent` lists all 3 presets, calls `onUpdatePrefs` on preset select and `Mouse Follow` / `Idle Float` toggle, displays active mode (`Procedural` vs `Custom GLB`) + `public/models/` drop-in guidance, and shows a subtle notice when `webglAvailable === false`.
  - `AboutPortalContent` renders `pacharapon.dev Portal`, active service count, and shortcut hints (`⌘K`, `/`, `Esc`).
- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run src/components/windows/WindowContents.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement `AppIcon` and the 4 window content components**
  Build crisp macOS-styled glass cards, squircle SVGs, clipboard copy state with timeout reset, and clean bilingual-friendly typography.
- [ ] **Step 4: Run tests & typecheck, then commit**
  Run: `npx vitest run src/components/windows/WindowContents.test.tsx` and `npm run typecheck` — Expected: PASS. Commit `feat: add macOS squircle app icons and window content views`.

---

### Task 5: macOS Desktop Shell (Menu Bar, Desktop Icons, Magnifying Dock, Draggable Windows)

**Files:**
- Create: `src/hooks/useClock.ts`, `src/components/desktop/MenuBar.tsx`, `src/components/desktop/DesktopIcons.tsx`, `src/components/desktop/Dock.tsx`, `src/components/desktop/MacWindow.tsx`
- Test: `src/components/desktop/DesktopShell.test.tsx`

**Interfaces:**
- Consumes: `PortalApp` (`src/config/apps.ts`), `WindowRecord`, `ViewportBounds`, `clampWindowPosition` (`src/state/windowManager.ts`), `AppIcon` (`src/components/icons/AppIcon.tsx`)
- Produces:
  - `useClock(): { menuBarTime: string; statusBarTime: string }`
  - `MenuBar({ onOpenAbout, onOpenServices, onOpenWallpaper, onOpenSpotlight, motionEnabled, onToggleMotion })`
  - `DesktopIcons({ apps, selectedAppId, onSelectApp, onOpenPreview, onLaunchApp })`
  - `Dock({ apps, windows, onLaunchApp, onOpenServices, onOpenWallpaper, onRestoreWindow })`
  - `MacWindow({ windowRecord, isFocused, bounds, onFocus, onClose, onMinimize, onToggleExpand, onMove, children })`

- [ ] **Step 1: Write failing tests in `src/components/desktop/DesktopShell.test.tsx`**
  Assert:
  - `MenuBar` buttons trigger `onOpenAbout`, `onOpenServices`, `onOpenWallpaper`, `onOpenSpotlight`, and `onToggleMotion`, and render the formatted clock.
  - `DesktopIcons`: single-click calls `onSelectApp(app.id)` and `onOpenPreview(app)`; double-click calls `onLaunchApp(app)`; pressing `Enter` on a focused icon calls `onOpenPreview(app)`.
  - `Dock`: clicking a pinned app icon calls `onLaunchApp(app)` (1-click direct launch); clicking utility icons calls `onOpenServices` / `onOpenWallpaper`; indicator dot appears for open/minimized utility or preview windows and clicking a minimized indicator calls `onRestoreWindow(windowId)`.
  - `MacWindow`: renders title bar + traffic lights (`Close`, `Minimize`, `Expand`) invoking their callbacks, calls `onFocus` on pointer down, and hides when `windowRecord.minimized === true`.
- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run src/components/desktop/DesktopShell.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement `useClock`, `MenuBar`, `DesktopIcons`, `Dock`, and `MacWindow`**
  - `DesktopIcons`: anchored top-right in a vertical flex-column-wrap grid (`flex-col flex-wrap-reverse` so overflow columns expand left, never blocking center).
  - `Dock`: glass pill centered at bottom with smooth proximity scale magnification on mouse hover, tooltip pill above hovered icon, subtle launch bounce class, divider, utility buttons, and minimized window tray/dots.
  - `MacWindow`: pointer-capture title bar dragging clamped via `clampWindowPosition`, macOS traffic-light buttons with accessible `aria-label`s.
- [ ] **Step 4: Run tests & typecheck, then commit**
  Run: `npx vitest run src/components/desktop/DesktopShell.test.tsx` and `npm run typecheck` — Expected: PASS. Commit `feat: add macOS desktop shell (MenuBar, DesktopIcons, Dock, MacWindow)`.

---

### Task 6: Spotlight Quick Launcher & Global Keyboard Shortcuts

**Files:**
- Create: `src/hooks/useGlobalShortcuts.ts`, `src/components/spotlight/SpotlightModal.tsx`
- Test: `src/components/spotlight/SpotlightModal.test.tsx`

**Interfaces:**
- Consumes: `PortalApp`, `filterPortalApps` (`src/config/apps.ts`), `AppIcon` (`src/components/icons/AppIcon.tsx`)
- Produces:
  - `useGlobalShortcuts({ isSpotlightOpen, onToggleSpotlight, onCloseSpotlight, onCloseTopWindow })`
  - `SpotlightModal({ isOpen, apps, onClose, onLaunchApp, onOpenPreview })`

- [ ] **Step 1: Write failing tests in `src/components/spotlight/SpotlightModal.test.tsx`**
  Assert:
  - `⌘K`, `Ctrl+K`, and `/` open Spotlight via `useGlobalShortcuts`.
  - Pressing `/` while focus is inside an `<input>` does **NOT** trigger Spotlight (Review Focus #1).
  - Pressing `Esc` closes Spotlight when open, or calls `onCloseTopWindow` when Spotlight is closed.
  - Typing in `SpotlightModal` filters apps by name/category/URL; `ArrowDown`/`ArrowUp` cycles active index; `Enter` calls `onLaunchApp` with the highlighted app and closes Spotlight; clicking the backdrop calls `onClose`.
- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run src/components/spotlight/SpotlightModal.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement `useGlobalShortcuts.ts` and `SpotlightModal.tsx`**
  Ensure `/` checks `target` tagName (`INPUT`, `TEXTAREA`, `SELECT`) and `isContentEditable` before intercepting. Auto-focus input when opened and reset query on close.
- [ ] **Step 4: Run tests & typecheck, then commit**
  Run: `npx vitest run src/components/spotlight/SpotlightModal.test.tsx` and `npm run typecheck` — Expected: PASS. Commit `feat: add Spotlight quick launcher and global keyboard shortcuts`.

---

### Task 7: Mobile iOS Home Screen, Full App Integration, README & Final Verification

**Files:**
- Create: `src/hooks/useViewportMode.ts`, `src/components/mobile/MobileHomeScreen.tsx`, `src/App.tsx`, `src/main.tsx`, `README.md`
- Test: `src/components/mobile/MobileHomeScreen.test.tsx`

**Interfaces:**
- Consumes: all config, state, hooks, scene, desktop, window, and spotlight modules from Tasks 1–6
- Produces:
  - `useViewportMode(): { isMobile: boolean; bounds: ViewportBounds }`
  - `MobileHomeScreen({ apps, prefs, webglAvailable, onLaunchApp, onUpdatePrefs, onOpenSpotlight })`
  - `App()` (root portal component)

- [ ] **Step 1: Write failing tests in `src/components/mobile/MobileHomeScreen.test.tsx`**
  Assert:
  - Renders compact top status bar (`pacharapon.dev` + clock), all 3 app icons in a grid, and bottom glass Dock.
  - Single-tapping an app icon calls `onLaunchApp(app)` immediately.
  - Tapping Dock `Services` or `Wallpaper` opens the corresponding slide-up bottom sheet, and tapping its close button / backdrop dismisses it.
- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run src/components/mobile/MobileHomeScreen.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement `useViewportMode.ts`, `MobileHomeScreen.tsx`, `src/App.tsx`, `src/main.tsx`, and `README.md`**
  - `App.tsx`: renders Layer 0 `WallpaperBackdrop`, lazy-loaded Layer 1 `WallpaperCanvas` inside `SceneErrorBoundary` + `<Suspense fallback={null}>`, switches between desktop macOS shell (`>= 768px`) and `MobileHomeScreen` (`< 768px`), wires `windowManagerReducer`, `preferences` persistence, empty-desktop deselect, external launch helper (`window.open(url, '_blank', 'noopener,noreferrer')`), and `SpotlightModal`. Initial load has zero windows open.
  - `README.md`: concise guide covering local dev (`npm install`, `npm run dev`), adding a service in `src/config/apps.ts`, dropping a `.glb` file into `public/models/` + editing `src/config/wallpaper.ts`, and deploying statically to Vercel.
- [ ] **Step 4: Run full verification suite & production static build**
  - Run: `npm run test` — Expected: all test suites PASS.
  - Run: `npm run typecheck` — Expected: exit code 0, zero TS errors.
  - Run: `npm run build` — Expected: exit code 0, produces `dist/index.html` + code-split chunks (including separate lazy chunk for Three.js / R3F).
- [ ] **Step 5: Commit final integration**
  Commit `feat: integrate desktop/mobile portal shell, lazy 3D wallpaper, and README`.
