import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  TEST_GUILD,
  TEST_PENDING_ROLE_NAME,
  TEST_ROLE_NAME,
  grantTestRole,
} from '../lib/discord-verification.ts';

const userId = '111111111111111111';
const verified = '222222222222222222';
const pending = '333333333333333333';
const unrelated = '444444444444444444';
const config = { botToken: 'test-fixture', role: verified, pendingRole: pending };

function mockGuild(t, { grantStatus = 204, removeStatus = 204, pendingPermissions = '0' } = {}) {
  const memberRoles = new Set([pending, unrelated]);
  const mutations = [];

  t.mock.method(globalThis, 'fetch', (url, { method = 'GET' }) => {
    const path = new URL(url).pathname;
    assert.ok(path.startsWith(`/api/v10/guilds/${TEST_GUILD}/`));

    if (path.endsWith(`/members/${userId}`)) {
      return Response.json({ user: { id: userId }, roles: [...memberRoles] });
    }
    if (path === `/api/v10/guilds/${TEST_GUILD}/roles`) {
      return Response.json([
        { id: verified, name: TEST_ROLE_NAME, permissions: '0', managed: false },
        { id: pending, name: TEST_PENDING_ROLE_NAME, permissions: pendingPermissions, managed: false },
      ]);
    }
    const roleId = path.split('/').at(-1);
    mutations.push([method, roleId]);
    if (method === 'PUT' && roleId === verified) {
      if (grantStatus === 204) memberRoles.add(verified);
      return new Response(null, { status: grantStatus });
    }
    assert.equal(method, 'DELETE');
    assert.equal(roleId, pending);
    if (removeStatus === 204) memberRoles.delete(pending);
    return new Response(null, { status: removeStatus });
  });

  return { memberRoles, mutations, enableRemoval: () => { removeStatus = 204; } };
}

test('grants the verified role before removing the pending role', async t => {
  const { memberRoles, mutations } = mockGuild(t);
  assert.equal(await grantTestRole(config, userId), 'granted');
  assert.deepEqual(mutations, [['PUT', verified], ['DELETE', pending]]);
  assert.deepEqual(memberRoles, new Set([verified, unrelated]));
});

test('keeps the pending role if Discord rejects the grant', async t => {
  const { memberRoles, mutations } = mockGuild(t, { grantStatus: 403 });
  assert.equal(await grantTestRole(config, userId), 'unavailable');
  assert.deepEqual(mutations, [['PUT', verified]]);
  assert.deepEqual(memberRoles, new Set([pending, unrelated]));
});

test('retries only the removal after the verified role was granted', async t => {
  const { memberRoles, mutations, enableRemoval } = mockGuild(t, { removeStatus: 503 });
  assert.equal(await grantTestRole(config, userId), 'unavailable');
  assert.deepEqual(memberRoles, new Set([pending, verified, unrelated]));
  enableRemoval();
  assert.equal(await grantTestRole(config, userId), 'granted');
  assert.deepEqual(mutations, [['PUT', verified], ['DELETE', pending], ['DELETE', pending]]);
  assert.deepEqual(memberRoles, new Set([verified, unrelated]));
});

test('rejects a pending role with elevated permissions before making changes', async t => {
  const { mutations } = mockGuild(t, { pendingPermissions: '8' });
  assert.equal(await grantTestRole(config, userId), 'unavailable');
  assert.deepEqual(mutations, []);
});

test('preserves grant-only behavior when the pending role is not configured', async t => {
  const { memberRoles, mutations } = mockGuild(t);
  assert.equal(await grantTestRole({ ...config, pendingRole: '' }, userId), 'granted');
  assert.deepEqual(mutations, [['PUT', verified]]);
  assert.deepEqual(memberRoles, new Set([pending, verified, unrelated]));
});
