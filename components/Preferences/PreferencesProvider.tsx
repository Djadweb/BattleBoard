"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_LAYOUT,
  DEFAULT_THEME,
  isLayoutId,
  isThemeId,
  type LayoutId,
  type ThemeId
} from '../../lib/themes';

export type ColorMode = 'dark' | 'light';

type Preferences = {
  theme: ThemeId;
  layout: LayoutId;
  mode: ColorMode;
  ready: boolean;
  setTheme: (theme: ThemeId) => void;
  setLayout: (layout: LayoutId) => void;
  setMode: (mode: ColorMode) => void;
  scopeUser: (userId: string | null) => void;
};

export const THEME_KEY = 'pb_ui_theme';
export const LAYOUT_KEY = 'pb_layout';
export const MODE_KEY = 'pb_theme';

const PreferencesContext = createContext<Preferences | null>(null);

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage can be unavailable (private mode); preferences are best-effort */
  }
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);
  const [layout, setLayoutState] = useState<LayoutId>(DEFAULT_LAYOUT);
  const [mode, setModeState] = useState<ColorMode>('dark');
  const [ready, setReady] = useState(false);
  const scopeRef = useRef<string | null>(null);
  // A choice made before the signed-in scope is known must not be reverted by
  // the scope load; it wins and is written into the user's keys instead.
  const dirtyRef = useRef(false);
  const valuesRef = useRef({ theme, layout, mode });
  valuesRef.current = { theme, layout, mode };

  // Hydrate from storage after mount so server and client markup agree.
  useEffect(() => {
    const storedTheme = read(THEME_KEY);
    if (isThemeId(storedTheme)) setThemeState(storedTheme);

    const storedLayout = read(LAYOUT_KEY);
    if (isLayoutId(storedLayout)) setLayoutState(storedLayout);

    const storedMode = read(MODE_KEY);
    if (storedMode === 'light' || storedMode === 'dark') {
      setModeState(storedMode);
    } else if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
      setModeState('light');
    }

    setReady(true);
  }, []);

  // Reflect preferences on the document so every CSS theme can hook in.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-layout', layout);
    // data-mode only matters for Classic, which keeps today's dark/light toggle.
    if (theme === 'classic') {
      root.setAttribute('data-mode', mode);
    } else {
      root.removeAttribute('data-mode');
    }
  }, [theme, layout, mode]);

  const persist = useCallback((key: string, value: string) => {
    dirtyRef.current = true;
    write(key, value);
    if (scopeRef.current) write(`${key}:${scopeRef.current}`, value);
  }, []);

  const setTheme = useCallback((next: ThemeId) => {
    setThemeState(next);
    persist(THEME_KEY, next);
  }, [persist]);

  const setLayout = useCallback((next: LayoutId) => {
    setLayoutState(next);
    persist(LAYOUT_KEY, next);
  }, [persist]);

  const setMode = useCallback((next: ColorMode) => {
    setModeState(next);
    persist(MODE_KEY, next);
  }, [persist]);

  // Load a signed-in user's saved choices (falling back to the global ones).
  const scopeUser = useCallback((userId: string | null) => {
    scopeRef.current = userId;
    const suffix = userId ? `:${userId}` : '';

    if (dirtyRef.current) {
      const current = valuesRef.current;
      write(`${THEME_KEY}${suffix}`, current.theme);
      write(`${LAYOUT_KEY}${suffix}`, current.layout);
      write(`${MODE_KEY}${suffix}`, current.mode);
      dirtyRef.current = false;
      return;
    }

    const scopedTheme = read(`${THEME_KEY}${suffix}`);
    setThemeState(isThemeId(scopedTheme) ? scopedTheme : (isThemeId(read(THEME_KEY)) ? (read(THEME_KEY) as ThemeId) : DEFAULT_THEME));

    const scopedLayout = read(`${LAYOUT_KEY}${suffix}`);
    setLayoutState(isLayoutId(scopedLayout) ? scopedLayout : (isLayoutId(read(LAYOUT_KEY)) ? (read(LAYOUT_KEY) as LayoutId) : DEFAULT_LAYOUT));

    const scopedMode = read(`${MODE_KEY}${suffix}`);
    const fallbackMode = read(MODE_KEY);
    if (scopedMode === 'light' || scopedMode === 'dark') setModeState(scopedMode);
    else if (fallbackMode === 'light' || fallbackMode === 'dark') setModeState(fallbackMode);
  }, []);

  const value = useMemo<Preferences>(() => ({
    theme, layout, mode, ready,
    setTheme, setLayout, setMode, scopeUser
  }), [theme, layout, mode, ready, setTheme, setLayout, setMode, scopeUser]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): Preferences {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider');
  return context;
}
