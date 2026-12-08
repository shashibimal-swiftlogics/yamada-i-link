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

/**
 * Strip SQL `--` / block comments with a small state machine.
 * Preserves single quotes (`''` escapes), double quotes (`""`), and `$tag$...$tag$`
 * dollar quotes so comment markers inside strings/line comments are not treated as real.
 * Not a full SQL lexer (no nested block comments, limited E'…' escape forms).
 */
export function stripSqlComments(sql) {
  const s = String(sql ?? '');
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    const n = s[i + 1];

    if (c === '$') {
      const open = s.slice(i).match(/^\$([A-Za-z_][A-Za-z0-9_]*)?\$/);
      if (open) {
        const tag = open[0];
        out += tag;
        i += tag.length;
        const end = s.indexOf(tag, i);
        if (end === -1) {
          out += s.slice(i);
          break;
        }
        out += s.slice(i, end + tag.length);
        i = end + tag.length;
        continue;
      }
    }

    if (c === "'" || c === '"') {
      const q = c;
      out += q;
      i += 1;
      while (i < s.length) {
        if (s[i] === q && s[i + 1] === q) {
          out += q + q;
          i += 2;
          continue;
        }
        out += s[i];
        if (s[i] === q) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }

    if (c === '-' && n === '-') {
      i += 2;
      while (i < s.length && s[i] !== '\n') i += 1;
      out += ' ';
      continue;
    }

    if (c === '/' && n === '*') {
      i += 2;
      while (i + 1 < s.length && !(s[i] === '*' && s[i + 1] === '/')) i += 1;
      i = Math.min(i + 2, s.length);
      out += ' ';
      continue;
    }

    out += c;
    i += 1;
  }
  return out;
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
