import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { startsRun, textOn } from '../src/lib/utils/format';

test('el texto de la burbuja contrasta con su fondo', () => {
  assert.equal(textOn('#1e2430', 'x'), '#ffffff');
  assert.equal(textOn('#F5F3FF', 'x'), '#130f54');
  assert.equal(textOn('var(--surface2)', 'var(--text)'), 'var(--text)');
});

test('los mensajes seguidos de una persona van juntos, salvo que pase un rato', () => {
  const at = (senderId: number, minute: number) => ({ senderId, timestamp: `2026-01-01T10:${String(minute).padStart(2, '0')}:00Z` });
  assert.equal(startsRun(undefined, at(1, 0)), true);
  assert.equal(startsRun(at(1, 0), at(1, 4)), false);
  assert.equal(startsRun(at(1, 0), at(2, 0)), true);
  assert.equal(startsRun(at(1, 0), at(1, 6)), true);
});
