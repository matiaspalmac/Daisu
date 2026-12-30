import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { textOn } from '../src/lib/utils/format';

test('el texto de la burbuja contrasta con su fondo', () => {
  assert.equal(textOn('#1e2430', 'x'), '#ffffff');
  assert.equal(textOn('#F5F3FF', 'x'), '#130f54');
  assert.equal(textOn('var(--surface2)', 'var(--text)'), 'var(--text)');
});
