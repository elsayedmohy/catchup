import assert from 'node:assert/strict';
import { test } from 'node:test';
import { redirectSystemPath } from '../app/+native-intent.ts';

test('iOS share links never become a page', () => {
  const path = 'catchup://dataUrl=catchupShareKey#weburl';
  assert.equal(redirectSystemPath({ path, initial: true }), '/');
  assert.equal(redirectSystemPath({ path, initial: false }), null);
});

test('other links open as usual', () => {
  const path = 'catchup://item/123';
  assert.equal(redirectSystemPath({ path, initial: true }), path);
  assert.equal(redirectSystemPath({ path, initial: false }), path);
});
