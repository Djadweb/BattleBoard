"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import supabase from '../../lib/supabaseClient';
import { usePreferences } from '../Preferences/PreferencesProvider';
import { THEMES, LAYOUTS, DEFAULT_THEME, DEFAULT_LAYOUT } from '../../lib/themes';
import ExportModal from '../Export/ExportModal';
import AuthModal from '../Auth/AuthModal';

const PROJECTS_KEY = 'pb_projects';

export default function SettingsPage() {
  const router = useRouter();
  const { theme, layout, setTheme, setLayout, scopeUser } = usePreferences();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [projects, setProjects] = useState<unknown[]>([]);

  useEffect(() => {
    try {
      // The board caches projects per account; never read another user's cache.
      const key = user ? `${PROJECTS_KEY}:${user.id}` : PROJECTS_KEY;
      const raw = localStorage.getItem(key);
      setProjects(raw ? JSON.parse(raw) : []);
    } catch {
      setProjects([]);
    }
  }, [user]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (mounted) setUser(data.session?.user ?? null);
      } catch {
        /* unauthenticated / offline */
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    scopeUser(user?.id ?? null);
  }, [user, scopeUser]);

  async function signOut() {
    if (user) {
      try { localStorage.removeItem(`${PROJECTS_KEY}:${user.id}`); } catch {}
    }
    try { localStorage.removeItem('pb_verified_user'); } catch {}
    try { navigator.serviceWorker?.controller?.postMessage({ type: 'CLEAR_CACHES' }); } catch {}
    try { await supabase.auth.signOut(); } catch {}
    setUser(null);
    router.push('/');
  }

  function resetAppearance() {
    setTheme(DEFAULT_THEME);
    setLayout(DEFAULT_LAYOUT);
  }

  const initial = (user?.email ?? '?').slice(0, 2).toUpperCase();

  return (
    <div className="settings-page">
      <header className="settings-header">
        <Link href="/" className="logo settings-logo" aria-label="Back to board">
          <div className="logo-mark">PB</div>
          <div className="logo-text">Project<span>Board</span></div>
        </Link>
        <div className="settings-header-title">Settings</div>
        <div className="settings-header-right">
          <Link href="/" className="btn-secondary">← Back to board</Link>
        </div>
      </header>

      <main className="settings-main">
        <div className="settings-shell">
          <div className="settings-intro">
            <h1>Settings</h1>
            <p>Make the board yours. Changes apply instantly and are saved on this device, per account.</p>
          </div>

          <section className="settings-section" aria-labelledby="settings-account">
            <div className="settings-section-head">
              <h2 id="settings-account">Account</h2>
              <span className="settings-section-hint">Signed in with Supabase</span>
            </div>
            <div className="settings-card settings-account">
              <div className="settings-avatar" aria-hidden="true">{initial}</div>
              <div className="settings-account-copy">
                <div className="settings-account-label">Email</div>
                <div className="settings-account-email">{loading ? 'Checking session…' : user?.email ?? 'Not signed in'}</div>
                <div className="settings-account-sub">{user ? 'Your projects sync to this account.' : 'Sign in to sync projects and save preferences to your account.'}</div>
              </div>
              <div className="settings-account-actions">
                {user ? (
                  <button type="button" className="btn-secondary" onClick={signOut}>Sign out</button>
                ) : (
                  <button type="button" className="btn-primary" onClick={() => setAuthOpen(true)}>Sign in</button>
                )}
              </div>
            </div>
          </section>

          <section className="settings-section" aria-labelledby="settings-appearance">
            <div className="settings-section-head">
              <h2 id="settings-appearance">Appearance</h2>
              <span className="settings-section-hint">Theme applies to every board view</span>
            </div>

            <div className="settings-subhead">
              <h3>Theme</h3>
              <p>Every design direction from the proposal, plus Classic. Refined Current is the default.</p>
            </div>
            <div className="theme-grid" role="radiogroup" aria-label="Theme">
              {THEMES.map((option) => {
                const active = option.id === theme;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`theme-card${active ? ' active' : ''}`}
                    onClick={() => setTheme(option.id)}
                  >
                    <span className="theme-preview" aria-hidden="true">
                      <span className="theme-preview-top" style={{ background: option.swatch[0], borderBottom: `1px solid ${option.swatch[1]}` }}>
                        <i style={{ background: option.swatch[2] }} />
                        <i style={{ background: option.swatch[1] }} />
                      </span>
                      <span className="theme-preview-body" style={{ background: option.swatch[0] }}>
                        <span className="theme-preview-col" style={{ background: `${option.swatch[1]}22`, borderColor: `${option.swatch[1]}55` }}>
                          <i style={{ background: option.swatch[2] }} />
                          <i style={{ background: option.swatch[3] }} />
                        </span>
                        <span className="theme-preview-col" style={{ background: `${option.swatch[1]}22`, borderColor: `${option.swatch[1]}55` }}>
                          <i style={{ background: option.swatch[3] }} />
                        </span>
                        <span className="theme-preview-col" style={{ background: `${option.swatch[1]}22`, borderColor: `${option.swatch[1]}55` }}>
                          <i style={{ background: option.swatch[2] }} />
                        </span>
                      </span>
                    </span>
                    <span className="theme-card-copy">
                      <span className="theme-card-name">
                        {option.name}
                        {active ? <span className="theme-check" aria-hidden="true">✓</span> : null}
                      </span>
                      <span className="theme-card-desc">{option.description}</span>
                    </span>
                    <span className="theme-swatches" aria-hidden="true">
                      {option.swatch.map((color, index) => <i key={index} style={{ background: color }} />)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="settings-subhead">
              <h3>Layout</h3>
              <p>Kanban stays the default. Mobile First applies automatically on small screens.</p>
            </div>
            <div className="layout-grid" role="radiogroup" aria-label="Board layout">
              {LAYOUTS.map((option) => {
                const active = option.id === layout;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`layout-card${active ? ' active' : ''}`}
                    onClick={() => setLayout(option.id)}
                  >
                    <span className={`layout-icon layout-icon-${option.id}`} aria-hidden="true">
                      <i /><i /><i />
                    </span>
                    <span className="layout-card-copy">
                      <span className="layout-card-name">
                        {option.name}
                        {active ? <span className="theme-check" aria-hidden="true">✓</span> : null}
                      </span>
                      <span className="layout-card-desc">{option.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="settings-note">
              <span aria-hidden="true">◎</span>
              <span><b>Mobile First</b> is automatic: below 600px the board stacks into a compact phone layout with the bottom app bar.</span>
            </div>
          </section>

          <section className="settings-section" aria-labelledby="settings-data">
            <div className="settings-section-head">
              <h2 id="settings-data">Data</h2>
              <span className="settings-section-hint">Your projects stay in Supabase</span>
            </div>
            <div className="settings-card settings-data">
              <div>
                <div className="settings-account-label">Export</div>
                <div className="settings-account-sub">Download every project as CSV, SQL, SQLite or JSON.</div>
              </div>
              <div className="settings-data-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setExportOpen(true)}
                  disabled={!user}
                  title={user ? 'Export all projects' : 'Sign in to export your projects'}
                >
                  {user ? 'Export projects' : 'Sign in to export'}
                </button>
                <button type="button" className="btn-secondary" onClick={resetAppearance}>Reset appearance</button>
              </div>
            </div>
          </section>
        </div>
      </main>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        fallbackProjects={projects}
        userId={user?.id ?? null}
      />
      {authOpen ? <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} initialMode="signin" /> : null}
    </div>
  );
}
