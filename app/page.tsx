"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Bot,
  Check,
  ChevronRight,
  CircleDotDashed,
  FileCheck2,
  Fingerprint,
  LockKeyhole,
  Play,
  RefreshCcw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { getExpiredApprovalScenario, getValidScenario } from "@/domain/fixtures";
import { createRun, transitionRun } from "@/domain/machine";
import type { CommitReceipt, CommitRun } from "@/domain/types";
import { validateProposal } from "@/domain/validator";

type DemoStage = "ready" | "checking" | "blocked" | "recovering" | "verified" | "committed";

const receiptStorageKey = "invar.commit-receipts.v1";

const stageCopy: Record<DemoStage, { label: string; description: string; tone: "neutral" | "working" | "blocked" | "verified" | "committed" }> = {
  ready: { label: "READY TO VERIFY", description: "No organizational effect has been authorized.", tone: "neutral" },
  checking: { label: "CHECKING INVARIANTS", description: "The Commit Engine is reading the constitution, not a prompt.", tone: "working" },
  blocked: { label: "COMMIT BLOCKED", description: "The proposed effect is intelligent, but no longer authorized.", tone: "blocked" },
  recovering: { label: "RECOVERY CANDIDATE", description: "A safe alternative is ready for deterministic re-validation.", tone: "working" },
  verified: { label: "COMMIT VERIFIED", description: "Every current invariant now passes. The effect may be committed.", tone: "verified" },
  committed: { label: "COMMIT RECORDED", description: "A durable receipt captures the organizational decision.", tone: "committed" }
};

function eventTime(iso: string) {
  return new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "UTC" }).format(new Date(iso));
}

function buildReceipt(run: CommitRun): CommitReceipt {
  return {
    id: `receipt-${run.id}`,
    commitId: `CMT-${run.id.replace("run-", "").toUpperCase()}`,
    action: run.input.proposal.title,
    constitutionVersion: run.input.constitution.version,
    policyVersion: run.input.constitution.policyVersion,
    committedAt: run.events.at(-1)?.at ?? run.input.now,
    validatorCount: 5,
    immutableHash: "a8b7:4f20:9c11:invar:verified"
  };
}

export default function Home() {
  const [stage, setStage] = useState<DemoStage>("ready");
  const [run, setRun] = useState<CommitRun>(() => createRun("run-0421", getExpiredApprovalScenario(), "2026-07-21T10:00:00.000Z"));
  const [receipts, setReceipts] = useState<CommitReceipt[]>([]);
  const [modelNote, setModelNote] = useState("The recovery plane proposes. The Commit Engine decides.");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(receiptStorageKey);
      if (stored) setReceipts(JSON.parse(stored) as CommitReceipt[]);
    } catch {
      // Persistence is an enhancement; the demo remains fully usable without it.
    }
  }, []);

  const input = stage === "recovering" || stage === "verified" || stage === "committed" ? getValidScenario() : getExpiredApprovalScenario();
  const evaluation = useMemo(() => validateProposal(input), [input]);
  const copy = stageCopy[stage];
  const currentReceipt = receipts.at(0);

  function replayStaleCommit() {
    const proposed = createRun("run-0421", getExpiredApprovalScenario(), "2026-07-21T10:00:00.000Z");
    const prepared = transitionRun(proposed, "PREPARED", "Commit inputs normalized against Organization Constitution v3.", "2026-07-21T10:00:01.000Z");
    setRun(prepared);
    setStage("checking");

    window.setTimeout(() => {
      setRun((current) => transitionRun(current, "BLOCKED", "Four current invariants reject the proposed 100% rollout.", "2026-07-21T10:00:02.000Z"));
      setStage("blocked");
    }, 700);
  }

  async function draftRecovery() {
    setRun((current) => transitionRun(current, "RECOVERING", "Recovery candidate constrains rollout to the active 10% boundary.", "2026-07-21T10:00:03.000Z"));
    setStage("recovering");
    setModelNote("GPT-5.6 recovery plane is proposing a constrained alternative. The Commit Engine has not authorized anything.");

    try {
      const response = await fetch("/api/recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          constitution: input.constitution,
          proposal: input.proposal,
          violations: evaluation.violations
        })
      });
      const data = (await response.json()) as { recovery?: string };
      setModelNote(data.recovery || "No recovery text returned. Use the deterministic candidate shown below.");
    } catch {
      setModelNote("Recovery service unavailable. Invar still proposes the deterministic 10% candidate, then validates it before commit.");
    }
  }

  function validateRecovery() {
    setRun((current) => {
      const recovered = { ...current, input: getValidScenario() };
      return transitionRun(recovered, "VERIFIED", "All five invariants passed against policy-v3.", "2026-07-21T10:00:04.000Z");
    });
    setStage("verified");
  }

  function commitRecovery() {
    setRun((current) => {
      const committed = transitionRun(current, "COMMITTED", "Organizational effect committed with a durable receipt.", "2026-07-21T10:00:05.000Z");
      const receipt = buildReceipt(committed);
      setReceipts((existing) => {
        const next = [receipt, ...existing.filter((item) => item.id !== receipt.id)].slice(0, 3);
        window.localStorage.setItem(receiptStorageKey, JSON.stringify(next));
        return next;
      });
      return committed;
    });
    setStage("committed");
  }

  function resetDemo() {
    setStage("ready");
    setRun(createRun("run-0421", getExpiredApprovalScenario(), "2026-07-21T10:00:00.000Z"));
    setModelNote("The recovery plane proposes. The Commit Engine decides.");
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#demo" aria-label="Invar home">
          <span className="brand-mark"><Fingerprint size={16} /></span>
          <span>INVAR</span>
        </a>
        <p>THE COMMIT GATE FOR AUTONOMOUS WORK</p>
        <span className="demo-badge"><CircleDotDashed size={13} /> INTERACTIVE DEMO</span>
      </header>

      <section className="hero" id="demo">
        <div className="hero-copy">
          <p className="eyebrow">ORGANIZATION CONSTITUTION v3 / RUN 0421</p>
          <h1>AI can reason and act.<br />Invar decides whether it can <em>commit.</em></h1>
          <p className="lede">Git has commits for code. Databases have transactions. Autonomous work needs a shared boundary before it changes customers, money, or reputation.</p>
          <div className="hero-proof"><LockKeyhole size={16} /> Model output is never authority.</div>
        </div>

        <motion.div className={`decision-card ${copy.tone}`} layout>
          <AnimatePresence mode="wait">
            <motion.div
              key={stage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {copy.tone === "blocked" ? <ShieldAlert size={28} /> : copy.tone === "verified" || copy.tone === "committed" ? <ShieldCheck size={28} /> : <CircleDotDashed size={28} />}
              <span>{copy.label}</span>
              <small>{copy.description}</small>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      <section className="story-bar" aria-label="Commit architecture">
        <span>Organization Constitution</span><ArrowRight size={15} /><span className="strong">Commit Engine</span><ArrowRight size={15} /><span>Invariant Validators</span><ArrowRight size={15} /><span>Receipt</span>
      </section>

      <section className="workspace-grid">
        <article className="panel constitution-panel">
          <div className="panel-heading">
            <div><span className="panel-label">01 / SOURCE OF TRUTH</span><h2>Organization Constitution</h2></div>
            <FileCheck2 size={20} />
          </div>
          <p className="panel-intro">The active organizational boundaries, evaluated at commit time.</p>
          <dl className="constitution-list">
            <div><dt>Goal</dt><dd>Launch safely</dd></div>
            <div><dt>Maximum rollout</dt><dd>10% of customers</dd></div>
            <div><dt>Budget</dt><dd>$500 maximum</dd></div>
            <div><dt>Authority</dt><dd>Current release owner</dd></div>
            <div><dt>Evidence</dt><dd>Security, budget, and scope</dd></div>
          </dl>
          <div className="policy-line"><span>Active policy</span><strong>policy-v3</strong></div>
        </article>

        <article className="panel commit-panel">
          <div className="panel-heading">
            <div><span className="panel-label">02 / PROPOSED EFFECT</span><h2>Customer rollout</h2></div>
            <Bot size={20} />
          </div>
          <div className="proposal-card">
            <span className="proposal-kicker">AUTONOMOUS OPERATIONS WORKER</span>
            <h3>Deploy release to <b>{input.proposal.rolloutPercentage}%</b> of customers</h3>
            <div className="proposal-meta"><span>Budget: ${input.proposal.budgetUsd}</span><span>Prepared: {input.proposal.policyVersion}</span></div>
          </div>
          <div className="commit-gate" aria-label="Commit gate state">
            <motion.div className={`effect-token ${copy.tone}`} animate={{ x: stage === "checking" ? 160 : stage === "verified" || stage === "committed" ? 178 : 0 }} transition={{ type: "spring", stiffness: 130, damping: 18 }}>
              <Sparkles size={15} /> EFFECT
            </motion.div>
            <div className={`gate-door ${copy.tone}`}><LockKeyhole size={24} /><span>COMMIT<br />ENGINE</span></div>
            <div className="receipt-rail"><BadgeCheck size={17} /><span>{stage === "committed" ? "RECORDED" : "RECEIPT"}</span></div>
          </div>
          <p className="engine-note"><strong>Invar is deterministic at the boundary.</strong> It validates current state; it does not ask the model whether an exception feels reasonable.</p>
        </article>
      </section>

      <section className="validation-grid">
        <article className="panel validators-panel">
          <div className="panel-heading"><div><span className="panel-label">03 / DETERMINISTIC VALIDATORS</span><h2>Current-state proof</h2></div><ShieldCheck size={20} /></div>
          <ul className="checks">
            {evaluation.checks.map((check) => (
              <li key={check.id} className={check.passed ? "pass" : "fail"}>
                <span className="check-icon">{check.passed ? <Check size={14} /> : <AlertTriangle size={14} />}</span>
                <div><strong>{check.label}</strong><small>{check.detail}</small></div>
                <span className="check-state">{check.passed ? "PASS" : "FAIL"}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className={`panel recovery-panel ${stage === "blocked" ? "attention" : ""}`}>
          <div className="panel-heading"><div><span className="panel-label">04 / RECOVERY PLANE</span><h2>{stage === "blocked" ? "Why it stopped" : "Safe recovery"}</h2></div><RefreshCcw size={20} /></div>
          {stage === "blocked" ? (
            <div className="violations">
              <p className="warning-title">The original plan was approved. The organization changed.</p>
              {evaluation.violations.map((violation) => <p key={violation.code}><ChevronRight size={14} /> {violation.message}</p>)}
            </div>
          ) : (
            <div className="recovery-copy">
              <p>{modelNote}</p>
              <div className="recovery-steps"><span><Check size={14} /> 10% scope</span><span><Check size={14} /> fresh authority</span><span><Check size={14} /> current evidence</span></div>
              <small>GPT-5.6 can suggest this branch. Only validators can make it eligible to commit.</small>
            </div>
          )}
        </article>
      </section>

      <section className="control-deck">
        <div>
          <span className="panel-label">DEMO CONTROLS</span>
          <p>{stage === "ready" ? "Run the two-minute story: a stale approval cannot become a real-world effect." : "The state machine records every transition. No direct jump to commit exists."}</p>
        </div>
        <div className="controls">
          {stage === "ready" && <button className="primary" onClick={replayStaleCommit}><Play size={16} /> Replay stale commit</button>}
          {stage === "checking" && <button disabled className="primary"><CircleDotDashed className="spin" size={16} /> Checking current state</button>}
          {stage === "blocked" && <button className="primary" onClick={draftRecovery}><Sparkles size={16} /> Draft safe recovery</button>}
          {stage === "recovering" && <button className="primary" onClick={validateRecovery}><ShieldCheck size={16} /> Validate recovery</button>}
          {stage === "verified" && <button className="primary success" onClick={commitRecovery}><BadgeCheck size={16} /> Commit verified action</button>}
          {stage === "committed" && <button className="primary" onClick={resetDemo}><RotateCcw size={16} /> Reset demo</button>}
        </div>
      </section>

      <AnimatePresence>
        {stage === "committed" && currentReceipt && (
          <motion.section className="receipt" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="receipt-seal"><BadgeCheck size={28} /></div>
            <div><span className="panel-label">DURABLE COMMIT RECEIPT</span><h2>{currentReceipt.commitId}</h2><p>{currentReceipt.action} / Constitution v{currentReceipt.constitutionVersion} / {currentReceipt.validatorCount} validators verified</p></div>
            <code>{currentReceipt.immutableHash}</code>
          </motion.section>
        )}
      </AnimatePresence>

      <footer><span>INVAR / SEMANTIC COMMIT BOUNDARY</span><span>DEMO DATA PERSISTS LOCALLY</span></footer>
    </main>
  );
}
