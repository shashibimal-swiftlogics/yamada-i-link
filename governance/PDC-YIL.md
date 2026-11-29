# Project Development Charter — Yamada i-link (YIL)

```yaml
project_code: YIL
parent: GENESIS-ONE-DOC-03
parent_revision: "1.4.4"
parent_path: governance/GENESIS_ONE_DOC03_v1.4.4.md
parent_sha256: "07931b6a205326e540597c535ff190012eb824d3195899ed3f20d00151117325"
parent_trace_id: "TR-20261129-0249-GENDOC03-144"
master_blueprint: docs/MASTER-BLUEPRINT.md   # v0.2 DRAFT — not approved
repo: https://github.com/shashibimal-swiftlogics/yamada-i-link
canonical_baseline_commit: "a771e4a37e63093a37ab5d2a0844783067cc8334"
source_of_truth: browser_localStorage_demo   # Supabase yil_sample authored, NOT applied
data_classification: FICTIONAL_SAMPLE_ONLY
yamada_employer_scope: PENDING               # DOC-03 §5 — R0 decision required
production_access: HUMAN_EXPLICIT_APPROVAL_REQUIRED
status: DRAFT_PENDING_R0_EMP_SIGN
adoption_slice: YIL-SL-GOV-001
adoption_trace_id: TR-20261129-1948-YIL-0001
```

> **Authority.** This PDC deploys [DOC-03 v1.4.4](./GENESIS_ONE_DOC03_v1.4.4.md) for the **sample-ordering repository only**. Binding rules are cited by section; they are not restated here (DOC-03 Zero Compression). DOC-03 itself remains **PENDING_R0_EMP_SIGN** — see [RELEASE-MANIFEST-DOC03.md](./RELEASE-MANIFEST-DOC03.md). This charter does **not** authorise Gate A, Gate B, merge to `main`, production deploy, remote Supabase changes, or employer production access.

---

## 1. Project identity and isolation

| Item | Recorded value |
| --- | --- |
| Project code | `YIL` |
| Repository | `shashibimal-swiftlogics/yamada-i-link` |
| Scope | Japanese Next.js **fictional sample** ordering demo (PIN 1234; browser-local orders) |
| Canonical baseline | `a771e4a37e63093a37ab5d2a0844783067cc8334` (`main` HEAD at adoption; verify before work) |
| Parent constitution | DOC-03 §5 — [Project Development Charter (PDC) and isolation](./GENESIS_ONE_DOC03_v1.4.4.md) |
| Yamada employer scope | **PENDING** per DOC-03 §5. This adoption is for the sample repo only. Include Yamada employer work only after R0 confirms scope, written employer authorisation, and applicable project restrictions are recorded. |
| Data classification | Fictional stores/products/orders only. Do not enter personal or production data. |
| Remote Supabase | Target ref noted in README (`ankykvukgihcehzmgowe`); migration authored under `supabase/migrations/`, **not applied**. No remote inspection or change in this adoption. |
| Deploy posture | `vercel.json` intends to disable automatic Git deploys for most branches (**PARTIAL / UNVERIFIED** — see §8); do not change protection or deploy without human approval. |

---

## 2. Role appointments

Per DOC-03 §2 and §5. Platforms are replaceable; seats require recorded appointment. An R0-stated seat appointment is **not** EMP-SIGN on this whole PDC, Gate A, or Gate B.

| Seat | Appointment | Status |
| --- | --- | --- |
| Business / project owner (R0) | PENDING_R0_RECORD | REQUIRED |
| Chief CTO | PENDING_APPOINTMENT | REQUIRED |
| Planning council | PENDING_APPOINTMENT | REQUIRED |
| Development CTO (primary) | Claude Code CTO — PENDING formal register row | **REQUIRED** / pending full PDC EMP-SIGN |
| Deputy CTO / Delegator (primary) | Claude Code — PENDING formal register row | **REQUIRED** / pending full PDC EMP-SIGN |
| **Delegation CTO for Cursor** | **Cursor** — R0-stated 2026-11-29 JST | **R0-STATED** (this Project / Cursor seat) |
| **Backup Deputy CTO (DCTO)** | **Cursor** — R0-stated 2026-11-29 JST | **R0-STATED** (backup only) |
| Assistant CTO pool | Other registered builders when appointed | Pool — not a privilege grant by itself |
| Independent QA / reviewer | PENDING_APPOINTMENT (must differ from implementer) | REQUIRED |
| Named merge delegate (optional) | PENDING_APPOINTMENT | Optional |

### 2.1 Cursor seat chain (R0-stated 2026-11-29 JST)

| Field | Record |
| --- | --- |
| Platform / seat | Cursor (this Project) |
| Roles | Delegation CTO for Cursor; backup Deputy CTO (DCTO) |
| Chain | Works under handoff **after Claude Code CTO**; acts as **assistant to the Deputy CTO / Delegator of Claude Code** |
| Grantor | R0-stated appointment (dated 2026-11-29 JST) |
| Does **not** grant | Whole-PDC EMP-SIGN; Gate A; Gate B; merge/deploy; secrets; migrations; Yamada employer scope |
| Yamada employer scope | Remains **PENDING** (DOC-03 §5) |
| Permission record | [agents/PERMISSION-RECORD-CURSOR.md](./agents/PERMISSION-RECORD-CURSOR.md) |

Agent titles alone never grant privileges (DOC-03 §10.5). See [agents/](./agents/) for instruction registry and permission records (DOC-03 §22.6).

---

## 3. Human-only paths

AI may draft; only an authorised human applies (DOC-03 §1 Human-only areas; §12; §12.1).

| Path / action | Why human-only |
| --- | --- |
| Apply database migrations (`supabase/migrations/` against any live/remote DB) | FORTRESS; irreversible schema risk |
| Secrets and keys (`.env*`, Vercel/env secret managers, Resend keys, service-role) | Secret access class |
| Production deploy / promote | Release Gate B |
| Change `vercel.json` git deployment protection or hosting admin settings | Control-plane |
| Branch protection, CODEOWNERS, CI policy, agent instruction control files (when present) | DOC-03 §12.1 self-protecting controls |
| Remote Supabase project link, Auth, RLS apply, membership provisioning | Infrastructure / tenancy |
| Gate A (`HUMAN_DEV_OK`) and Gate B (`HUMAN_ALL_OK`) EMP-SIGN | DOC-03 §14 |

---

## 4. FORTRESS / STANDARD / FAST paths

Modes per DOC-03 §3. Touching a FORTRESS path in a lower mode blocks until reclassified and reauthorised.

| Mode | YIL paths / triggers (sample scope) |
| --- | --- |
| **FORTRESS** | Auth/PIN→real Auth; `supabase/migrations/`; access policies / RLS; secrets; production deploy; `vercel.json` deploy guards; any real or personal data; Resend live send configuration |
| **STANDARD** | App routes/components for ordering/HQ/factory using existing contracts; export formats; tests tied to accepted sample behaviour |
| **FAST** | Wording, styling, documentation/governance stubs, non-behavioural test fixtures |

---

## 5. Approved tools

| Tool / surface | Status |
| --- | --- |
| GitHub (`shashibimal-swiftlogics/yamada-i-link`) | Approved for sample repo work |
| Cursor (Delegation CTO; backup DCTO — R0-stated 2026-11-29 JST) | Draft/implement on feature branches under Claude Code CTO handoff; no merge/deploy/secret apply |
| Node 20.9+ / pnpm | Local build and test |
| Next.js (repo-pinned version) | Application framework |
| Vercel | Hosting target; auto-deploy mostly disabled; human-controlled |
| Supabase | Migration authored only; remote apply **not** authorised by this PDC |
| Resend | Optional email; disabled until human-configured secrets |
| genesis-slice / genesis-guard / related tooling | **Not implemented** — record as §12.1 gaps |

---

## 6. Retention and incident contact

| Item | Record |
| --- | --- |
| Artifact retention | Keep superseded handovers, blueprints, and governance editions (Zero Deduction). Mark superseded; do not delete. |
| Demo order data | Browser `localStorage` only; not a durable ledger |
| Incident contact | **PLACEHOLDER** — PENDING_R0_RECORD |
| Escalation | R0 via authenticated channel; emergency protocol DOC-03 §14 |

---

## 7. Acceptance thresholds

Defaults from DOC-03 §13; project overrides recorded here when verified.

| Gate | YIL threshold / note |
| --- | --- |
| Q1 Types and build | `pnpm` typecheck/build must pass for required candidates |
| Q2 Security / privacy | No secrets in repo; fictional data only; privacy review before any real data |
| Q3 Tests | Required tests pass; **85% changed-line coverage** remains DOC-03 planning default — **unverified for YIL**; record actual evidence per slice |
| Q4 Contracts | When contracts exist; currently mostly demo boundaries in blueprint |
| Q5 Recovery | Staging/backout evidence for FORTRESS; N/A only with recorded reason |
| Q6 Independent review | Reviewer ≠ implementer |

DoR / DoD: DOC-03 §7 — cite, do not compress.

---

## 8. Enforcement live vs gaps (DOC-03 §12.1)

| Rule (DOC-03 §12.1) | YIL status | Evidence / gap |
| --- | --- | --- |
| No direct changes to `main` | **UNVERIFIED** | Branch protection settings not confirmed in this adoption |
| CODEOWNERS for human-only areas | **GAP** | No `.github/CODEOWNERS` observed |
| genesis-guard path allowlist in CI | **GAP** | Not implemented (out of scope for this adoption) |
| Mode understatement check | **GAP** | No CI job |
| Contract freeze + code-owner review | **GAP** | No CODEOWNERS / guard |
| Secret scanning in CI | **GAP / UNVERIFIED** | Platform scanning not confirmed |
| PR template with slice / Trace-ID / Gate A | **GAP** | No `.github/pull_request_template.md` |
| Required status checks | **UNVERIFIED / GAP** | Not confirmed on hosting plan |
| Agents cannot merge or deploy | **PARTIAL (policy)** | This PDC + intended vercel git disable; credential least-privilege **UNVERIFIED** |
| `vercel.json` deploy disable | **PARTIAL / UNVERIFIED** | File present with `deploymentEnabled` mostly false; PR #3 still received an unexpected Vercel preview Ready (2026-11-29). Do not weaken config without human approval; confirm dashboard vs `vercel.json` before treating as enforced |

Without these controls, rules are text only (DOC-03 §12.1). Do not claim operational readiness.

---

## 9. Document index (P01–P07)

Canonical map: [DOCUMENT-INDEX.md](./DOCUMENT-INDEX.md). Groups defined in DOC-03 §6.

---

## 10. Handovers

Target schema going forward: `GENESIS_HANDOFF_V1` (DOC-03 §9). Pre-DOC-03 envelopes remain under `08_AI_HANDOVERS/` (Zero Deduction). See P05 index.

---

## 11. First-week checklist (DOC-03 §21 / §21.1) — adoption snapshot

| Item | Status |
| --- | --- |
| Write PDC | **DRAFTED** this file — R0 EMP-SIGN still required |
| Document index, instruction registry, agent permission records | **SCAFFOLDED** |
| Builder worktree / branch rules recorded | **PARTIAL** — feature-branch convention stated; per-builder worktrees PENDING |
| Turn on §12.1 controls; record gaps | **GAPS DOCUMENTED**; automation out of scope |
| First three Slice Decks + delegation register | **NOT STARTED** |
| Rehearsal slice through all states | **NOT STARTED** |
| Baseline recorded; unchecked items marked unverified | **THIS FILE** |

Quick-start steps: DOC-03 §21.

---

## 12. Explicit items still needing R0 EMP-SIGN

1. DOC-03 v1.4.4 ratification (master document).
2. This PDC (`PDC-YIL.md`) adoption / effective date.
3. Yamada employer scope decision and any written employer authorisation (DOC-03 §5).
4. Formal Development CTO / primary Deputy CTO register rows (Claude Code) and Chief CTO / council if not yet recorded. Cursor Delegation CTO + backup DCTO is **R0-stated** (2026-11-29 JST) but does **not** close whole-PDC EMP-SIGN.
5. Gate A / Gate B for any subsequent implementation or release candidate (none claimed here).
6. Any change that applies migrations, secrets, production deploy, or vercel protection.
7. Verification / remediation of Vercel auto-deploy vs `vercel.json` (observed preview on PR #3).

---

## 13. Non-claims

- Not APPROVED. Not Gate A. Not Gate B.
- Not employer production access.
- Not DOC-03 ratification.
- Historical commits `G1-YIL-20261030-001`, `G1-YIL-20261102-003`, `G1-YIL-20261104-004` are prior work evidence, not DOC-03-compliant slice closure.
