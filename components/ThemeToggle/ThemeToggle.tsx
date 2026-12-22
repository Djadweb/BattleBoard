"use client";
import { usePreferences } from '../Preferences/PreferencesProvider';

export default function ThemeToggle() {
  const { theme, mode, setMode } = usePreferences();

  // Classic keeps today's dark/light toggle. The other themes are complete
  // designs of their own, so the toggle is only meaningful there.
  if (theme !== 'classic') return null;

  const next = mode === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={() => setMode(next)}
      className="btn-icon"
      style={{ padding: 6 }}
    >
      {mode === 'dark' ? '🌞' : '🌙'}
    </button>
  );
}
