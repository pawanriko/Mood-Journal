import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  COLOR_THEME_STORAGE_KEY,
  DEFAULT_COLOR_THEME,
  colorThemeById,
} from './themes';
import type { ColorThemeId } from './themes';

type Theme = 'light' | 'dark';

interface InkState {
  x: number;
  y: number;
  target: Theme;
  phase: 'in' | 'out';
}

interface ThemeCtx {
  theme: Theme;
  /** Toggle with the click point so the ink can start at the button,
   *  like the reel: the splash grows out of the toggle. */
  toggle: (x?: number, y?: number) => void;
  /** Colour theme from the picker (pink, grey, green, orange, beige,
   *  blue, white). Persists in localStorage; default Light Pink. */
  colorTheme: ColorThemeId;
  setColorTheme: (id: ColorThemeId) => void;
}

const ThemeContext = createContext<ThemeCtx>({
  theme: 'light',
  toggle: () => {},
  colorTheme: DEFAULT_COLOR_THEME,
  setColorTheme: () => {},
});

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem('mj-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function initialColorTheme(): ColorThemeId {
  try {
    const saved = localStorage.getItem(COLOR_THEME_STORAGE_KEY);
    if (saved) return colorThemeById(saved).id;
  } catch {
    // storage unavailable — fall through to the default
  }
  return DEFAULT_COLOR_THEME;
}

const DROPLETS = [
  { dx: -140, dy: -90, s: 34, d: '40ms' },
  { dx: 150, dy: -70, s: 22, d: '90ms' },
  { dx: -90, dy: 120, s: 26, d: '130ms' },
  { dx: 120, dy: 110, s: 40, d: '70ms' },
  { dx: 0, dy: -170, s: 16, d: '160ms' },
  { dx: -180, dy: 20, s: 18, d: '110ms' },
  { dx: 190, dy: 10, s: 14, d: '180ms' },
  { dx: 40, dy: 170, s: 20, d: '140ms' },
];

/** The ink splash itself: a big irregular blob plus droplets, centred
 *  on the toggle click. It expands to cover the screen in the new
 *  theme's colour, the theme swaps underneath, then it retreats. */
function InkOverlay({ ink }: { ink: InkState }) {
  const isDark = ink.target === 'dark';
  const theme = colorThemeById(
    (() => {
      try {
        return localStorage.getItem(COLOR_THEME_STORAGE_KEY) ?? DEFAULT_COLOR_THEME;
      } catch {
        return DEFAULT_COLOR_THEME;
      }
    })(),
  );
  const bg = isDark ? theme.dark.bg : theme.light.bg;
  return (
    <div
      aria-hidden="true"
      className="ink-overlay"
      style={{ left: ink.x, top: ink.y, ['--ink-bg' as string]: bg }}
    >
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="ink-rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="90" />
          </filter>
        </defs>
      </svg>
      <div className={`ink-blob ${ink.phase === 'out' ? 'ink-blob-out' : ''}`}>
        <span className="ink-speck ink-speck-1" />
        <span className="ink-speck ink-speck-2" />
        <span className="ink-speck ink-speck-3" />
      </div>
      {DROPLETS.map((d, i) => (
        <span
          key={i}
          className={`ink-drop ${ink.phase === 'out' ? 'ink-drop-out' : ''}`}
          style={{
            left: d.dx,
            top: d.dy,
            width: d.s,
            height: d.s,
            animationDelay: d.d,
          }}
        />
      ))}
    </div>
  );
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [colorTheme, setColorThemeState] = useState<ColorThemeId>(initialColorTheme);
  const [ink, setInk] = useState<InkState | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('mj-theme', theme);
    } catch {
      // storage unavailable — theme still applies for this session
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.theme = colorTheme;
    try {
      localStorage.setItem(COLOR_THEME_STORAGE_KEY, colorTheme);
    } catch {
      // storage unavailable — theme still applies for this session
    }
  }, [colorTheme]);

  function setColorTheme(id: ColorThemeId) {
    setColorThemeState(colorThemeById(id).id);
  }

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  function toggle(x?: number, y?: number) {
    const target: Theme = theme === 'dark' ? 'light' : 'dark';
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || x === undefined || y === undefined) {
      setTheme(target);
      return;
    }
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setInk({ x, y, target, phase: 'in' });
    // Swap the theme while the ink covers the screen, so the text
    // under it flips colour as the splash passes — like the reel.
    timers.current.push(
      window.setTimeout(() => {
        setTheme(target);
        setInk((prev) => (prev ? { ...prev, phase: 'out' } : prev));
      }, 620),
    );
    timers.current.push(window.setTimeout(() => setInk(null), 1250));
  }

  return (
    <ThemeContext.Provider value={{ theme, toggle, colorTheme, setColorTheme }}>
      {children}
      {ink ? <InkOverlay ink={ink} /> : null}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeCtx {
  return useContext(ThemeContext);
}
