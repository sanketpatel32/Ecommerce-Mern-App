import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seedAction } from '../backend/utils/seedAction.js';

test('refuses both resets by default and outside development', () => {
  for (const args of [[], ['-d']]) {
    assert.equal(seedAction(args, 'development'), null);
    for (const env of ['production', undefined]) {
      assert.equal(seedAction([...args, '--confirm-reset'], env), null);
    }
  }
  assert.equal(seedAction(['--typo', '--confirm-reset'], 'development'), null);
});

test('requires explicit confirmation for each supported reset', () => {
  assert.equal(seedAction(['--confirm-reset'], 'development'), 'import');
  assert.equal(seedAction(['-d', '--confirm-reset'], 'development'), 'destroy');
});
