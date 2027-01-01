// Basic per-IP limit. Each server instance counts separately, so also use a firewall rule in production.
const hits = new Map();

export function limited(req, max = 30) {
  const key = (req.headers.get('x-forwarded-for') || 'local').split(',')[0] + new URL(req.url).pathname;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < 60000);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return recent.length > max ? Response.json({ error: 'Too many requests. Wait a minute and try again.' }, { status: 429 }) : null;
}