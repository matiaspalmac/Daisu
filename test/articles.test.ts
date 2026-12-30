import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ARTICLES } from '../src/features/news/articles';

test('cada noticia cita su fuente y respeta la licencia', () => {
  assert.equal(new Set(ARTICLES.map(a => a.slug)).size, ARTICLES.length, 'hay direcciones repetidas');
  assert.deepEqual(ARTICLES.map(a => a.date), ARTICLES.map(a => a.date).sort().reverse(), 'van de la más nueva a la más antigua');
  for (const { slug, date, image, shareImage, description, audio, sources, license } of ARTICLES) {
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/, slug);
    for (const text of Object.values(description)) assert.ok(text.length <= 160, `${slug}: descripción de ${text.length} caracteres`);
    assert.ok(sources.length, `${slug}: falta la fuente`);
    for (const source of sources) {
      const name = JSON.stringify(source.license.name);
      for (const url of [source.url, source.license.url]) assert.equal(new URL(url).protocol, 'https:', slug);
      if (/ND/.test(name)) assert.equal(source.change, 'summary', `${slug}: su licencia no permite adaptar ni traducir`);
      if (/SA/.test(name) && source.change !== 'summary') assert.deepEqual(license?.name, source.license.name, `${slug}: el texto debe llevar la misma licencia`);
    }
    if (audio) assert.ok(audio.transcript.trim(), `${slug}: falta la transcripción`);
    for (const file of [image.src, shareImage, ...(audio ? [audio.src] : [])]) assert.ok(existsSync(new URL(`../public${file}`, import.meta.url)), `falta public${file}`);
  }
});
