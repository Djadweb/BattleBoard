export const THEME_IDS = [
  'refined',
  'light-studio',
  'command-center',
  'bento',
  'neon',
  'mono',
  'aurora',
  'classic'
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const LAYOUT_IDS = ['kanban', 'roadmap', 'table'] as const;

export type LayoutId = (typeof LAYOUT_IDS)[number];

export type ThemeDefinition = {
  id: ThemeId;
  name: string;
  description: string;
  swatch: [string, string, string, string];
  mode: 'dark' | 'light';
};

export type LayoutDefinition = {
  id: LayoutId;
  name: string;
  description: string;
};

export const THEMES: ThemeDefinition[] = [
  {
    id: 'refined',
    name: 'Refined Current',
    description: 'The same dark + amber identity, with stronger hierarchy and denser cards.',
    swatch: ['#0b0c0e', '#17191c', '#f5a623', '#2dd4a0'],
    mode: 'dark'
  },
  {
    id: 'light-studio',
    name: 'Light Studio',
    description: 'Warm paper tones, soft white cards and calm, low-contrast chrome.',
    swatch: ['#f5f4f1', '#ffffff', '#e39b1c', '#1fa97f'],
    mode: 'light'
  },
  {
    id: 'command-center',
    name: 'Command Center',
    description: 'Cool navy surfaces with teal signals, dense metrics and a control-room feel.',
    swatch: ['#0b0e13', '#161b23', '#4fd1c5', '#f5a623'],
    mode: 'dark'
  },
  {
    id: 'bento',
    name: 'Bento Grid',
    description: 'A mosaic of rounded tiles with layered gradients and generous spacing.',
    swatch: ['#0d0e10', '#1b1e23', '#f5a623', '#b18cff'],
    mode: 'dark'
  },
  {
    id: 'neon',
    name: 'Neon Arcade',
    description: 'Battle-board as a game arena: hot pink, cyan, lime and glowing HUD edges.',
    swatch: ['#07070e', '#12121f', '#ff3d8b', '#22e6ff'],
    mode: 'dark'
  },
  {
    id: 'mono',
    name: 'Minimal Mono',
    description: 'Editorial paper and ink: typography-first, one orange accent, zero chrome.',
    swatch: ['#f2f0ea', '#111213', '#ff4d1f', '#a3a09a'],
    mode: 'light'
  },
  {
    id: 'aurora',
    name: 'Aurora Glass',
    description: 'Frosted glass panels floating over a violet, teal and amber aurora.',
    swatch: ['#06070f', '#8b5cf6', '#14b8a6', '#f59e0b'],
    mode: 'dark'
  },
  {
    id: 'classic',
    name: 'Classic',
    description: "Today's original ProjectBoard interface, preserved exactly, with its dark/light toggle.",
    swatch: ['#0b0c0e', '#111214', '#f5a623', '#4d9ef5'],
    mode: 'dark'
  }
];

export const LAYOUTS: LayoutDefinition[] = [
  { id: 'kanban', name: 'Kanban', description: 'Columns by status with drag & drop. The default board.' },
  { id: 'roadmap', name: 'Roadmap', description: 'A timeline of every project, grouped by stage, with a today marker.' },
  { id: 'table', name: 'Power Table', description: 'A dense table with inline status, todo progress and a details panel.' }
];

export const DEFAULT_THEME: ThemeId = 'refined';
export const DEFAULT_LAYOUT: LayoutId = 'kanban';

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && (THEME_IDS as readonly string[]).includes(value);
}

export function isLayoutId(value: unknown): value is LayoutId {
  return typeof value === 'string' && (LAYOUT_IDS as readonly string[]).includes(value);
}

export function getTheme(id: ThemeId): ThemeDefinition {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}

export function getLayout(id: LayoutId): LayoutDefinition {
  return LAYOUTS.find((layout) => layout.id === id) ?? LAYOUTS[0];
}
