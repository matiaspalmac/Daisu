import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  reactCompiler: true,
  output: 'standalone',
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'] },
  // The browser only talks to this origin. In production the reverse proxy sends /api to the API before it gets here.
  // Without one, src/app/api answers that the service is not available.
  rewrites: async () => {
    const api = process.env.API_URL || (process.env.NODE_ENV === 'production' ? '' : 'http://127.0.0.1:3001');
    return api ? [{ source: '/api/:path*', destination: `${api}/api/:path*` }] : [];
  },
  // The content security policy is in src/proxy.ts because it changes with the page
  headers: async () => [{
    source: '/:path*',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=(), payment=()' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      // For test servers. Search engines have to read the page to see it, so robots.txt must not close the door
      ...(process.env.NOINDEX ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
    ],
  }],
};

export default createNextIntlPlugin()(nextConfig);
