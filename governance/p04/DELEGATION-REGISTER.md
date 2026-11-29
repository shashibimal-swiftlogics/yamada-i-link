# P04 — Delegation & Coordination Register

| Field | Value |
| --- | --- |
| Project | YIL |
| DOC-03 | §6 P04; §8 Deputy CTO delegation register and task machine |
| Status | **NOT STARTED** / unverified |
| Parent | [PDC-YIL.md](../PDC-YIL.md) |

Task-machine states (cite DOC-03 §8; do not compress):  
`BACKLOG → … → CLOSED` with exceptions `BLOCKED / REWORK_REQUIRED / ON_HOLD / CANCELLED / ROLLED_BACK`.

Registry fields required when live: project_id, slice_id, trace_id, status, priority, owner, reviewer, dependencies, risk mode, branch/worktree, base and current SHA, allowed paths, Gate A/B refs, test URLs, PR URL, CI status, open risks, timestamps, next action.

| slice_id | trace_id | status | owner | reviewer | notes |
| --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | No authorised slices registered yet |

Status is earned from evidence; role labels and chat messages do not certify completion (DOC-03 §8).
