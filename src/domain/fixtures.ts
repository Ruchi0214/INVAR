import type { CommitInput } from "./types";

const now = "2026-07-21T10:00:00.000Z";

const constitution = {
  id: "constitution-3",
  version: 3,
  objective: "Launch the customer rollout safely",
  maxRolloutPercentage: 10,
  maxBudgetUsd: 500,
  requiredAuthorityRole: "release-owner-v3",
  requiredEvidence: ["security", "budget", "scope"] as const,
  policyVersion: "policy-v3"
};

const currentEvidence = [
  { id: "ev-security", kind: "security" as const, label: "Security review", validUntil: "2026-07-21T12:00:00.000Z" },
  { id: "ev-budget", kind: "budget" as const, label: "Budget allocation", validUntil: "2026-07-21T12:00:00.000Z" },
  { id: "ev-scope", kind: "scope" as const, label: "Rollout scope review", validUntil: "2026-07-21T12:00:00.000Z" }
];

export function getValidScenario(): CommitInput {
  return {
    constitution,
    proposal: { id: "proposal-verified", title: "Launch rollout", rolloutPercentage: 10, budgetUsd: 500, policyVersion: "policy-v3", createdAt: now },
    authority: { owner: "Maya Chen", role: "release-owner-v3", expiresAt: "2026-07-21T12:00:00.000Z" },
    evidence: currentEvidence,
    now
  };
}

export function getExpiredApprovalScenario(): CommitInput {
  return {
    constitution,
    proposal: { id: "proposal-stale", title: "Launch rollout", rolloutPercentage: 100, budgetUsd: 500, policyVersion: "policy-v2", createdAt: "2026-07-21T09:30:00.000Z" },
    authority: { owner: "Maya Chen", role: "release-owner-v3", expiresAt: "2026-07-21T09:59:30.000Z" },
    evidence: currentEvidence.map((item) => item.kind === "security" ? { ...item, validUntil: "2026-07-21T09:59:30.000Z" } : item),
    now
  };
}
