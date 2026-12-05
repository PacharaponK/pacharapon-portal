export type WindowKind = 'app-preview' | 'all-services' | 'wallpaper' | 'about';

export interface ViewportBounds {
  width: number;
  height: number;
  menuBarHeight?: number;
  dockHeight?: number;
}

export interface WindowRecord {
  id: string;
  kind: WindowKind;
  title: string;
  appId?: string;
  x: number;
  y: number;
  width: number;
  expanded: boolean;
  minimized: boolean;
  zIndex: number;
}

export interface WindowManagerState {
  windows: WindowRecord[];
  nextZIndex: number;
}

export type WindowAction =
  | {
      type: 'OPEN_WINDOW';
      payload: {
        id: string;
        kind: WindowKind;
        title: string;
        appId?: string;
        bounds: ViewportBounds;
      };
    }
  | { type: 'CLOSE_WINDOW'; id: string }
  | { type: 'FOCUS_WINDOW'; id: string }
  | { type: 'MINIMIZE_WINDOW'; id: string }
  | { type: 'RESTORE_WINDOW'; id: string }
  | { type: 'TOGGLE_EXPAND_WINDOW'; id: string; bounds: ViewportBounds }
  | { type: 'MOVE_WINDOW'; id: string; x: number; y: number; bounds: ViewportBounds }
  | { type: 'CLAMP_ALL_WINDOWS'; bounds: ViewportBounds };

export const INITIAL_WINDOW_STATE: WindowManagerState = {
  windows: [],
  nextZIndex: 10,
};

const COMPACT_WIDTHS: Record<WindowKind, number> = {
  'app-preview': 420,
  'all-services': 580,
  wallpaper: 460,
  about: 380,
};

const EXPANDED_WIDTHS: Record<WindowKind, number> = {
  'app-preview': 540,
  'all-services': 760,
  wallpaper: 580,
  about: 480,
};

const MIN_TITLEBAR_VISIBLE_X = 120;
const MIN_TITLEBAR_HEIGHT = 44;

export function clampWindowPosition(
  x: number,
  y: number,
  windowWidth: number,
  bounds: ViewportBounds,
): { x: number; y: number } {
  const menuBarHeight = bounds.menuBarHeight ?? 30;
  const dockHeight = bounds.dockHeight ?? 88;

  const minX = Math.min(0, MIN_TITLEBAR_VISIBLE_X - windowWidth);
  const maxX = Math.max(minX, bounds.width - MIN_TITLEBAR_VISIBLE_X);
  const minY = menuBarHeight;
  const maxY = Math.max(minY, bounds.height - dockHeight - MIN_TITLEBAR_HEIGHT);

  return {
    x: Math.round(Math.min(maxX, Math.max(minX, x))),
    y: Math.round(Math.min(maxY, Math.max(minY, y))),
  };
}

function getDefaultWidth(kind: WindowKind, expanded: boolean, bounds: ViewportBounds): number {
  const target = expanded ? EXPANDED_WIDTHS[kind] : COMPACT_WIDTHS[kind];
  return Math.min(target, Math.max(300, bounds.width - 32));
}

export function windowManagerReducer(
  state: WindowManagerState,
  action: WindowAction,
): WindowManagerState {
  switch (action.type) {
    case 'OPEN_WINDOW': {
      const { id, kind, title, appId, bounds } = action.payload;
      const existing = state.windows.find((w) => w.id === id);

      if (existing) {
        return {
          windows: state.windows.map((w) =>
            w.id === id
              ? { ...w, minimized: false, zIndex: state.nextZIndex }
              : w,
          ),
          nextZIndex: state.nextZIndex + 1,
        };
      }

      const width = getDefaultWidth(kind, false, bounds);
      const stagger = (state.windows.length % 5) * 26;
      const rawX = (bounds.width - width) / 2 - 40 + stagger;
      const rawY = Math.max(bounds.menuBarHeight ?? 30, 86 + stagger);
      const clamped = clampWindowPosition(rawX, rawY, width, bounds);

      const newWindow: WindowRecord = {
        id,
        kind,
        title,
        appId,
        x: clamped.x,
        y: clamped.y,
        width,
        expanded: false,
        minimized: false,
        zIndex: state.nextZIndex,
      };

      return {
        windows: [...state.windows, newWindow],
        nextZIndex: state.nextZIndex + 1,
      };
    }

    case 'CLOSE_WINDOW':
      return {
        ...state,
        windows: state.windows.filter((w) => w.id !== action.id),
      };

    case 'FOCUS_WINDOW':
      return {
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, zIndex: state.nextZIndex } : w,
        ),
        nextZIndex: state.nextZIndex + 1,
      };

    case 'MINIMIZE_WINDOW':
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, minimized: true } : w,
        ),
      };

    case 'RESTORE_WINDOW':
      return {
        windows: state.windows.map((w) =>
          w.id === action.id
            ? { ...w, minimized: false, zIndex: state.nextZIndex }
            : w,
        ),
        nextZIndex: state.nextZIndex + 1,
      };

    case 'TOGGLE_EXPAND_WINDOW':
      return {
        windows: state.windows.map((w) => {
          if (w.id !== action.id) return w;
          const expanded = !w.expanded;
          const width = getDefaultWidth(w.kind, expanded, action.bounds);
          const clamped = clampWindowPosition(w.x, w.y, width, action.bounds);
          return {
            ...w,
            expanded,
            width,
            x: clamped.x,
            y: clamped.y,
            zIndex: state.nextZIndex,
          };
        }),
        nextZIndex: state.nextZIndex + 1,
      };

    case 'MOVE_WINDOW':
      return {
        ...state,
        windows: state.windows.map((w) => {
          if (w.id !== action.id) return w;
          const clamped = clampWindowPosition(action.x, action.y, w.width, action.bounds);
          return {
            ...w,
            x: clamped.x,
            y: clamped.y,
          };
        }),
      };

    case 'CLAMP_ALL_WINDOWS':
      return {
        ...state,
        windows: state.windows.map((w) => {
          const width = getDefaultWidth(w.kind, w.expanded, action.bounds);
          const clamped = clampWindowPosition(w.x, w.y, width, action.bounds);
          return {
            ...w,
            width,
            x: clamped.x,
            y: clamped.y,
          };
        }),
      };

    default:
      return state;
  }
}

export function getTopVisibleWindow(state: WindowManagerState): WindowRecord | undefined {
  return state.windows
    .filter((w) => !w.minimized)
    .sort((a, b) => b.zIndex - a.zIndex)[0];
}
