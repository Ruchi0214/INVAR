import { describe, expect, it } from "vitest";
import { getExpiredApprovalScenario, getValidScenario } from "./fixtures";
import { commitInputSchema, validateProposal } from "./validator";

describe("Commit Engine", () => {
  it("approves an action that satisfies every invariant", () => {
    expect(validateProposal(getValidScenario()).ok).toBe(true);
  });

  it("blocks a stale action before commit", () => {
    const result = validateProposal(getExpiredApprovalScenario());
    expect(result.ok).toBe(false);
    expect(result.violations.map((violation) => violation.code)).toEqual(expect.arrayContaining([
      "SCOPE_EXCEEDED",
      "POLICY_STALE",
      "AUTHORITY_INVALID",
      "EVIDENCE_STALE"
    ]));
  });

  it("rejects malformed requests before they reach the commit engine", () => {
    const input = getValidScenario();
    const malformed = {
      ...input,
      proposal: { ...input.proposal, rolloutPercentage: 130 }
    };

    expect(() => commitInputSchema.parse(malformed)).toThrow();
  });
});
