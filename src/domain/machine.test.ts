import { describe, expect, it } from "vitest";
import { getValidScenario } from "./fixtures";
import { createRun, transitionRun } from "./machine";

describe("Commit state machine", () => {
  it("only permits a verified effect to commit", () => {
    const proposed = createRun("run-001", getValidScenario(), "2026-07-21T10:00:00.000Z");
    const prepared = transitionRun(proposed, "PREPARED", "Inputs normalized.", "2026-07-21T10:00:01.000Z");
    const verified = transitionRun(prepared, "VERIFIED", "All invariants passed.", "2026-07-21T10:00:02.000Z");
    const committed = transitionRun(verified, "COMMITTED", "Effect recorded.", "2026-07-21T10:00:03.000Z");

    expect(committed.status).toBe("COMMITTED");
    expect(committed.events).toHaveLength(4);
  });

  it("prevents a direct proposed-to-committed jump", () => {
    const proposed = createRun("run-002", getValidScenario());

    expect(() => transitionRun(proposed, "COMMITTED", "Skip validation.")).toThrow("Cannot transition");
  });
});
