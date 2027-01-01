// Set NEXT_PUBLIC_SITE_URL to your own domain. On Vercel the production URL is used otherwise.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
export const TITLE = 'English Speaking Practice for Beginners | Speak Easy';
export const DESCRIPTION =
  'Practise spoken English one on one with an AI tutor. Talk or type, get gentle corrections and hints in your own language. Made for beginners.';