import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  assertMembership,
  canClientMutate,
  canUseSchema,
  migrationPolicyInvariants,
  sqlGrantsClientWrites,
  visibleFor,
} from '../lib/rls-policy-model.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const migrationSql = readFileSync(join(root, 'supabase/migrations/202610300001_sample.sql'), 'utf8');

const stores = [{ id: 'S001' }, { id: 'S002' }, { id: 'S003' }];
const orders = [
  { id: 'o1', storeId: 'S001' },
  { id: 'o2', storeId: 'S002' },
];
const items = [
  { orderId: 'o1', productId: 'P001', quantity: 2 },
  { orderId: 'o2', productId: 'P002', quantity: 1 },
];

const storeA = {
  authenticated: true,
  membership: assertMembership({ userId: 'u-a', storeId: 'S001', role: 'store' }),
};
const storeB = {
  authenticated: true,
  membership: assertMembership({ userId: 'u-b', storeId: 'S002', role: 'store' }),
};
const hq = {
  authenticated: true,
  membership: assertMembership({ userId: 'u-hq', storeId: null, role: 'hq' }),
};
const factory = {
  authenticated: true,
  membership: assertMembership({ userId: 'u-f', storeId: null, role: 'factory' }),
};
const anon = { authenticated: false, membership: null };

test('migration SQL keeps SELECT-only RLS posture (offline invariant scan)', () => {
  const results = migrationPolicyInvariants(migrationSql);
  for (const r of results) assert.equal(r.ok, true, r.name);
  assert.equal(sqlGrantsClientWrites(migrationSql), false);
});

test('sqlGrantsClientWrites catches GRANT ALL and multi-privilege write grants', () => {
  assert.equal(sqlGrantsClientWrites('grant select on all tables in schema yil_sample to authenticated;'), false);
  assert.equal(sqlGrantsClientWrites('grant usage on schema yil_sample to authenticated;'), false);
  assert.equal(sqlGrantsClientWrites('revoke all on schema yil_sample from public, anon;'), false);
  assert.equal(sqlGrantsClientWrites('revoke grant option for insert on table yil_sample.orders from authenticated;'), false);
  assert.equal(sqlGrantsClientWrites('grant all on all tables in schema yil_sample to authenticated;'), true);
  assert.equal(sqlGrantsClientWrites('grant select, insert on table yil_sample.orders to authenticated;'), true);
  assert.equal(sqlGrantsClientWrites('GRANT UPDATE, DELETE ON yil_sample.orders TO authenticated;'), true);
  const polluted = migrationSql + '\ngrant all on all tables in schema yil_sample to authenticated;\n';
  assert.equal(migrationPolicyInvariants(polluted).find((r) => r.name === 'no_insert_grant').ok, false);
});

test('sqlGrantsClientWrites catches mid-line and ALTER DEFAULT PRIVILEGES write grants', () => {
  assert.equal(
    sqlGrantsClientWrites('begin; grant insert on table yil_sample.orders to authenticated; commit;'),
    true,
  );
  assert.equal(
    sqlGrantsClientWrites('alter default privileges in schema yil_sample grant all on tables to authenticated;'),
    true,
  );
  assert.equal(
    sqlGrantsClientWrites('alter default privileges in schema yil_sample grant select on tables to authenticated;'),
    false,
  );
  assert.equal(
    sqlGrantsClientWrites('/* note */ alter default privileges for role postgres in schema yil_sample grant insert, update on tables to authenticated;'),
    true,
  );
  const inlinePolluted = migrationSql.replace(
    'grant select on all tables in schema yil_sample to authenticated;',
    'grant select on all tables in schema yil_sample to authenticated; alter default privileges in schema yil_sample grant all on tables to authenticated;',
  );
  assert.equal(migrationPolicyInvariants(inlinePolluted).find((r) => r.name === 'no_insert_grant').ok, false);
});

test('sqlGrantsClientWrites does not hide write grants after revoke text in comments', () => {
  assert.equal(
    sqlGrantsClientWrites('/* revoke */ grant insert on table yil_sample.orders to authenticated;'),
    true,
  );
  assert.equal(
    sqlGrantsClientWrites('-- do not revoke blindly\ngrant insert on table yil_sample.orders to authenticated;'),
    true,
  );
  assert.equal(
    sqlGrantsClientWrites('/* revoke all from anon */ grant all on all tables in schema yil_sample to authenticated;'),
    true,
  );
  // Real REVOKE GRANT OPTION FOR remains a non-grant.
  assert.equal(
    sqlGrantsClientWrites('revoke grant option for insert on table yil_sample.orders from authenticated;'),
    false,
  );
});

test('quote-safe comment strip keeps write grants that naive /* */ or -- strippers would eat', () => {
  // Line comment contains `/*`; must NOT swallow the next-line GRANT through a later `*/`.
  assert.equal(
    sqlGrantsClientWrites('-- hide /*\ngrant insert on table yil_sample.orders to authenticated;\n*/ select 1;'),
    true,
  );
  // Quoted comment markers must not start comments.
  assert.equal(
    sqlGrantsClientWrites("select '-- /*'; grant insert on table yil_sample.orders to authenticated;"),
    true,
  );
  assert.equal(
    sqlGrantsClientWrites('select \'/* not a comment\'; grant update on table yil_sample.orders to authenticated;'),
    true,
  );
  assert.equal(
    sqlGrantsClientWrites('select $$ -- /* $$; grant delete on table yil_sample.orders to authenticated;'),
    true,
  );
  assert.equal(
    sqlGrantsClientWrites('select "col--x"; grant all on all tables in schema yil_sample to authenticated;'),
    true,
  );
});

test('anon cannot use schema; clients cannot mutate any table', () => {
  assert.equal(canUseSchema(anon), false);
  assert.equal(visibleFor(anon, { stores, orders, items }).visibleOrderIds.length, 0);
  for (const table of ['stores', 'products', 'memberships', 'orders', 'order_items']) {
    assert.equal(canClientMutate(storeA, table), false);
    assert.equal(canClientMutate(hq, table), false);
  }
});

test('store A sees only S001 orders/items; store B cannot see S001', () => {
  const a = visibleFor(storeA, { stores, orders, items });
  const b = visibleFor(storeB, { stores, orders, items });
  assert.deepEqual(a.visibleStoreIds, ['S001']);
  assert.deepEqual(a.visibleOrderIds, ['o1']);
  assert.deepEqual(a.visibleItemKeys, ['o1:P001']);
  assert.deepEqual(b.visibleStoreIds, ['S002']);
  assert.deepEqual(b.visibleOrderIds, ['o2']);
  assert.ok(!b.visibleOrderIds.includes('o1'));
});

test('hq and factory see all stores and orders', () => {
  for (const actor of [hq, factory]) {
    const v = visibleFor(actor, { stores, orders, items });
    assert.deepEqual(v.visibleStoreIds, ['S001', 'S002', 'S003']);
    assert.deepEqual(v.visibleOrderIds, ['o1', 'o2']);
    assert.equal(v.visibleItemKeys.length, 2);
  }
});

test('store membership without store_id is rejected by model', () => {
  assert.throws(() => assertMembership({ userId: 'u', storeId: null, role: 'store' }));
});
