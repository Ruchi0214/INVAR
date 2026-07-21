import type { CommitInput, CommitRun, CommitStatus } from "./types";

const allowedTransitions: Record<CommitStatus, CommitStatus[]> = {
  PROPOSED: ["PREPARED", "ABORTED"],
  PREPARED: ["BLOCKED", "VERIFIED", "ABORTED"],
  BLOCKED: ["RECOVERING", "ABORTED"],
  RECOVERING: ["VERIFIED", "ABORTED"],
  VERIFIED: ["COMMITTED", "ABORTED"],
  COMMITTED: [],
  ABORTED: []
};

export function transitionRun(run: CommitRun, next: CommitStatus, message: string, at = new Date().toISOString()): CommitRun {
  if (!allowedTransitions[run.status].includes(next)) {
    throw new Error(`Cannot transition a ${run.status} run to ${next}.`);
  }

  return {
    ...run,
    status: next,
    events: [...run.events, { at, type: next, message }]
  };
}

export function createRun(id: string, input: CommitInput, at = new Date().toISOString()): CommitRun {
  return {
    id,
    status: "PROPOSED",
    input,
    events: [{ at, type: "PROPOSED", message: "Agent submitted a proposed organizational effect." }]
  };
}
