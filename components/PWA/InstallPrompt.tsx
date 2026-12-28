"use client";

import { useEffect, useRef, useState } from 'react';

const DISMISS_KEY = 'pb_install_prompt_dismissed';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

function isStandalone() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches || Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
}

function detectIOS() {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

function detectSafari() {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  return /safari/i.test(ua) && !/crios|fxios|edgios|chrome|android/i.test(ua);
}

// Android/Chrome install prompt is only offered on phone-sized touch devices.
function isPhone() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches && window.matchMedia('(max-width: 900px)').matches;
}

type PromptMode = 'ios' | 'android' | null;

export default function InstallPrompt() {
  const [promptMode, setPromptMode] = useState<PromptMode>(null);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (localStorage.getItem(DISMISS_KEY) === '1' || isStandalone()) return;

    if (detectIOS() && detectSafari()) {
      setPromptMode('ios');
    }

    const onBeforeInstallPrompt = (event: Event) => {
      const promptEvent = event as BeforeInstallPromptEvent;
      // Only take over the browser's install prompt on phone-sized touch
      // devices; desktop keeps its native install affordance untouched.
      if (isStandalone() || !isPhone()) return;
      event.preventDefault();
      deferredPromptRef.current = promptEvent;
      setPromptMode('android');
    };

    const onInstalled = () => {
      deferredPromptRef.current = null;
      setPromptMode(null);
      localStorage.setItem(DISMISS_KEY, '1');
    };

    const standaloneQuery = window.matchMedia('(display-mode: standalone)');
    const onDisplayModeChange = () => {
      if (standaloneQuery.matches) {
        deferredPromptRef.current = null;
        setPromptMode(null);
      }
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onInstalled);
    standaloneQuery.addEventListener?.('change', onDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      standaloneQuery.removeEventListener?.('change', onDisplayModeChange);
    };
  }, []);

  if (!promptMode) return null;

  function closePrompt() {
    setPromptMode(null);
    localStorage.setItem(DISMISS_KEY, '1');
  }

  async function installAndroid() {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) {
      setPromptMode(null);
      return;
    }
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      deferredPromptRef.current = null;
      setPromptMode(null);
      if (choice.outcome === 'accepted') {
        localStorage.setItem(DISMISS_KEY, '1');
      }
    } catch {
      deferredPromptRef.current = null;
      setPromptMode(null);
    }
  }

  return (
    <div className="install-banner" role="status" aria-live="polite" data-install-mode={promptMode}>
      <div className="install-copy">
        <div className="install-title">Install Project Board</div>
        <div className="install-text">
          {promptMode === 'ios'
            ? 'In Safari, tap Share and choose Add to Home Screen.'
            : 'Add Project Board to your home screen for a full-screen app experience.'}
        </div>
      </div>
      <div className="install-actions">
        {promptMode === 'android' ? (
          <button type="button" className="btn-primary" onClick={installAndroid}>
            Install
          </button>
        ) : null}
        <button type="button" className="btn-secondary" onClick={closePrompt}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
