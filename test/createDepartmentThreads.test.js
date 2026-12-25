import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEPARTMENTS, data, execute } from '../src/createDepartmentThreads.js';

test('command is profile-install only', () => {
  const json = data.toJSON();
  assert.equal(json.name, 'create-department-threads');
  assert.deepEqual(json.integration_types, [1]);
});

test('posts one message per department, in order', async () => {
  const sent = [];
  await execute({
    reply: async (content) => sent.push(['reply', content]),
    followUp: async (content) => sent.push(['followUp', content]),
  });
  assert.deepEqual(sent.map(([, content]) => content), DEPARTMENTS);
  assert.deepEqual(sent.map(([kind]) => kind), ['reply', ...Array(DEPARTMENTS.length - 1).fill('followUp')]);
});

test('department list fits the one reply + 5 follow-ups limit', () => {
  assert.ok(DEPARTMENTS.length <= 6);
});
