/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';

// Supabase (REST + realtime) and the fonts used by the design system are the
// only third-party origins the app talks to.
function connectSources() {
  const sources = ["'self'", 'https://*.supabase.co', 'wss://*.supabase.co'];
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (raw) {
    try {
      const url = new URL(raw);
      sources.push(url.origin);
      sources.push(`${url.protocol === 'https:' ? 'wss' : 'ws'}://${url.host}`);
    } catch {
      /* ignore malformed env values */
    }
  }
  if (!isProd) sources.push('ws:', 'http://localhost:*');
  return sources.join(' ');
}

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  `connect-src ${connectSources()}`,
  "media-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'none'"
].join('; ');

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' }
        ]
      }
    ];
  }
};

module.exports = nextConfig;
