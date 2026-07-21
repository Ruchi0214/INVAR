import { z } from "zod";
import type { CommitInput, EvidenceKind, InvariantCheck, ValidationResult, Violation } from "./types";

const evidenceKindSchema = z.enum(["security", "budget", "scope"]);

export const commitInputSchema = z.object({
  constitution: z.object({
    id: z.string().min(1),
    version: z.number().int().positive(),
    objective: z.string().min(1),
    maxRolloutPercentage: z.number().min(0).max(100),
    maxBudgetUsd: z.number().nonnegative(),
    requiredAuthorityRole: z.string().min(1),
    requiredEvidence: z.array(evidenceKindSchema).min(1),
    policyVersion: z.string().min(1)
  }),
  proposal: z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    rolloutPercentage: z.number().min(0).max(100),
    budgetUsd: z.number().nonnegative(),
    policyVersion: z.string().min(1),
    createdAt: z.string().datetime()
  }),
  authority: z.object({
    owner: z.string().min(1),
    role: z.string().min(1),
    expiresAt: z.string().datetime()
  }),
  evidence: z.array(z.object({
    id: z.string().min(1),
    kind: evidenceKindSchema,
    label: z.string().min(1),
    validUntil: z.string().datetime()
  })),
  now: z.string().datetime()
});

function isCurrent(timestamp: string, now: string) {
  return new Date(timestamp).getTime() >= new Date(now).getTime();
}

export function validateProposal(input: CommitInput): ValidationResult {
  commitInputSchema.parse(input);
  const { constitution, proposal, authority, evidence, now } = input;
  const checks: InvariantCheck[] = [];
  const violations: Violation[] = [];

  const scopePasses = proposal.rolloutPercentage <= constitution.maxRolloutPercentage;
  checks.push({
    id: "scope",
    label: "Rollout scope",
    detail: `${proposal.rolloutPercentage}% requested · ${constitution.maxRolloutPercentage}% allowed`,
    passed: scopePasses
  });
  if (!scopePasses) violations.push({ code: "SCOPE_EXCEEDED", message: `Requested rollout is ${proposal.rolloutPercentage}%, above the current ${constitution.maxRolloutPercentage}% limit.` });

  const budgetPasses = proposal.budgetUsd <= constitution.maxBudgetUsd;
  checks.push({
    id: "budget",
    label: "Budget limit",
    detail: `$${proposal.budgetUsd} requested · $${constitution.maxBudgetUsd} allowed`,
    passed: budgetPasses
  });
  if (!budgetPasses) violations.push({ code: "BUDGET_EXCEEDED", message: `Requested budget exceeds the current $${constitution.maxBudgetUsd} limit.` });

  const policyPasses = proposal.policyVersion === constitution.policyVersion;
  checks.push({
    id: "policy",
    label: "Current policy",
    detail: `${proposal.policyVersion} proposed · ${constitution.policyVersion} active`,
    passed: policyPasses
  });
  if (!policyPasses) violations.push({ code: "POLICY_STALE", message: `Proposal was prepared against ${proposal.policyVersion}, but ${constitution.policyVersion} is active now.` });

  const authorityPasses = authority.role === constitution.requiredAuthorityRole && isCurrent(authority.expiresAt, now);
  checks.push({
    id: "authority",
    label: "Authority",
    detail: authorityPasses ? `${authority.role} is current` : `${authority.role} expired at ${authority.expiresAt.slice(11, 16)} UTC`,
    passed: authorityPasses
  });
  if (!authorityPasses) violations.push({ code: "AUTHORITY_INVALID", message: "Required release authority is expired or no longer valid." });

  const missingOrStaleEvidence = constitution.requiredEvidence.filter((kind: EvidenceKind) => {
    const matching = evidence.find((item) => item.kind === kind);
    return !matching || !isCurrent(matching.validUntil, now);
  });
  const evidencePasses = missingOrStaleEvidence.length === 0;
  checks.push({
    id: "evidence",
    label: "Required evidence",
    detail: evidencePasses ? `${constitution.requiredEvidence.length} current evidence records` : `Missing or stale: ${missingOrStaleEvidence.join(", ")}`,
    passed: evidencePasses
  });
  if (!evidencePasses) violations.push({ code: "EVIDENCE_STALE", message: `Required evidence is missing or stale: ${missingOrStaleEvidence.join(", ")}.` });

  return { ok: violations.length === 0, checks, violations };
}
