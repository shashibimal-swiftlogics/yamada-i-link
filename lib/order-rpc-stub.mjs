// Local contract stub for a future atomic order RPC (FR-AUTH / FR-DB).
// Does NOT talk to Supabase. Not production-ready. Gate A required before wiring.
// Price snapshots and membership checks mirror the intended server behaviour.

import { createOrder } from './catalog.mjs';

/**
 * @typedef {{ authenticated: boolean, userId?: string, role?: 'store'|'hq'|'factory', storeId?: string|null }} AuthContext
 */

export function requireStoreActor(auth) {
  if (!auth?.authenticated || !auth.userId) throw new Error('認証が必要です。');
  if (auth.role !== 'store' || !auth.storeId) throw new Error('店舗メンバーのみ発注できます。');
  return auth;
}

/**
 * Simulate `yil_sample.submit_sample_order`: validate membership, snapshot prices via createOrder,
 * reject client-supplied totals/prices, return an immutable order row + items (in-memory only).
 */
export function submitSampleOrderStub(auth, { storeId, cart, note = '', orderId } = {}, master) {
  const actor = requireStoreActor(auth);
  if (storeId !== actor.storeId) throw new Error('自店舗以外への発注はできません。');
  // Match draft RPC: reject over-length notes (do not silently truncate like browser createOrder).
  if (typeof note !== 'string' || note.length > 200) throw new Error('連絡事項は200字以内にしてください。');
  // Server recomputes lines/prices; ignore any client unit prices/totals by using createOrder.
  const order = createOrder(storeId, cart, note, orderId, master);
  order.createdBy = actor.userId;
  return Object.freeze({
    order: Object.freeze({ ...order, lines: order.lines.map((l) => Object.freeze({ ...l })) }),
    items: Object.freeze(order.lines.map((l) => Object.freeze({ productId: l.id, quantity: l.quantity, unitPriceYen: l.price }))),
    claimedProductionReady: false,
  });
}
