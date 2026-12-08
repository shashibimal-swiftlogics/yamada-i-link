# Local Supabase / RLS adversarial scaffolding

## What runs in CI / `pnpm test` (no Docker required)

`tests/rls-adversarial.test.mjs` loads `supabase/migrations/202610300001_sample.sql` and:

1. Asserts migration policy invariants (schema revoke, RLS enabled, SELECT-only grants, no INSERT grants).
2. Runs a pure-JS policy model (`lib/rls-policy-model.mjs`) with two store identities + HQ/factory against fictional fixture rows.

This does **not** prove live Postgres RLS. It locks the authored intent so regressions in the SQL text or policy model are caught offline.

## Optional live local proof (human / Gate A tooling)

Requires a disposable local Supabase (or Postgres with `auth.uid()` stubs). **Do not** point at the remote project.

1. Apply only `supabase/migrations/202610300001_sample.sql` and `supabase/seed.sql` locally.
2. Provision three `auth.users` + `yil_sample.memberships` (store S001, store S002, hq).
3. Run `supabase/tests/adversarial.sql` (or equivalent) as each JWT role.
4. Record PASS/FAIL in a P06 evidence note before any Gate A claim.

Remote apply, Auth provisioning, and production deploy remain human-only (PDC-YIL).
