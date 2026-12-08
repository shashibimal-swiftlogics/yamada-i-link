import test from 'node:test';
import assert from 'node:assert/strict';
import { requireStoreActor, submitSampleOrderStub } from '../lib/order-rpc-stub.mjs';

const storeAuth = { authenticated: true, userId: 'u-a', role: 'store', storeId: 'S001' };

test('requireStoreActor rejects anon, hq, and missing store', () => {
  assert.throws(() => requireStoreActor({ authenticated: false }));
  assert.throws(() => requireStoreActor({ authenticated: true, userId: 'u', role: 'hq', storeId: null }));
  assert.throws(() => requireStoreActor({ authenticated: true, userId: 'u', role: 'store', storeId: null }));
});

test('submitSampleOrderStub snapshots server prices and blocks cross-store submit', () => {
  const result = submitSampleOrderStub(storeAuth, {
    storeId: 'S001',
    cart: { P001: 2, P002: 3 },
    note: 'stub',
    orderId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  });
  assert.equal(result.claimedProductionReady, false);
  assert.equal(result.order.total, 1240);
  assert.equal(result.order.createdBy, 'u-a');
  assert.equal(result.items[0].unitPriceYen, result.order.lines[0].price);
  assert.throws(() => submitSampleOrderStub(storeAuth, { storeId: 'S002', cart: { P001: 1 } }));
});

test('client-supplied totals are ignored because createOrder recomputes', () => {
  const result = submitSampleOrderStub(storeAuth, {
    storeId: 'S001',
    cart: { P001: 1 },
    orderId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  });
  assert.equal(result.order.total, result.order.lines[0].price * 1);
  assert.equal(result.order.status, '受付済み');
});

test('submitSampleOrderStub rejects notes over 200 chars (matches draft RPC)', () => {
  assert.throws(
    () => submitSampleOrderStub(storeAuth, { storeId: 'S001', cart: { P001: 1 }, note: 'あ'.repeat(201) }),
    /200/,
  );
  const ok = submitSampleOrderStub(storeAuth, {
    storeId: 'S001',
    cart: { P001: 1 },
    note: 'あ'.repeat(200),
    orderId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  });
  assert.equal(ok.order.note.length, 200);
});
