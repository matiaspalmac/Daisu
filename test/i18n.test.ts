import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

type Messages = { [key: string]: string | Messages };

const flatten = (node: Messages, prefix = ''): string[] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [prefix + key]);

const locales = Object.fromEntries(['es', 'en', 'pt-BR'].map(locale =>
  [locale, new Set(flatten(JSON.parse(readFileSync(new URL(`../locales/${locale}.json`, import.meta.url), 'utf8'))))]));

test('los tres idiomas tienen las mismas claves', () => {
  assert.deepEqual([...locales.en].sort(), [...locales.es].sort());
  assert.deepEqual([...locales['pt-BR']].sort(), [...locales.es].sort());
});

// shortcut: only sees literal keys, not t(`a.${b}`); type next-intl messages if dynamic keys start breaking
test('toda clave literal usada en el código existe', () => {
  const src = new URL('../src/', import.meta.url);
  const missing: string[] = [];
  for (const file of readdirSync(src, { recursive: true, encoding: 'utf8' }).filter(name => /\.tsx?$/.test(name))) {
    const code = readFileSync(new URL(file.replaceAll('\\', '/'), src), 'utf8');
    const namespaces: Record<string, string[]> = {};
    for (const [, name, namespace] of code.matchAll(/const (\w+) = (?:await )?(?:use|get)Translations\(["']([\w.]+)["']\)/g)) {
      (namespaces[name] ??= []).push(namespace);
    }
    for (const [name, candidates] of Object.entries(namespaces)) {
      for (const [, key] of code.matchAll(new RegExp(`\\b${name}(?:\\.rich)?\\(["']([\\w.]+)["']`, 'g'))) {
        if (!candidates.some(namespace => locales.es.has(`${namespace}.${key}`))) missing.push(`${file}: ${candidates[0]}.${key}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});
