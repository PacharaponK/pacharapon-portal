# pacharapon.dev — macOS-Style 3D Static Web Portal Design

- **Date:** 2026-12-04
- **Project Size:** Full greenfield static web project (single-page interactive macOS-style desktop + Three.js 3D wallpaper, built as static assets and deployed to Vercel)
- **Workspace:** `d:\web-portal`

---

## 1. Intent & Why

This portal is a **personal and close-circle static hub** that consolidates Pacharapon's web services (`pacharapon.dev` ecosystem) into a fast, memorable, daily-usable launcher.

Because the primary audience is the owner and people close to them—not general public marketing—the interface avoids long bio/marketing copy. Instead, it leads with personality (a macOS-inspired desktop with a live 3D centerpiece wallpaper) and immediate utility (one-click launching, optional window previews, keyboard quick-launch, and zero-friction addition of future services).

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- Provide fast access and optional preview windows for the 3 initial services:
  1. **Portfolio Website** — `https://pacharapon.dev/`
  2. **TA@CoE** — `https://ta-coe.pacharapon.dev/`
  3. **UI Snippets** — `https://ui-snippets.pacharapon.dev/`
- Deliver a cohesive **macOS-style desktop UI**: top Menu Bar, right-aligned Desktop Icons, magnifying Dock, and draggable translucent Preview & Utility Windows.
- Render a **full-viewport 3D wallpaper** that subtly tilts/rotates in response to mouse movement, featuring a polished built-in procedural 3D centerpiece out of the box and supporting drop-in `.glb` models later via a one-line config change.
- Make adding, reordering, or editing services trivial through a single typed config file (`src/config/apps.ts`).
- Adapt cleanly to mobile viewports (`< 768px`) and deploy as a 100% static `dist/` bundle on Vercel.

### Non-Goals
- Full macOS operating system emulation (no virtual filesystem, terminal emulator, audio engine, user accounts, or authentication).
- Backend servers, SSR, databases, CMS, or CORS-proxied live uptime health-check APIs.
- Runtime GUI editor for adding/deleting apps (services are managed in source config).

### Anti-Goals
- Heavy WebGL bundles or external `.hdr` / model downloads that delay first paint or lag on laptops/phones.
- Desktop icons or permanently open windows obscuring the 3D centerpiece on initial load.
- Extra mandatory clicks blocking daily quick-launch usage.
- Blank, crashed, or unusable UI when WebGL is disabled/unsupported or when `prefers-reduced-motion: reduce` is active.

---

## 3. Constraints

- **100% Static Output:** `vite build` produces static files in `dist/` for Vercel deployment with zero server runtime.
- **Environment:** `d:\web-portal` is currently empty; local environment has Node `v22.13.1`, npm `11.0.0`, and Git `2.47.1`.
- **Self-Contained Assets:** No paid APIs, external HDRI CDNs, or remote 3D model URLs required at runtime.
- **Graceful Degradation:** Must work cleanly on touch devices (`< 768px`), respect `prefers-reduced-motion: reduce`, and fall back to the CSS backdrop if WebGL fails.

---

## 4. Approaches Considered & Selected

### Approach 1 (Selected): Vite + React + TypeScript + Tailwind CSS + React Three Fiber (`@react-three/fiber`, `@react-three/drei`)
- **How it works:** Vite compiles a static React + TypeScript SPA into `dist/` for zero-config Vercel deployment. React manages the macOS window stack, Dock magnification, Spotlight quick launcher, and responsive mobile layout, while React Three Fiber + Drei power the lazy-loaded 3D wallpaper and `.glb` loader (`useGLTF`, procedural `<Environment>`).
- **Trade-offs:** Slightly larger initial JS bundle than raw Three.js (mitigated by rendering an instant CSS backdrop first and lazy-loading the 3D canvas), in exchange for clean multi-window state management, declarative 3D scene composition, and straightforward `.glb` normalization.

### Approach 2 (Not Selected): Vite + Vanilla TypeScript + Tailwind CSS + Raw Three.js
- **Trade-offs:** Smallest bundle size, but manually managing DOM state for draggable/stackable/minimizable windows, Dock proximity magnification, Spotlight keyboard navigation, and mobile bottom-sheet switching becomes brittle and harder to extend.

### Approach 3 (Not Selected): Astro + React/Three.js Client Island
- **Trade-offs:** Useful if adding multi-page SEO content (`/blog`, `/docs`), but adds build indirection without meaningful benefit for a single-screen interactive launcher.

---

## 5. User Decisions vs. Agent Calls

### User Decisions (Confirmed)
- **Target audience:** Personal hub for the owner and close circle.
- **Initial services:**
  - Portfolio Website (`https://pacharapon.dev/`)
  - TA@CoE (`https://ta-coe.pacharapon.dev/`)
  - UI Snippets (`https://ui-snippets.pacharapon.dev/`)
- **Desktop UI style:** macOS-style desktop.
- **Wallpaper:** Full-screen 3D model that subtly rotates/tilts following the mouse.
- **3D asset state:** No `.glb` model yet — build a procedural 3D centerpiece now and support swapping in a `.glb` file later.
- **Click behavior:** Hybrid ("both") — quick launch AND macOS preview/utility windows.
- **Hosting:** Static deployment on Vercel.
- **Tech stack:** Approach 1 — Vite + React + TypeScript + Tailwind CSS + React Three Fiber.

### Agent Calls (Proposals Open for Correction)
1. **Hybrid click split:** Dock app icon single-click launches the external site immediately in a new tab; Desktop app icon single-click selects the icon and opens/focuses its macOS App Preview window, while Desktop icon double-click launches the site immediately.
2. **Spotlight Quick Launcher (`⌘K` / `Ctrl+K` / `/`):** Centered macOS Spotlight modal for keyboard-first filtering and launching (`↑`/`↓` + `Enter`).
3. **3 Procedural 3D Presets + Persistence:** Include 3 switchable presets (`Midnight Glass`, `Aurora Prism`, `Obsidian Rings`) and persist wallpaper/motion settings in `localStorage`.
4. **Responsive Mobile Mode (`< 768px`):** Switch from draggable desktop windows to an iOS Home Screen layout (1-tap app grid, bottom glass Dock, and bottom sheets for *All Services* / *Wallpaper Settings*).
5. **Visual Identity & Language:** Dark-first macOS Sonoma/Sequoia glassmorphism, custom inline SVG squircle icons for the 3 initial apps, and concise English macOS UI chrome with full Thai typography support (`Noto Sans Thai` / system Thai sans) for descriptions and content.

---

## 6. Architecture & UX Design

### 6.1 Configuration & Extensibility (`src/config/`)

#### `src/config/apps.ts`
Single source of truth for all services shown on Desktop, Dock, All Services, and Spotlight. Adding a 4th or 5th service requires appending a single object to `PORTAL_APPS`:

```ts
export type AppIconKey = 'portfolio' | 'ta-coe' | 'ui-snippets' | (string & {});

export interface PortalApp {
  id: string;
  name: string;
  shortName: string;
  url: string;
  description: string;
  category: 'Personal' | 'Teaching' | 'Tools' | 'Service';
  accentColor: string;
  icon: AppIconKey;
  pinnedToDock: boolean;
  showOnDesktop: boolean;
}
```

Initial entries:
1. `portfolio` — `Portfolio Website` (`https://pacharapon.dev/`, `Personal`, `pinnedToDock: true`, `showOnDesktop: true`)
2. `ta-coe` — `TA@CoE` (`https://ta-coe.pacharapon.dev/`, `Teaching`, `pinnedToDock: true`, `showOnDesktop: true`)
3. `ui-snippets` — `UI Snippets` (`https://ui-snippets.pacharapon.dev/`, `Tools`, `pinnedToDock: true`, `showOnDesktop: true`)

If an app uses a future `icon` key without a dedicated custom illustration, render a clean squircle fallback icon using `accentColor` and the app's initials/first letter.

#### `src/config/wallpaper.ts`
Single configuration for default 3D wallpaper mode, presets, mouse parallax bounds, and `.glb` drop-in path:

```ts
export type WallpaperPresetId = 'midnight-glass' | 'aurora-prism' | 'obsidian-rings';

export interface WallpaperConfig {
  mode: 'procedural' | 'glb';
  defaultPreset: WallpaperPresetId;
  glb?: {
    path: string; // e.g. '/models/centerpiece.glb' in public/models/
    scale?: number;
    position?: [number, number, number];
    rotationOffset?: [number, number, number];
  };
  mouseParallax: {
    enabled: boolean;
    maxYawDeg: number;   // default: 14
    maxPitchDeg: number; // default: 9
    damping: number;     // smooth lerp factor
  };
}
```

---

### 6.2 Layered Desktop Viewport (`>= 768px`)

All desktop layers fit cleanly within `100dvh` (`overflow: hidden` on the desktop shell) so the portal feels like a native OS desktop:

```text
┌──────────────────────────────────────────────────────────┐
│ ⌘  pacharapon.dev   Services   Wallpaper    [⌘K]  22:30 │  Layer 4: Menu Bar
├──────────────────────────────────────────────────────────┤
│                                               [ 🌐 ]     │  Layer 2: Desktop Icons
│                                             Portfolio    │  (Top-right column,
│                   ╭───────────╮               [ 🎓 ]     │   wraps left if >5)
│                   │  3D Model │               TA@CoE     │
│                   │ Wallpaper │               [ 🎨 ]     │
│                   ╰───────────╯             UI Snippets  │
│                                                          │
│             ╭─────────────────────────────╮              │
│             │  [🌐]   [🎓]   [🎨]  │ [⚙️] │              │  Layer 4: Dock
│             ╰─────────────────────────────╯              │
└──────────────────────────────────────────────────────────┘
```

- **Layer 0 — Instant CSS Backdrop:** Full-viewport radial/mesh gradient matched to the active wallpaper preset (`Midnight Glass`, `Aurora Prism`, `Obsidian Rings`). Renders immediately before JS/WebGL loads and acts as the fallback when WebGL is unavailable.
- **Layer 1 — 3D Wallpaper Canvas:** Fixed full-viewport `<Canvas>` with `pointer-events: none` on the canvas wrapper so UI clicks never get swallowed. A global `window` `pointermove` listener writes normalized coordinates `{ x, y }` in `[-1, 1]` into a mutable `useRef` (zero React re-renders per mouse move). Inside `useFrame`, the centerpiece group smoothly lerps toward target yaw (`±14°`) and pitch (`±9°`) on top of gentle idle motion (`Float`), centered optically between the Menu Bar and Dock.
- **Layer 2 — Desktop Icons:** Vertical icon column anchored top-right (classic macOS placement, keeping the central 3D model clear), wrapping into a second column to the left as more apps are added. Clicking empty desktop space clears the active selection.
- **Layer 3 — macOS Window Layer:** Draggable translucent glass windows (`backdrop-blur-2xl`, hairline translucent border, deep shadow).
  - **Title Bar & Traffic Lights:** Red = close, Yellow = minimize to Dock, Green = toggle compact/expanded width.
  - **Focus & Stacking:** Clicking or starting a drag promotes that window to the highest `z-index`.
  - **Drag Clamping:** Dragging via the title bar clamps position so the title bar cannot leave the safe area between the Menu Bar and the top of the Dock.
- **Layer 4 — Menu Bar & Dock:**
  - **Menu Bar (`30px` height):**
    - Left: brand emblem + `pacharapon.dev` (opens/focuses *About This Portal*), `Services` (opens/focuses *All Services*), `Wallpaper` (opens/focuses *Wallpaper Settings*).
    - Right: Spotlight trigger pill (`⌘K`), quick Motion pause/resume toggle, and live local date/time clock.
  - **Dock:** Floating centered glass pill at the bottom containing pinned app icons (`Portfolio`, `TA@CoE`, `UI Snippets`), a subtle vertical separator, utility icons (*All Services*, *Wallpaper Settings*), and indicator dots below any open or minimized window (clicking a minimized window's Dock utility/window indicator restores it; clicking an app icon in the Dock opens its website directly). Includes macOS-style proximity hover magnification and floating tooltip labels.
- **Layer 5 — Spotlight Quick Launcher (*Agent Call*):** Triggered via `⌘K`, `Ctrl+K`, `/` (when no input is focused), or the Menu Bar button. Centered glass search bar filtering `PORTAL_APPS` by name, shortName, category, description, or URL. Supports `↑`/`↓` selection, `Enter` to open in a new tab, and `Esc` or backdrop click to dismiss.

---

### 6.3 Hybrid Interaction & Window Types

Initial load opens with **no blocking windows** so the user sees the 3D wallpaper and clean macOS desktop immediately.

| Trigger | Behavior |
|---|---|
| **Dock App Icon click** | Opens `app.url` immediately in a new tab (`target="_blank" rel="noopener noreferrer"`) with subtle Dock bounce feedback. |
| **Desktop Icon single-click** | Selects the icon and opens/focuses that app's **App Preview Window**. |
| **Desktop Icon double-click** | Opens `app.url` immediately in a new tab. |
| **Keyboard `Enter` on selected Desktop Icon** | Opens/focuses its **App Preview Window** (or `⌘O` / `Open Website ↗` launches directly). |
| **Menu Bar / Dock Utility clicks** | Opens/focuses *All Services*, *Wallpaper Settings*, or *About This Portal*. |

#### Window Types
1. **App Preview Window (per app, single instance per `app.id`):**
   - Shows the app's squircle icon, full name, category badge, concise description, copyable URL row (with `Copy URL` button + `"Copied"` feedback), and primary `Open Website ↗` button.
   - Prevents duplicate windows for the same app—re-clicking focuses/restores the existing window.
2. **All Services Window (Finder-style directory):**
   - Search input + category filter chips (`All`, `Personal`, `Teaching`, `Tools`, etc.) + list/grid of all configured services.
   - Each card offers both `Open ↗` (direct launch) and `Info` (opens its App Preview Window). Ensures the portal stays effortless even if 10+ services are added later.
3. **Wallpaper Settings Window:**
   - Preset switcher: `Midnight Glass`, `Aurora Prism`, `Obsidian Rings`.
   - Toggles: `Mouse Follow` (parallax on/off) and `Idle Float` (ambient animation on/off).
   - `.glb` Model Status panel: displays current active mode (`Procedural` vs `Custom GLB`) and concise instructions for dropping a `.glb` file into `public/models/` and updating `src/config/wallpaper.ts`.
   - Persists preset and toggles to `localStorage` (with safe try/catch fallback).
4. **About This Portal Window:**
   - Compact "About This Mac"-inspired card showing `pacharapon.dev Portal`, active service count, 3D wallpaper mode, and quick keyboard shortcut reference (`⌘K` / `/` Spotlight, `Esc` close overlay/window).

---

### 6.4 3D Wallpaper Implementation & `.glb` Drop-In Support

- **Lazy Loading & Resilience:** The 3D `<WallpaperCanvas />` is loaded with `React.lazy` + `<Suspense fallback={null}>` wrapped in a `SceneErrorBoundary`. If WebGL is unavailable or throws an error, the desktop silently continues running over Layer 0 (CSS backdrop) with zero broken UI.
- **Procedural Default Scene (No `.glb` needed):**
  - Renders a sculptural macOS-inspired centerpiece using `@react-three/fiber` and `@react-three/drei`: a central translucent/iridescent geometric core (e.g., beveled/twisted glass-metal form) surrounded by subtle orbiting rings and accent light nodes.
  - Each of the 3 presets (`Midnight Glass`, `Aurora Prism`, `Obsidian Rings`) configures distinct palette, material roughness/transmission/iridescence, and studio `<Lightformer>` lighting inside a procedural `<Environment>`—requiring zero external `.hdr` downloads.
- **Custom `.glb` Drop-In Loader:**
  - When `WALLPAPER_CONFIG.mode === 'glb'` and `glb.path` is set, a dedicated `GlbModel` component loads the file with `useGLTF(path)` inside its own `ErrorBoundary` + `Suspense`.
  - On load, it computes a `THREE.Box3` bounding box, centers the model at `(0, 0, 0)`, and normalizes scale automatically to fit the viewport framing (respecting optional manual `scale`, `position`, and `rotationOffset` overrides).
  - If the `.glb` fails to load (e.g., missing file path), it gracefully falls back to the active procedural preset without crashing.
- **Performance & Accessibility Guards:**
  - Caps pixel ratio (`dpr={[1, 2]}` on desktop, `dpr={[1, 1.5]}` on mobile).
  - Pauses animation updates when the browser tab is hidden (`visibilitychange`).
  - Honors `prefers-reduced-motion: reduce` by disabling mouse parallax and idle float by default unless explicitly toggled on.

---

### 6.5 Responsive Mobile Experience (`< 768px`)

On narrow/touch viewports (`< 768px`), dragging small desktop windows is awkward, so the layout switches automatically to an **iOS Home Screen** mode over the same 3D wallpaper:
- **Top Status Bar:** Minimal `pacharapon.dev` label on the left, live clock + Motion/Settings icon on the right.
- **App Icon Grid:** Clean squircle icons with labels; **1-tap opens the website directly** in a new tab, while an info/directory sheet lets users read descriptions or copy URLs.
- **Bottom Glass Dock:** Quick-access buttons for *All Services*, *Spotlight/Search*, and *Wallpaper Settings*.
- **Bottom Sheets:** Utility views (*All Services*, *Wallpaper Settings*, *About*) open as slide-up glass sheets instead of draggable windows.
- **3D Wallpaper on Mobile:** Uses lighter DPR (`[1, 1.5]`) and gentle idle float (since hover mouse movement does not apply on touch screens).

---

### 6.6 Vercel Deployment & Documentation

- **Build & Routing:** Standard Vite static build (`npm run build` → `dist/`). Add `vercel.json` with immutable cache headers for `/assets/*` and `/models/*` (`Cache-Control: public, max-age=31536000, immutable`).
- **Assets & Metadata:** Proper `<title>` (`pacharapon.dev — Portal`), favicon SVG matching the portal emblem, and Open Graph tags suitable for sharing in chat with close friends.
- **Repository Docs (`README.md`):** Document how to run locally, add a new service in `src/config/apps.ts`, drop in a `.glb` model in `public/models/` and enable it in `src/config/wallpaper.ts`, and deploy to Vercel.

---

## 7. What Is Left to the Builder

The builder has full discretion over implementation details that do not alter the product contract above, including:
- Exact component file organization under `src/components/`, `src/hooks/`, and `src/state/`.
- Exact Three.js geometries, shader/material numbers, `<Lightformer>` positions, and damping curves for the 3 procedural presets.
- Exact Tailwind CSS spacing, glassmorphism opacity tokens, Dock proximity magnification math, and spring transitions.
- Exact inline SVG artwork for the 3 initial squircle icons (`portfolio`, `ta-coe`, `ui-snippets`) and the fallback icon component.
- Automated test setup (Vitest + React Testing Library) covering app/wallpaper config validation, window manager state transitions (open, focus, minimize, restore, close, no-duplicate preview), Spotlight filtering/keyboard navigation, `localStorage` persistence, and `SceneErrorBoundary` fallback behavior.
