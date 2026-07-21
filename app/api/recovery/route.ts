import { NextResponse } from "next/server";
import { z } from "zod";

const recoveryRequestSchema = z.object({
  constitution: z.object({
    objective: z.string(),
    maxRolloutPercentage: z.number(),
    maxBudgetUsd: z.number(),
    policyVersion: z.string()
  }),
  proposal: z.object({
    title: z.string(),
    rolloutPercentage: z.number(),
    budgetUsd: z.number(),
    policyVersion: z.string()
  }),
  violations: z.array(z.object({ code: z.string(), message: z.string() }))
});

export async function POST(request: Request) {
  const body = recoveryRequestSchema.parse(await request.json());

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      source: "deterministic-demo",
      recovery: "Demo fallback: constrain rollout to 10%, refresh release authority, and attach current security evidence. Configure OPENAI_API_KEY to ask GPT-5.6 for an additional recovery candidate."
    });
  }

  const prompt = [
    "You are the recovery reasoning plane for Invar, an organizational commit system.",
    "Suggest a concise recovery candidate for the proposed effect below.",
    "Never claim that the action is approved, authorized, safe, or committed.",
    "The deterministic Commit Engine alone validates authority, policy, scope, budget, and evidence.",
    "Return exactly three short bullet points, with no preamble.",
    "",
    `Organization Constitution: ${JSON.stringify(body.constitution)}`,
    `Proposed effect: ${JSON.stringify(body.proposal)}`,
    `Validator failures: ${JSON.stringify(body.violations)}`
  ].join("\n");

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-5.6",
      reasoning: { effort: "medium" },
      input: prompt,
      text: { verbosity: "low" }
    })
  });

  if (!response.ok) {
    return NextResponse.json({ error: "The recovery reasoning request failed." }, { status: 502 });
  }

  const result = (await response.json()) as { output_text?: string };
  return NextResponse.json({
    source: "gpt-5.6",
    recovery: result.output_text?.trim() || "GPT-5.6 returned no recovery text. Re-run the request or use the deterministic candidate."
  });
}
