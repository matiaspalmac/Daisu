import { expect, test } from 'bun:test';
import { diffWords } from '../src/lib/utils/diff';

test('marca lo quitado y lo añadido, y conserva los dos textos', () => {
  const [before, after] = ['I has a cat', 'I have a black cat'];
  const diff = diffWords(before, after);
  const join = (skip: string) => diff.filter(d => d.type !== skip).map(d => d.text).join('');
  expect(join('added')).toBe(before);
  expect(join('removed')).toBe(after);
  expect(diff.filter(d => d.type === 'removed').map(d => d.text)).toEqual(['has']);
  expect(diffWords('igual', 'igual')).toEqual([{ text: 'igual', type: 'equal' }]);
});
