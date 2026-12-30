/** Only reached when this server has no API to send the request to: see the rewrite in next.config.ts */
const unavailable = () => Response.json({ error: 'Service unavailable', code: 'UNAVAILABLE' }, { status: 503, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } });

export { unavailable as GET, unavailable as POST, unavailable as PUT, unavailable as PATCH, unavailable as DELETE };
