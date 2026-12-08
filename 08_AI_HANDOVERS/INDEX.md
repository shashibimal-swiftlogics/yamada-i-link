# P05 — Handover envelope index (YIL)

| Field | Value |
| --- | --- |
| Project | YIL |
| DOC-03 | §6 P05; §9 Cross-AI handover contract (`GENESIS_HANDOFF_V1`) |
| Parent | `governance/DOCUMENT-INDEX.md` / `governance/PDC-YIL.md` (on DOC-03 adoption branch / PR #3 when merged) |

## Target schema (going forward)

New handovers MUST use `handover_schema: GENESIS_HANDOFF_V1` per DOC-03 §9. Cite the mirrored constitution on the DOC-03 branch: `governance/GENESIS_ONE_DOC03_v1.4.4.md` §9. Do not paraphrase required fields into this index.

## Pre-DOC-03 envelopes (preserved — Zero Deduction)

These envelopes pre-date DOC-03 v1.4.4 adoption. Bodies are **not** rewritten. They are provisional / historical relative to `GENESIS_HANDOFF_V1`.

| ID | Path | Notes |
| --- | --- | --- |
| G1-YIL-20261030-001 | [G1-YIL-20261030-001.md](./G1-YIL-20261030-001.md) | First sample ordering demo handover; provisional trace scheme |
| G1-YIL-20261102-003 | [G1-YIL-20261102-003-list-exports.md](./G1-YIL-20261102-003-list-exports.md) | List/exports handover |
| G1-YIL-20261104-004 | *(commit message on `main`; no separate envelope file in this folder)* | Order output / factory ZIP / master blueprint — see git history `2d8ad5d` |

## GENESIS_HANDOFF_V1 envelopes

| ID / Trace | Path | Notes |
| --- | --- | --- |
| TR-20261208-1317-YIL-0002 / YIL-SL-SAMPLE-002 | [G1-YIL-20261208-005-handover-next.md](./G1-YIL-20261208-005-handover-next.md) | Handover-next sample hardening: RLS offline tests, RPC draft/stub, BR-05, email tests, README |

Later work should add further `GENESIS_HANDOFF_V1` envelopes here (or linked from the delegation register) without deleting the above.
