// Set NEXT_PUBLIC_SITE_URL to your own domain. On Vercel the production URL is used otherwise.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
export const TITLE = 'Free English Speaking Practice Online | Speak Easy';
export const DESCRIPTION =
  'Free AI English speaking practice for beginners. Talk one on one, get gentle corrections and hints in your language. No sign-up needed.';