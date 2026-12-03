const SUPPORTED = ['en', 'zh-hans', 'ko'];
const CURRENT_PAGE = /^\/(en|zh-hans|ko)\/(about\/|help\/|privacy\/|terms\/)?$/;
const RETIRED_LOCALE = /^\/(en|zh-hans|zh|ko|ja|fr|de|es|pt|pt-br|ru|ar|hi|id|vi|th|tr|it)(?:\/|$)/;
const SECURITY = {
 'X-Content-Type-Options': 'nosniff',
 'Referrer-Policy': 'strict-origin-when-cross-origin',
 'X-Frame-Options': 'DENY',
 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), clipboard-write=(self)',
 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
};
export function preferredLanguage(header = '') {
 const entries = (header || '').split(',').map((part, i) => {
  const [tag, ...parameters] = part.trim().toLowerCase().split(';');
  const q = parameters.find(p => p.trim().startsWith('q='));
  const quality = q ? Number(q.trim().slice(2)) : 1;
  return { tag, quality: Number.isFinite(quality) ? quality : 0, i };
 }).filter(e => e.quality > 0).sort((a, b) => b.quality - a.quality || a.i - b.i);
 for (const { tag } of entries) {
  if (tag === 'zh' || tag.startsWith('zh-')) return 'zh-hans';
  if (tag === 'ko' || tag.startsWith('ko-')) return 'ko';
  if (tag === 'en' || tag.startsWith('en-')) return 'en';
 }
 return 'en';
}
function response(body, status, headers = {}) {
 return new Response(body, { status, headers: { ...SECURITY, 'Cache-Control': 'no-store', ...headers } });
}
function retired(path) {
 return path === '/a' || path.startsWith('/a/') || path.startsWith('/styles/') || /\.(?:js|css|png|webmanifest|json)$/.test(path) || RETIRED_LOCALE.test(path) || ['/local-api.js', '/terms', '/privacy', '/tokusho', '/about', '/help'].includes(path.replace(/\/$/, ''));
}
export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  const preview = url.hostname !== '1in8b.run';
  const noindex = preview ? { 'X-Robots-Tag': 'noindex, nofollow' } : {};
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { return response('Invalid URL', 400, noindex); }
  if (!['GET', 'HEAD'].includes(request.method)) return response('Method not allowed', 405, { ...noindex, Allow: 'GET, HEAD' });
  if (path === '/') return response(null, 302, { ...noindex, Location: `/${preferredLanguage(request.headers.get('Accept-Language'))}/${url.search}`, Vary: 'Accept-Language' });
  if (path === '/robots.txt') return response(preview ? 'User-agent: *\nAllow: /\n' : 'User-agent: *\nAllow: /\nDisallow: /a/\n\nSitemap: https://1in8b.run/sitemap.xml\n', 200, { ...noindex, 'Content-Type': 'text/plain; charset=utf-8' });
  const canonical = path.replace(/index\.html$/, '').replace(/\/$/, '') + '/';
  if (path !== canonical && CURRENT_PAGE.test(canonical)) return response(null, 308, { ...noindex, Location: canonical + url.search });
  const allowed = CURRENT_PAGE.test(path) || /^\/assets\/[a-zA-Z0-9.-]+\.(?:mjs|css|svg)$/.test(path) || ['/sitemap.xml', '/llms.txt', '/reference-license.txt'].includes(path);
  if (!allowed) {
   const gone = retired(path);
   const message = gone ? 'This resource has been retired.' : 'This page was not found.';
   return response(request.method === 'HEAD' ? null : `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${gone ? 'Retired resource' : 'Page not found'} | 1 in 8 Billion</title></head><body><main><h1>${message}</h1><p><a href="/en/">Play the current life choices game</a></p></main></body></html>`, gone ? 410 : 404, { 'X-Robots-Tag': 'noindex, nofollow', 'Content-Type': 'text/html; charset=utf-8' });
  }
  const result = await env.ASSETS.fetch(new Request(new URL(path + url.search, url.origin), request));
  const headers = new Headers(result.headers);
  for (const [key, value] of Object.entries(SECURITY)) headers.set(key, value);
  for (const [key, value] of Object.entries(noindex)) headers.set(key, value);
  headers.set('Cache-Control', path.startsWith('/assets/') && result.ok ? 'public, max-age=3600, must-revalidate' : 'no-store, no-transform');
  return new Response(request.method === 'HEAD' ? null : result.body, { status: result.status, statusText: result.statusText, headers });
 }
};
