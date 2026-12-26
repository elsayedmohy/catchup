// Run with: npm run test --workspace @catchup/mobile
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

const store = new Map();
mock.module('@react-native-async-storage/async-storage', {
  defaultExport: {
    getItem: async (key) => store.get(key) ?? null,
    setItem: async (key, value) => void store.set(key, value),
    removeItem: async (key) => void store.delete(key),
  },
});
const { isRetryable, shareQueue } = await import('./shareQueue.ts');

test('keeps every link when several are shared at once', async () => {
  await Promise.all([shareQueue.add('https://a.co'), shareQueue.add('https://b.co')]);
  await shareQueue.add('https://a.co');
  assert.deepEqual(await shareQueue.list(), ['https://a.co', 'https://b.co']);

  await Promise.all([shareQueue.remove('https://a.co'), shareQueue.add('https://c.co')]);
  assert.deepEqual(await shareQueue.list(), ['https://b.co', 'https://c.co']);

  await shareQueue.clear();
  assert.deepEqual(await shareQueue.list(), []);
});

test('reads the single URL stored by older versions', async () => {
  store.set('catchup_pending_share', 'https://old.co');
  await shareQueue.add('https://new.co');
  assert.deepEqual(await shareQueue.list(), ['https://old.co', 'https://new.co']);
});

test('retries outages but not refused links', () => {
  for (const status of [0, 401, 429, 500, 503]) assert.equal(isRetryable(status), true);
  for (const status of [400, 404, 422]) assert.equal(isRetryable(status), false);
});
