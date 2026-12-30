/** Public address, without a slash at the end. Vercel gives its own when nobody sets one. */
export const SITE_URL = process.env.APP_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
