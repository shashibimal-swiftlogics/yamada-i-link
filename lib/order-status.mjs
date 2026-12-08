// BR-05: demo fulfillment statuses advance forward only (受付済み → 準備中 → 出荷済み).
// Same-status updates are allowed as no-ops. Backward or unknown jumps are rejected.

export const ORDER_STATUSES = Object.freeze(['受付済み', '準備中', '出荷済み']);

const RANK = Object.freeze(Object.fromEntries(ORDER_STATUSES.map((s, i) => [s, i])));

export function isOrderStatus(value) {
  return typeof value === 'string' && Object.hasOwn(RANK, value);
}

/** Next statuses the UI may offer from `current` (includes current for no-op). */
export function allowedNextStatuses(current) {
  if (!isOrderStatus(current)) return [];
  return ORDER_STATUSES.filter((s) => RANK[s] >= RANK[current]);
}

export function canTransitionStatus(from, to) {
  if (!isOrderStatus(from) || !isOrderStatus(to)) return false;
  return RANK[to] >= RANK[from];
}

export function assertTransitionStatus(from, to) {
  if (!canTransitionStatus(from, to)) {
    throw new Error(`状態は ${ORDER_STATUSES.join(' → ')} の順でのみ変更できます。`);
  }
  return to;
}
