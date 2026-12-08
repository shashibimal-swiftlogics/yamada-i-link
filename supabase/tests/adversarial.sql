-- Local-only adversarial checklist for yil_sample RLS.
-- NOT executed by pnpm test. Requires disposable local Supabase + memberships.
-- Expected: anon sees nothing; store A cannot read store B orders; hq/factory read all; no client writes.

-- 0) As anon / no JWT
-- select * from yil_sample.stores;          -- expect ERROR or 0 (no usage / no grant)
-- select * from yil_sample.orders;          -- expect fail

-- 1) As store member S001
-- select store_id from yil_sample.memberships;           -- own row only
-- select id from yil_sample.stores;                      -- S001 only (or HQ-visible set)
-- select id from yil_sample.orders where store_id='S002'; -- 0 rows
-- insert into yil_sample.orders(store_id, created_by) values ('S001', auth.uid()); -- expect fail (no grant)

-- 2) As store member S002
-- select id from yil_sample.orders where store_id='S001'; -- 0 rows

-- 3) As hq or factory
-- select count(*) from yil_sample.orders;                -- all sample orders
-- insert into yil_sample.order_items values (...);       -- expect fail

-- Record results outside this file; do not claim production readiness from comments alone.
select 'adversarial.sql is a checklist — run statements manually on local Supabase' as notice;
