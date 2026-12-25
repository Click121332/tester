import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ChannelType, Collection, PermissionFlagsBits, PermissionsBitField } from 'discord.js';
import { DEPARTMENTS, data, execute } from '../src/createDepartmentThreads.js';

function fakeInteraction({ existing = [], failOn, inGuild = true, type = ChannelType.GuildText,
  member = [PermissionFlagsBits.ManageThreads],
  bot = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.CreatePublicThreads] } = {}) {
  const created = [];
  const replies = [];
  return {
    created,
    replies,
    inCachedGuild: () => inGuild,
    memberPermissions: new PermissionsBitField(member),
    appPermissions: new PermissionsBitField(bot),
    user: { tag: 'tester' },
    channel: {
      type,
      threads: {
        fetchActive: async () => ({
          threads: new Collection(existing.map((name, i) => [String(i), { name }])),
        }),
        create: async (options) => {
          if (options.name === failOn) throw new Error('boom');
          created.push(options);
          return { toString: () => `<#${options.name}>` };
        },
      },
    },
    reply: async (r) => replies.push(r.content),
    deferReply: async () => {},
    editReply: async (r) => replies.push(r),
  };
}

test('command definition is valid', () => {
  const json = data.toJSON();
  assert.equal(json.name, 'create-department-threads');
  assert.deepEqual(json.integration_types, [0, 1]);
});

test('creates every department as a public thread, in order', async () => {
  const i = fakeInteraction();
  await execute(i);
  assert.deepEqual(i.created.map((t) => t.name), DEPARTMENTS);
  assert.ok(i.created.every((t) => t.type === ChannelType.PublicThread));
});

test('skips threads that already exist', async () => {
  const i = fakeInteraction({ existing: ['Security'] });
  await execute(i);
  assert.equal(i.created.length, DEPARTMENTS.length - 1);
  assert.match(i.replies[0], /Security \(already exists\)/);
});

test('one failure does not stop the rest', async (t) => {
  t.mock.method(console, 'error', () => {});
  const i = fakeInteraction({ failOn: 'Operations' });
  await execute(i);
  assert.equal(i.created.length, DEPARTMENTS.length - 1);
  assert.match(i.replies[0], /❌ Operations \(boom\)/);
});

for (const [label, options, message] of [
  ['bot not in server', { inGuild: false }, /added to this server/],
  ['member lacks permission', { member: [] }, /Manage Threads/],
  ['wrong channel type', { type: ChannelType.GuildVoice }, /text or announcement/],
  ['bot lacks permission', { bot: [PermissionFlagsBits.ViewChannel] }, /CreatePublicThreads/],
]) {
  test(`refuses when ${label}`, async () => {
    const i = fakeInteraction(options);
    await execute(i);
    assert.equal(i.created.length, 0);
    assert.match(i.replies[0], message);
  });
}
