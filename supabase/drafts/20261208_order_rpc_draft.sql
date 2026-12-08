-- DRAFT ONLY — YIL-SL-SAMPLE-002 / TR-20261208-1317-YIL-0002
-- NOT a migration. Do NOT apply to remote Supabase without Gate A + human approval.
-- Intended after: local RLS adversarial proofs against 202610300001_sample.sql.
-- Extends yil_sample with server-owned price snapshots and an atomic submit RPC.
-- Clients remain without INSERT/UPDATE/DELETE grants; only SECURITY DEFINER RPC writes.

-- begin;  -- leave commented until moved into migrations/ under Gate A

/*
-- Snapshot columns (server-owned at submit time)
alter table yil_sample.orders
  add column if not exists store_name text,
  add column if not exists route_code text;

alter table yil_sample.order_items
  add column if not exists unit_price_yen integer check (unit_price_yen >= 0),
  add column if not exists product_name text,
  add column if not exists ordering_unit text;

create or replace function yil_sample.submit_sample_order(
  p_store_id text,
  p_items jsonb,          -- [{"product_id":"P001","quantity":2}, ...]
  p_note text default ''
) returns yil_sample.orders
language plpgsql
security definer
set search_path = yil_sample, public
as $$
declare
  v_uid uuid := auth.uid();
  v_role text;
  v_member_store text;
  v_order yil_sample.orders;
  v_item jsonb;
  v_product yil_sample.products;
  v_qty int;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;
  select role, store_id into v_role, v_member_store
    from yil_sample.memberships where user_id = v_uid;
  if v_role is distinct from 'store' or v_member_store is distinct from p_store_id then
    raise exception 'store membership required for own store only';
  end if;
  if p_note is null or length(p_note) > 200 then
    raise exception 'note too long';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 100 then
    raise exception 'invalid items';
  end if;

  insert into yil_sample.orders(store_id, created_by, note, store_name, route_code)
  select s.id, v_uid, coalesce(p_note, ''), s.name, null
  from yil_sample.stores s where s.id = p_store_id
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 99 then
      raise exception 'invalid quantity';
    end if;
    select * into v_product from yil_sample.products where id = v_item->>'product_id';
    if not found then
      raise exception 'unknown product';
    end if;
    insert into yil_sample.order_items(order_id, product_id, quantity, unit_price_yen, product_name, ordering_unit)
    values (v_order.id, v_product.id, v_qty, v_product.price, v_product.name, v_product.unit);
  end loop;

  return v_order;
end;
$$;

revoke all on function yil_sample.submit_sample_order(text, jsonb, text) from public, anon;
grant execute on function yil_sample.submit_sample_order(text, jsonb, text) to authenticated;
*/

-- commit;
