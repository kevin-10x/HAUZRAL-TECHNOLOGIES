// Deliberately read-only. The public Vercel surface never consumes caller-supplied
// identity headers, private records, credentials, or runtime service ports.
export function reply(req, res, payload) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.statusCode = 405;
    return res.end(JSON.stringify({error: 'Method not allowed'}));
  }
  res.statusCode = 200;
  return res.end(req.method === 'HEAD' ? undefined : JSON.stringify(payload));
}
