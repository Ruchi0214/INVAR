# 2:40 demo recording script

## 0:00 - 0:15 | The hook

"Git has commits for code. Databases have transactions. But autonomous AI work has no shared commit button. Invar is the Commit Gate for Autonomous Work."

Show the hero. Pause on: **Model output is never authority.**

## 0:15 - 0:38 | Set the stakes

"An autonomous operations worker prepared a 100% customer rollout. It was once reasonable. But the organization has changed: the active constitution now caps rollout at 10%, requires current release authority, and requires fresh security evidence."

Point to the Organization Constitution and the proposed 100% effect.

## 0:38 - 1:05 | The block

Click **Replay stale commit**.

"Invar does not ask a model whether this feels safe. Its deterministic Commit Engine checks current scope, budget, policy, authority, and evidence at the boundary. It blocks this action: the scope is too large, the proposal used an old policy, the authority expired 30 seconds ago, and the evidence is stale."

Show the four red failures and **COMMIT BLOCKED**.

## 1:05 - 1:35 | GPT-5.6, in the correct role

Click **Draft safe recovery**.

"GPT-5.6 is the recovery plane. It sees the constitution and the validator failures, then proposes a constrained branch: reduce rollout to 10%, refresh authority, and attach current evidence. But notice what it cannot do: it cannot approve itself. Model output is never authority."

If an API key is configured, pause briefly on the returned GPT-5.6 recovery text. If not, say: "The same demo includes a clearly labeled deterministic fallback so the core guardrail never depends on a credential."

## 1:35 - 2:05 | Verification and receipt

Click **Validate recovery**, then **Commit verified action**.

"Now the exact same five validators pass against the current policy. Only then does Invar allow the organizational effect and write a durable receipt: which policy, which constitution, and which checks made this commit valid."

Show all green checks and the receipt.

## 2:05 - 2:30 | Technical proof

"Under the UI is a typed Organization Constitution, Zod contract validation, pure deterministic validators, and an explicit state machine. A proposal cannot move directly to committed. We wrote tests for both claims: stale conditions block, and no state can bypass verification."

Briefly show the README or source files: `src/domain/validator.ts` and `src/domain/machine.ts`.

## 2:30 - 2:40 | Close

"AI can reason and act. Invar decides whether it can commit. It is the trust boundary between AI reasoning and real-world action."
