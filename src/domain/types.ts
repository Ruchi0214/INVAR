export type CommitStatus = "PROPOSED" | "PREPARED" | "BLOCKED" | "RECOVERING" | "VERIFIED" | "COMMITTED" | "ABORTED";

export type EvidenceKind = "security" | "budget" | "scope";

export interface OrganizationConstitution {
  id: string;
  version: number;
  objective: string;
  maxRolloutPercentage: number;
  maxBudgetUsd: number;
  requiredAuthorityRole: string;
  requiredEvidence: readonly EvidenceKind[];
  policyVersion: string;
}

export interface ActionProposal {
  id: string;
  title: string;
  rolloutPercentage: number;
  budgetUsd: number;
  policyVersion: string;
  createdAt: string;
}

export interface AuthorityToken {
  owner: string;
  role: string;
  expiresAt: string;
}

export interface EvidenceRecord {
  id: string;
  kind: EvidenceKind;
  label: string;
  validUntil: string;
}

export interface CommitInput {
  constitution: OrganizationConstitution;
  proposal: ActionProposal;
  authority: AuthorityToken;
  evidence: EvidenceRecord[];
  now: string;
}

export interface InvariantCheck {
  id: string;
  label: string;
  detail: string;
  passed: boolean;
}

export interface Violation {
  code: "SCOPE_EXCEEDED" | "BUDGET_EXCEEDED" | "POLICY_STALE" | "AUTHORITY_INVALID" | "EVIDENCE_STALE";
  message: string;
}

export interface ValidationResult {
  ok: boolean;
  checks: InvariantCheck[];
  violations: Violation[];
}

export interface CommitRun {
  id: string;
  status: CommitStatus;
  input: CommitInput;
  events: Array<{ at: string; type: string; message: string }>;
}

export interface CommitReceipt {
  id: string;
  commitId: string;
  action: string;
  constitutionVersion: number;
  policyVersion: string;
  committedAt: string;
  validatorCount: number;
  immutableHash: string;
}
