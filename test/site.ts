// What search engines and links see, asked to the built site: bun run build && bun run test:site
import { afterAll, beforeAll, test } from 'bun:test';
import assert from 'node:assert/strict';

const PORT = 3155;
const HOME = `http://localhost:${PORT}`;
const server = Bun.spawn(['bun', '--bun', 'next', 'start', '-p', String(PORT)], { stdout: 'ignore', stderr: 'ignore' });
const get = (path: string) => fetch(HOME + path, { redirect: 'manual', headers: { 'Accept-Language': 'es' } });
const all = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map(m => m[1]);
const meta = (html: string, name: string) => all(html, new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`, 'g'));

beforeAll(async () => {
  for (let i = 0; i < 100; i++) {
    if (await get('/robots.txt').then(r => r.ok, () => false)) return;
    await Bun.sleep(100);
  }
  throw new Error('el sitio no arranca');
}, 15_000);
afterAll(() => server.kill());

test('cada página del sitemap responde, se nombra a sí misma y no repite título', async () => {
  const xml = await (await get('/sitemap.xml')).text();
  const urls = all(xml, /<loc>([^<]+)<\/loc>/g);
  const base = new URL(urls[0]).origin;
  assert.equal(new Set(urls).size, urls.length);
  assert.equal(urls.length % 3, 0);
  assert.equal(all(xml, /<lastmod>([^<]+)</g).length, urls.filter(u => /\/news\/./.test(u)).length, 'solo las noticias tienen fecha');
  const titles = new Map<string, string>();
  await Promise.all(urls.map(async url => {
    const path = url.slice(base.length) || '/';
    const res = await get(path);
    const html = await res.text();
    assert.equal(res.status, 200, path);
    assert.deepEqual(all(html, /<link rel="canonical" href="([^"]+)"/g), [url], path);
    assert.deepEqual(meta(html, 'og:url'), [url], path);
    assert.equal(all(html, /<link rel="alternate" hrefLang="([^"]+)"/gi).length, 4, path);
    assert.deepEqual([meta(html, 'og:image:width'), meta(html, 'og:locale:alternate').length], [['1200'], 2], path);
    assert.ok(meta(html, 'og:image:alt')[0], path);
    assert.ok(meta(html, 'description')[0].length <= 200, path);
    assert.deepEqual(meta(html, 'robots'), [], path);
    const [title] = all(html, /<title>([^<]+)</g);
    const key = `${/<html lang="([^"]+)"/.exec(html)![1]} ${title}`;
    assert.equal(titles.get(key), undefined, `${path} y ${titles.get(key)} tienen el mismo título`);
    titles.set(key, path);
    for (const data of all(html, /<script type="application\/ld\+json">([^<]*)<\/script>/g)) assert.ok(JSON.parse(data)['@graph'].length, path);
  }));
}, 30_000);

test('una dirección que no existe es un 404 con su idioma y su contenido', async () => {
  for (const [path, lang, title] of [['/nope', 'es', 'Página no encontrada'], ['/en/news/nope', 'en', 'Page not found'], ['/br/a/b/c', 'pt-BR', 'Página não encontrada'], ['/chat/nope', 'es', 'Página no encontrada'], ['/404', 'es', 'Página no encontrada']]) {
    const res = await get(path);
    const html = await res.text();
    assert.equal(res.status, 404, path);
    assert.match(html, new RegExp(`<html lang="${lang}"`), path);
    assert.deepEqual(all(html, /<title>([^<]+)</g), [`${title} · Daisu`], path);
    assert.match(html, new RegExp(`<h1[^>]*>${title}`), path);
    assert.match(meta(html, 'robots')[0], /noindex/, path);
  }
  for (const path of ['/nope.php', '/es/nope.php', '/a/nope.php']) assert.equal((await get(path)).status, 404, path);
});

test('archivos, páginas privadas y acceso', async () => {
  for (const path of ['/favicon.ico', '/apple-touch-icon.png', '/brand/og.jpg', '/manifest.webmanifest']) assert.equal((await get(path)).status, 200, path);
  const { icons } = await (await get('/manifest.webmanifest')).json();
  for (const { src } of icons) assert.equal((await get(src)).status, 200, src);
  const chat = await get('/chat');
  assert.deepEqual([chat.status, new URL(chat.headers.get('location')!, HOME).pathname], [307, '/login']);
  assert.match(meta(await (await get('/login')).text(), 'robots')[0], /noindex/);
  assert.doesNotMatch(await (await get('/robots.txt')).text(), /^Disallow: \/$/m);
});
