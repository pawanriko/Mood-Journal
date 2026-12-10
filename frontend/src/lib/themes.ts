/** Colour themes for the Mood Journal theme picker.
 *
 * Seven light themes, each with its own dark mode. The palette source
 * is the Intelly dashboard reference: cream paper, dark ink, black pill
 * buttons, and the same four soft pastels (yellow / pink / green / blue)
 * used only as small accent washes. No terracotta, no HireSense
 * black-and-white. The widget-glass design system (translucent cards,
 * blur, pill buttons) is constant; only these tokens change.
 *
 * Dark modes are deep dark shades of the same hue. Pastel hexes stay
 * the same in both modes; --pastel-strength controls how strongly they
 * wash a tile (stronger on light, quieter on dark). */

export type ColorThemeId =
  | 'pink'
  | 'grey'
  | 'green'
  | 'orange'
  | 'beige'
  | 'blue'
  | 'white';

export interface ThemeTokens {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  /** Card outline. Dark ink on light themes, pale on dark themes —
   *  the same trick as the dark wireframe reference (white outlines
   *  on black panels). */
  borderStrong: string;
  text: string;
  muted: string;
  /** Primary pill / selected state. Near-black ink on light themes,
   *  near-white on dark themes (the pill inverts). */
  accent: string;
  accentSoft: string;
  onAccent: string;
  danger: string;
  dangerSoft: string;
  pastel1: string;
  pastel2: string;
  pastel3: string;
  pastel4: string;
  /** How strongly a pastel washes a tile, e.g. "46%" light, "20%" dark. */
  pastelStrength: string;
}

export interface ColorTheme {
  id: ColorThemeId;
  label: string;
  light: ThemeTokens;
  dark: ThemeTokens;
}

/** The four Intelly pastels. Shared by every theme, light and dark. */
const PASTELS = {
  pastel1: '#f2d35c',
  pastel2: '#ef9ec4',
  pastel3: '#a9c883',
  pastel4: '#9cc2e6',
} as const;

const DANGER_LIGHT = { danger: '#9c2b23', dangerSoft: '#f6e0db' } as const;
const DANGER_DARK = { danger: '#e0806d', dangerSoft: '#3e2721' } as const;

export const COLOR_THEMES: ColorTheme[] = [
  {
    id: 'pink',
    label: 'Light Pink',
    light: {
      bg: '#fbeef2',
      surface: '#fffdfc',
      surface2: '#f6e2ea',
      border: '#e9cdd9',
      borderStrong: '#2b2320',
      text: '#2b2320',
      muted: '#857078',
      accent: '#1d1a18',
      accentSoft: '#f6dbe6',
      onAccent: '#fff7f9',
      ...DANGER_LIGHT,
      ...PASTELS,
      pastelStrength: '46%',
    },
    dark: {
      bg: '#221416',
      surface: '#2e1d20',
      surface2: '#3a252a',
      border: '#4d333b',
      borderStrong: '#e8d5d9',
      text: '#f6e9ec',
      muted: '#b39a9f',
      accent: '#f5ecee',
      accentSoft: '#3a252a',
      onAccent: '#221416',
      ...DANGER_DARK,
      ...PASTELS,
      pastelStrength: '20%',
    },
  },
  {
    id: 'grey',
    label: 'Grey',
    light: {
      bg: '#f0f0ed',
      surface: '#fdfdfb',
      surface2: '#e7e7e1',
      border: '#d9d9d2',
      borderStrong: '#232323',
      text: '#232323',
      muted: '#73736c',
      accent: '#1c1c1c',
      accentSoft: '#e4e4de',
      onAccent: '#f7f7f4',
      ...DANGER_LIGHT,
      ...PASTELS,
      pastelStrength: '46%',
    },
    dark: {
      bg: '#181818',
      surface: '#232323',
      surface2: '#2c2c2c',
      border: '#3d3d3d',
      borderStrong: '#e8e8e4',
      text: '#f0f0ec',
      muted: '#a8a8a0',
      accent: '#f2f2ee',
      accentSoft: '#2c2c2c',
      onAccent: '#181818',
      ...DANGER_DARK,
      ...PASTELS,
      pastelStrength: '20%',
    },
  },
  {
    id: 'green',
    label: 'Green',
    light: {
      bg: '#edf3e4',
      surface: '#fdfff9',
      surface2: '#e0ead2',
      border: '#cdd9b8',
      borderStrong: '#22301f',
      text: '#22301f',
      muted: '#6d7a63',
      accent: '#1e2a1c',
      accentSoft: '#dce8cc',
      onAccent: '#f4f8ec',
      ...DANGER_LIGHT,
      ...PASTELS,
      pastelStrength: '46%',
    },
    dark: {
      bg: '#141c12',
      surface: '#1d2a1b',
      surface2: '#26351f',
      border: '#38482f',
      borderStrong: '#dfe8d8',
      text: '#e9f0e2',
      muted: '#a3b098',
      accent: '#eef4e6',
      accentSoft: '#26351f',
      onAccent: '#141c12',
      ...DANGER_DARK,
      ...PASTELS,
      pastelStrength: '20%',
    },
  },
  {
    id: 'orange',
    label: 'Orange',
    light: {
      bg: '#fdeee0',
      surface: '#fffcf8',
      surface2: '#f7e2cb',
      border: '#eecfa8',
      borderStrong: '#33241a',
      text: '#33241a',
      muted: '#8a7361',
      accent: '#241a12',
      accentSoft: '#f6ddc0',
      onAccent: '#fff6ec',
      ...DANGER_LIGHT,
      ...PASTELS,
      pastelStrength: '46%',
    },
    dark: {
      bg: '#221610',
      surface: '#2f2015',
      surface2: '#3d2b1c',
      border: '#52402c',
      borderStrong: '#ecdfd2',
      text: '#f6e9db',
      muted: '#b59a80',
      accent: '#f6ecdf',
      accentSoft: '#3d2b1c',
      onAccent: '#221610',
      ...DANGER_DARK,
      ...PASTELS,
      pastelStrength: '20%',
    },
  },
  {
    id: 'beige',
    label: 'Beige',
    light: {
      bg: '#f6f1e7',
      surface: '#fffdf7',
      surface2: '#f0e9d8',
      border: '#ddd2b8',
      borderStrong: '#2e2a23',
      text: '#2e2a23',
      muted: '#7d7261',
      accent: '#211d18',
      accentSoft: '#efe6d2',
      onAccent: '#fffaf0',
      ...DANGER_LIGHT,
      ...PASTELS,
      pastelStrength: '46%',
    },
    dark: {
      bg: '#211c16',
      surface: '#2b251d',
      surface2: '#372f24',
      border: '#4d4334',
      borderStrong: '#e9dfc9',
      text: '#efe7d6',
      muted: '#b0a58d',
      accent: '#f0e9da',
      accentSoft: '#372f24',
      onAccent: '#211c16',
      ...DANGER_DARK,
      ...PASTELS,
      pastelStrength: '20%',
    },
  },
  {
    id: 'blue',
    label: 'Light Blue',
    light: {
      bg: '#e9f1f8',
      surface: '#fbfdff',
      surface2: '#dce8f2',
      border: '#c2d6e6',
      borderStrong: '#1f2a3a',
      text: '#1f2a3a',
      muted: '#67798c',
      accent: '#182230',
      accentSoft: '#d8e6f2',
      onAccent: '#f2f7fb',
      ...DANGER_LIGHT,
      ...PASTELS,
      pastelStrength: '46%',
    },
    dark: {
      bg: '#121a24',
      surface: '#1a2634',
      surface2: '#22303f',
      border: '#33465a',
      borderStrong: '#dbe7f2',
      text: '#e6eef6',
      muted: '#9db0c2',
      accent: '#eef4f9',
      accentSoft: '#22303f',
      onAccent: '#121a24',
      ...DANGER_DARK,
      ...PASTELS,
      pastelStrength: '20%',
    },
  },
  {
    id: 'white',
    label: 'Plain White',
    light: {
      bg: '#faf9f6',
      surface: '#ffffff',
      surface2: '#f0eee9',
      border: '#e2dfd8',
      borderStrong: '#1c1a17',
      text: '#1c1a17',
      muted: '#75716a',
      accent: '#161513',
      accentSoft: '#eceae4',
      onAccent: '#faf9f6',
      ...DANGER_LIGHT,
      ...PASTELS,
      pastelStrength: '46%',
    },
    dark: {
      bg: '#191919',
      surface: '#242424',
      surface2: '#2e2e2e',
      border: '#3f3f3f',
      borderStrong: '#ececea',
      text: '#f2f2ee',
      muted: '#a9a9a2',
      accent: '#f4f4f0',
      accentSoft: '#2e2e2e',
      onAccent: '#191919',
      ...DANGER_DARK,
      ...PASTELS,
      pastelStrength: '20%',
    },
  },
];

export const DEFAULT_COLOR_THEME: ColorThemeId = 'pink';

export const COLOR_THEME_STORAGE_KEY = 'mj-color-theme';

export function colorThemeById(id: string): ColorTheme {
  return COLOR_THEMES.find((t) => t.id === id) ?? COLOR_THEMES[0];
}
