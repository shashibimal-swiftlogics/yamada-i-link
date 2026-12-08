// Pure-JS mirror of supabase/migrations/202610300001_sample.sql RLS intent.
// Runs offline without applying migrations. Not a substitute for live Postgres RLS proofs.
// Demo PIN / UI filters are NOT modelled as authorization.

export const ROLES = Object.freeze(['store', 'hq', 'factory']);

/**
 * @typedef {{ userId: string, storeId: string|null, role: 'store'|'hq'|'factory' }} Membership
 * @typedef {{ id: string, storeId: string }} OrderRow
 * @typedef {{ orderId: string, productId: string, quantity: number }} OrderItemRow
 */

export function assertMembership(m) {
  if (!m || typeof m.userId !== 'string' || !ROLES.includes(m.role)) throw new Error('invalid membership');
  if (m.role === 'store' && !m.storeId) throw new Error('store role requires store_id');
  return m;
}

/** anon / public: no schema access (matches revoke + grant usage only to authenticated). */
export function canUseSchema(actor) {
  return Boolean(actor?.authenticated && actor.membership);
}

export function canSelectOwnMembership(actor, row) {
  if (!canUseSchema(actor)) return false;
  return row.userId === actor.membership.userId;
}

export function canSelectStore(actor, storeId) {
  if (!canUseSchema(actor)) return false;
  const m = actor.membership;
  return m.role === 'hq' || m.role === 'factory' || m.storeId === storeId;
}

export function canSelectProduct(actor) {
  return canUseSchema(actor);
}

export function canSelectOrder(actor, order) {
  if (!canUseSchema(actor)) return false;
  const m = actor.membership;
  return m.role === 'hq' || m.role === 'factory' || m.storeId === order.storeId;
}

export function canSelectOrderItem(actor, item, ordersById) {
  const order = ordersById.get(item.orderId);
  if (!order) return false;
  return canSelectOrder(actor, order);
}

/** Migration grants SELECT only; no INSERT/UPDATE/DELETE for authenticated clients. */
export function canClientMutate(_actor, _table) {
  return false;
}

/**
 * Evaluate adversarial visibility for two stores + HQ/factory against a fixture dataset.
 * @returns {{ visibleOrderIds: string[], visibleStoreIds: string[], visibleItemKeys: string[] }}
 */
export function visibleFor(actor, { stores, orders, items }) {
  const visibleStoreIds = stores.filter((s) => canSelectStore(actor, s.id)).map((s) => s.id);
  const visibleOrderIds = orders.filter((o) => canSelectOrder(actor, o)).map((o) => o.id);
  const ordersById = new Map(orders.map((o) => [o.id, o]));
  const visibleItemKeys = items
    .filter((it) => canSelectOrderItem(actor, it, ordersById))
    .map((it) => `${it.orderId}:${it.productId}`);
  return { visibleOrderIds, visibleStoreIds, visibleItemKeys };
}

/** Strip SQL line (`--`) and block comments before privilege scans. */
export function stripSqlComments(sql) {
  return String(sql ?? '')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n]*/g, ' ');
}

/**
 * True when SQL appears to GRANT write privileges to clients (insert/update/delete/all,
 * including multi-privilege lists like `GRANT SELECT, INSERT`, mid-line grants, and
 * `ALTER DEFAULT PRIVILEGES ... GRANT ...`). Scans the whole script after comment strip.
 * Ignores only real `REVOKE GRANT OPTION FOR ... ON ...` (not comment text containing "revoke").
 */
export function sqlGrantsClientWrites(sql) {
  const cleaned = stripSqlComments(sql);
  // Match GRANT anywhere (not only line-start). Privilege list runs until the ON target.
  const grantRe = /\bgrant\b([^;]*?)\bon\b/gi;
  let match;
  while ((match = grantRe.exec(cleaned)) !== null) {
    const before = cleaned.slice(Math.max(0, match.index - 16), match.index).toLowerCase();
    const privileges = match[1].toLowerCase();
    // Only skip `REVOKE GRANT OPTION FOR <priv> ON ...` — not "revoke" in nearby comments/tokens.
    if (/\brevoke\s+$/.test(before) && /^\s*option\s+for\b/.test(privileges)) continue;
    // USAGE-only / SELECT-only are fine; ALL or any write verb is not.
    if (/\ball\b/.test(privileges)) return true;
    if (/\b(insert|update|delete)\b/.test(privileges)) return true;
  }
  return false;
}

/** Static invariants expected in the authored migration SQL (string checks). */
export function migrationPolicyInvariants(sql) {
  const checks = [
    ['schema_yil_sample', /create schema if not exists yil_sample/i],
    ['revoke_anon_public', /revoke all on schema yil_sample from public,\s*anon/i],
    ['grant_authenticated_usage', /grant usage on schema yil_sample to authenticated/i],
    ['rls_orders', /alter table yil_sample\.orders enable row level security/i],
    ['rls_items', /alter table yil_sample\.order_items enable row level security/i],
    ['policy_scoped_orders', /create policy scoped_orders/i],
    ['policy_own_membership', /create policy own_membership/i],
    ['select_only_grant', /grant select on all tables in schema yil_sample to authenticated/i],
    ['store_role_requires_store', /check\(role <> 'store' or store_id is not null\)/i],
  ];
  const results = [];
  for (const [name, re, expect = true] of checks) {
    const hit = re.test(sql);
    results.push({ name, ok: expect ? hit : !hit });
  }
  results.push({ name: 'no_insert_grant', ok: !sqlGrantsClientWrites(sql) });
  return results;
}
