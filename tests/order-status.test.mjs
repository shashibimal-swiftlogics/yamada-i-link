import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ORDER_STATUSES,
  allowedNextStatuses,
  assertTransitionStatus,
  canTransitionStatus,
} from '../lib/order-status.mjs';

test('allowed transitions are forward-only including same status', () => {
  assert.deepEqual(allowedNextStatuses('受付済み'), ORDER_STATUSES);
  assert.deepEqual(allowedNextStatuses('準備中'), ['準備中', '出荷済み']);
  assert.deepEqual(allowedNextStatuses('出荷済み'), ['出荷済み']);
  assert.equal(canTransitionStatus('準備中', '受付済み'), false);
  assert.equal(canTransitionStatus('出荷済み', '準備中'), false);
  assert.equal(canTransitionStatus('受付済み', '出荷済み'), true);
});

test('assertTransitionStatus rejects backward jumps', () => {
  assert.equal(assertTransitionStatus('受付済み', '準備中'), '準備中');
  assert.throws(() => assertTransitionStatus('出荷済み', '受付済み'));
  assert.throws(() => assertTransitionStatus('受付済み', '不明'));
});
