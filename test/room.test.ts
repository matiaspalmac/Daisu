import { expect, test } from 'bun:test';
import { addMessage, mergeHistory } from '../src/features/chat/useRoom';
import type { Message } from '../src/lib/types/chat';

const message = (id: number, extra: Partial<Message> = {}): Message =>
  ({ id, roomId: 1, senderId: 1, username: 'Ana', userImage: '', content: `m${id}`, timestamp: '', reactions: [], ...extra });
const ids = (list: Message[]) => list.map(m => m.id);

test('la copia provisional se cambia por el mensaje confirmado, en su sitio', () => {
  const list = [message(1), message(-1, { status: 'sending', clientTempId: 'a' }), message(2)];
  const result = addMessage(list, message(3, { clientTempId: 'a' }));
  expect(ids(result)).toEqual([1, 3, 2]);
  expect(result[1].status).toBeUndefined();
  expect(addMessage(result, message(3))).toBe(result);
});

test('al reconectar no se pierde ni se repite nada', () => {
  const current = [message(1), message(2), message(5), message(-1, { status: 'error' })];
  expect(ids(mergeHistory([message(2), message(3), message(4)], current))).toEqual([2, 3, 4, 5, -1]);
  expect(ids(mergeHistory([], [message(7)]))).toEqual([7]);
});
