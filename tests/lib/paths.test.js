import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isUnderPath } from '../../src/lib/paths.js';

const app_paths = ['/orgs', '/user', '/admin', '/staff'];

test('a listed path and the paths below it are inside', () => {
  assert.equal(isUnderPath('/orgs', app_paths), true);
  assert.equal(isUnderPath('/orgs/abc/accounts', app_paths), true);
  assert.equal(isUnderPath('/user/preferences', app_paths), true);
});

test('public paths are outside', () => {
  for (const pathname of ['/', '/pricing', '/docs/getting-started', '/landing/v2']) {
    assert.equal(isUnderPath(pathname, app_paths), false, pathname);
  }
});

test('a path that only starts with the same letters is outside', () => {
  assert.equal(isUnderPath('/orgsx', app_paths), false);
  assert.equal(isUnderPath('/users', app_paths), false);
});

test('no prefixes means nothing is inside', () => {
  assert.equal(isUnderPath('/orgs', []), false);
});
