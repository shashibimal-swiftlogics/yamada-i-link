# Supabase drafts (NOT applied)

These files are **design / review artifacts** for Gate A planning. They are **outside** `supabase/migrations/` so local CLI apply and remote pipelines that only scan `migrations/` do not pick them up by accident.

| File | Intent |
| --- | --- |
| `20261208_order_rpc_draft.sql` | Atomic `submit_sample_order` RPC + price snapshots; SELECT-only client posture retained |

**Do not** apply to the remote project `ankykvukgihcehzmgowe` (or any shared DB) without human Gate A/B and explicit authorisation (PDC-YIL human-only / FORTRESS).

After Gate A: move a reviewed revision into `migrations/` under a new timestamp, run on disposable local Supabase first, then obtain human approval before any remote apply.
