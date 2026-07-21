# Invar

<p align="center">
  <img src="./public/invar-cover.svg" alt="Invar — The Commit Gate for Autonomous Work" width="100%" />
</p>

<p align="center">
  <strong>AI can reason and act. Invar decides whether it can commit.</strong>
</p>

<p align="center">
  <a href="#the-problem">Problem</a> ·
  <a href="#the-primitive">Primitive</a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#demo">Demo</a> ·
  <a href="#safety-model">Safety model</a>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-111827?logo=nextdotjs&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" />
  <img alt="GPT-5.6" src="https://img.shields.io/badge/GPT--5.6-recovery%20plane-10a37f" />
  <img alt="Codex" src="https://img.shields.io/badge/Built%20with-Codex-111827" />
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-4fe3a0" />
</p>

> **A semantic commit boundary for AI-native organizations.** Invar evaluates the *current* organization state before an AI-proposed effect reaches customers, money, systems, or reputation.

## The problem

AI workers can prepare sensible actions faster than a company can safely authorize them. The failure is not weak reasoning—it is **stale organizational context**.

An AI worker can prepare a 100% customer rollout at 09:30. At 10:00, policy changes to a 10% cap, a release owner’s authority expires, or required evidence becomes stale. A confident model answer is not proof that the effect is still allowed.

| Existing AI stack | Missing layer |
| --- | --- |
| Models reason | Who decides if the organization still permits the effect? |
| Agents plan | What prevents stale plans from executing? |
| Tools act | Where is the auditable, deterministic commit boundary? |

## The primitive

Git has commits for code. Databases have transactions for data. **Invar adds a commit primitive for autonomous work.**

```text
Organization Constitution -> Commit Engine -> Deterministic Validators -> Durable Receipt
```

The model may propose a recovery. It cannot grant authority, waive policy, or create a commit.

## Why this matters for Work & Productivity

AI-native companies face a new productivity ceiling: people become the approval middleware for autonomous workers. Invar turns the organization’s current boundaries into executable policy, so routine work can move without repetitive review while exceptions stop before they create rework, rollbacks, or reputational damage.

It is infrastructure for operations teams, finance teams, customer operations, security leaders, and every organization delegating consequential work to AI.

## Demo

The interactive demo proves one story end to end:

1. An autonomous operations worker proposes a **100% customer rollout** using `policy-v2`.
2. The active Organization Constitution now permits only **10%**, requires current release authority, and requires current evidence.
3. Invar blocks the proposed effect with four explicit violations.
4. GPT-5.6 can propose a constrained recovery branch.
5. Invar revalidates the new proposal deterministically and writes a durable receipt only after every invariant passes.

<details>
<summary><strong>What judges should notice</strong></summary>

- The validator, not model confidence, is the trust boundary.
- A direct `PROPOSED -> COMMITTED` transition is illegal in the state machine.
- The demo works without credentials; the GPT-5.6 path is an optional enhancement, not a hidden dependency.
- Every result is understandable in a few seconds: blocked, why, recovery, verified, receipt.

</details>

## Quickstart

### Requirements

- Node.js 20+
- pnpm 11+

```bash
pnpm install --ignore-scripts
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000), then click **Replay stale commit**.

### Optional: enable the GPT-5.6 recovery plane

The deterministic commit engine works with no credentials. To request a live GPT-5.6 recovery candidate, create `.env.local` in the repository root:

```env
OPENAI_API_KEY=sk-your-key-here
```

Never commit this value. It is used only by the server-side `/api/recovery` route and is never exposed to the browser.

### Verify

```bash
pnpm test
pnpm build
```

| Check | What it proves |
| --- | --- |
| Validator tests | Current policy, authority, evidence, scope, and budget are evaluated deterministically. |
| State-machine tests | A proposal cannot jump directly to committed. |
| Production build | The runnable project compiles and exposes both the UI and recovery route. |

## Architecture

```mermaid
flowchart LR
    A["Autonomous worker\nproposes an effect"] --> B["Organization Constitution\ncurrent objective + invariants"]
    B --> C["Commit Engine\nlegal state transitions"]
    C --> D{"Deterministic\nvalidators"}
    D -->|"scope · budget · policy\nauthority · evidence pass"| E["Commit\nexecute effect"]
    E --> F["Durable receipt\nwhat passed, when, under which policy"]
    D -->|"any invariant fails"| G["Block\nexplain violations"]
    G --> H["GPT-5.6 recovery plane\noptional constrained proposal"]
    H --> C
```

### Data flow

```mermaid
sequenceDiagram
    participant W as AI worker
    participant I as Invar Commit Engine
    participant V as Validators
    participant M as GPT-5.6
    participant R as Receipt store

    W->>I: propose effect + policy context
    I->>V: evaluate current Organization Constitution
    alt any invariant fails
        V-->>I: violations
        I-->>W: BLOCKED with evidence
        W->>M: request constrained recovery candidate
        M-->>W: suggested recovery (not authorized)
        W->>I: submit recovery candidate
        I->>V: revalidate current state
    end
    V-->>I: all invariants pass
    I->>R: write durable commit receipt
    I-->>W: COMMITTED
```

### State machine

```mermaid
stateDiagram-v2
    [*] --> PROPOSED
    PROPOSED --> PREPARED
    PREPARED --> VERIFIED: all invariants pass
    PREPARED --> BLOCKED: one or more invariants fail
    BLOCKED --> RECOVERING
    RECOVERING --> VERIFIED: recovery revalidated
    VERIFIED --> COMMITTED
    PROPOSED --> ABORTED
    PREPARED --> ABORTED
    BLOCKED --> ABORTED
    RECOVERING --> ABORTED
    VERIFIED --> ABORTED
```

## Safety model

| Principle | Invar implementation |
| --- | --- |
| Model output is not authority | GPT-5.6 can propose recovery text only. It does not control a commit transition. |
| Current state wins | Validators run against the active Constitution at commit time, not the original plan. |
| No invisible approval | Scope, budget, policy, authority, and evidence each produce an inspectable result. |
| No credential dependency | The core demo works with no API key and labels the deterministic fallback. |
| No secret leakage | `OPENAI_API_KEY` stays server-side in `.env.local` or deployment environment variables. |

## GPT-5.6 and Codex

### GPT-5.6: recovery reasoning, not enforcement

`app/api/recovery/route.ts` calls the OpenAI Responses API with `model: "gpt-5.6"` and medium reasoning effort. It receives the active Constitution, proposed effect, and validator failures. Its prompt is explicitly constrained to suggest a short recovery candidate and never claim approval, authorization, safety, or commit status.

This is intentional product design: as models become more capable, the authorization layer must become more explicit—not less.

### Codex: implementation and verification partner

Codex was used to turn the product thesis into a working implementation: typed domain contracts, pure validator logic, a legal state machine, a responsive interface, interactive motion, local persistence, test coverage, browser QA, and production-build verification.

The repository keeps enforcement logic inspectable in code rather than burying it inside a prompt.

## Repository map

```text
app/
  page.tsx                 Interactive Invar demo and visual state transitions
  api/recovery/route.ts    Optional server-side GPT-5.6 recovery endpoint
  globals.css              Product UI system
src/domain/
  types.ts                 Organization Constitution and commit contracts
  validator.ts             Pure deterministic invariant checks
  machine.ts               Legal commit state transitions
  fixtures.ts              Reproducible demo scenarios
  *.test.ts                Validator and state-machine tests
public/
  invar-cover.svg          Repository / README visual
```

## Deployment

Deploy as a standard Next.js application on Vercel.

1. Import the repository.
2. Deploy with no environment variables for the deterministic demo.
3. Optionally add `OPENAI_API_KEY` in **Project Settings -> Environment Variables** to enable live GPT-5.6 recovery proposals.
4. Redeploy after adding the key.

## Roadmap

- [ ] Signed, versioned Organization Constitutions
- [ ] Pluggable validator SDK
- [ ] Time-bounded authority delegation
- [ ] Append-only, exportable receipts
- [ ] Connectors for real organizational effects
- [ ] Multi-tenant policy simulation and replay

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request. In particular, changes must preserve the core invariant: **no model output can bypass deterministic commit validation.**

## License

MIT © 2026 Invar contributors. See [LICENSE](./LICENSE).

---

<p align="center">
  <strong>Invar is not another AI wrapper.</strong><br />
  It is the trust boundary between AI reasoning and real-world action.
</p>
