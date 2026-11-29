# Agent permission and delegation record — stub (DOC-03 §22.6)

| Field | Value |
| --- | --- |
| Project | YIL |
| Template source | DOC-03 §22.6 Agent permission and delegation record |
| Status | **STUB / TEMPLATE** — copy for new appointments |
| Parent | [PDC-YIL.md](../PDC-YIL.md), [INSTRUCTION-REGISTRY.md](./INSTRUCTION-REGISTRY.md) |

**Live Cursor record:** [PERMISSION-RECORD-CURSOR.md](./PERMISSION-RECORD-CURSOR.md) (R0-stated 2026-11-29 JST — Delegation CTO + backup DCTO).

```text
Project: YIL
Agent or human: PENDING_NAMED_PRINCIPAL
Role: Assistant CTO (pool) | Development CTO | Deputy CTO | Independent reviewer | other
Appointment record: PENDING_R0 / APPOINTMENT_REQUIRED
Allowed repositories: shashibimal-swiftlogics/yamada-i-link (sample only)
Allowed paths: PENDING_SLICE_ALLOWLIST
Allowed tools: per PDC §5 (draft/PR; no secret apply / no migrate / no production deploy)
Environments: local / feature branch only unless Gate B names another
Data class: FICTIONAL_SAMPLE_ONLY
Secret access class: NONE (human-only for secrets)
Reviewer eligibility: PENDING_APPOINTMENT
Grantor: PENDING_R0
Grant / expiry dates: NOT_ISSUED
Review or revocation evidence: N/A until grant
Slice-ID: N/A until authorised slice
Implementer / reviewer: N/A
Base and current SHA: verify against PDC canonical baseline before work
Next action: Record R0-stated or EMP-SIGN appointment; whole-PDC EMP-SIGN and Gate A/B remain separate
```

Duplicate this stub per newly appointed agent. An agent title alone never grants privileges (DOC-03 §10.5).
