import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import config from '../next.config';
import { ALL_ROUTES, SHOW_PLANS } from '../src/lib/constants/routes';

test('el proxy conoce todas las páginas', () => {
  const pages = readdirSync(new URL('../src/app/[locale]/', import.meta.url), { recursive: true, encoding: 'utf8' })
    .map(file => `/${file.replaceAll('\\', '/')}`).filter(file => file.endsWith('/page.tsx'))
    .map(file => file.replace(/\/page\.tsx$/, '').replace(/\/\([^)]+\)/g, '') || '/')
    .filter(path => !path.includes('[') && (SHOW_PLANS || !['/membership', '/checkout'].includes(path)));
  assert.deepEqual(pages.filter(path => !ALL_ROUTES.includes(path)), []);
});

test('solo un servidor de pruebas pide que no lo indexen', async () => {
  const robots = async () => (await config.headers!()).flatMap(rule => rule.headers).find(h => h.key === 'X-Robots-Tag')?.value;
  const before = process.env.NOINDEX;
  delete process.env.NOINDEX;
  assert.equal(await robots(), undefined);
  process.env.NOINDEX = '1';
  assert.equal(await robots(), 'noindex, nofollow');
  if (before === undefined) delete process.env.NOINDEX; else process.env.NOINDEX = before;
});
