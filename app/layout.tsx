import '../styles/globals.css';
import { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import InstallPrompt from '../components/PWA/InstallPrompt';
import PWARegister from '../components/PWA/PWARegister';
import { PreferencesProvider } from '../components/Preferences/PreferencesProvider';

export const metadata: Metadata = {
  title: 'Project Board',
  description: 'Visual project tracker dashboard',
  applicationName: 'Project Board',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }
    ],
    shortcut: ['/favicon.svg']
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Project Board'
  },
  other: {
    'mobile-web-app-capable': 'yes'
  }
};

export const viewport: Viewport = {
  themeColor: '#0b0c0e'
};

// Applies the saved appearance before first paint to avoid a theme flash.
const bootPreferences = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('pb_ui_theme')||'refined';var l=localStorage.getItem('pb_layout')||'kanban';var m=localStorage.getItem('pb_theme')||'dark';d.setAttribute('data-theme',t);d.setAttribute('data-layout',l);if(t==='classic'){d.setAttribute('data-mode',m);}else{d.removeAttribute('data-mode');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Script id="preferences-boot" strategy="beforeInteractive">{bootPreferences}</Script>
        <PreferencesProvider>
          <PWARegister />
          <InstallPrompt />
          {children}
        </PreferencesProvider>
      </body>
    </html>
  );
}
