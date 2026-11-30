// Pure decision logic: no I/O, no tokens.
import { z } from "zod";

export const MARK = "<!-- factory -->";
export const STATES = ["needs-info", "ready-for-agent", "ready-for-human", "wontfix"] as const;
const Category = z.enum(["bug", "enhancement"]);

// What a triage run must end with. Sandcastle validates it and asks the agent to fix bad output.
export const TriageResult = z.object({
  category: Category,
  state: z.enum(STATES),
  comment: z.string(),
  // New issues filed as ready-for-agent; blockedBy holds indexes of earlier entries in this list.
  issues: z.array(z.object({
    title: z.string().min(1), body: z.string().min(1), category: Category,
    blockedBy: z.array(z.number().int().nonnegative()).default([]),
  })).default([]),
}).refine((r) => r.issues.every((x, k) => x.blockedBy.every((b) => b < k)),
  "blockedBy may only point at earlier issues in the list")
  .refine((r) => !r.issues.length || r.state !== "ready-for-agent",
    "a split issue must not be ready-for-agent itself, or it would be built twice");

export type Issue = {
  number: number; title: string; body: string; createdAt: string;
  author: { login: string }; labels: { name: string }[];
  comments: { author: { login: string }; body: string }[];
};
export const has = (x: { labels: { name: string }[] }, l: string) => x.labels.some((y) => y.name === l);

export function needsTriage(i: Issue, owner: string, since: string): boolean {
  if (i.author.login !== owner || has(i, "hold") || has(i, "agent-failed")) return false;
  if (has(i, "needs-triage")) return true;
  // You replied to a needs-info question
  if (has(i, "needs-info")) {
    const last = i.comments.at(-1);
    return !!last && last.author.login === owner && !last.body.includes(MARK);
  }
  return i.createdAt >= since && !STATES.some((s) => has(i, s));
}

export const canBuild = (i: Issue, owner: string) =>
  i.author.login === owner && has(i, "ready-for-agent") && !has(i, "hold") && !has(i, "agent-failed");

export function blockersInBody(body: string): number[] {
  const section = /(?:^|\n)(?:#+\s*|\*\*)blocked by:?(?:\*\*)?:?([\s\S]*?)(?=\n#+\s|$)/i.exec(body)?.[1] ?? "";
  return [...section.matchAll(/#(\d+)/g)].map((m) => Number(m[1]));
}

export type Check = { status?: string; conclusion?: string; state?: string };
export function checkState(checks: Check[]): "pass" | "wait" | "fail" | "missing" {
  if (checks.length === 0) return "missing";
  let wait = false;
  for (const c of checks) {
    const r = c.conclusion || c.state || "";
    if (["SUCCESS", "NEUTRAL", "SKIPPED"].includes(r)) continue;
    if (r === "" || r === "PENDING" || r === "EXPECTED") wait = true;
    else return "fail";
  }
  return wait ? "wait" : "pass";
}

// Body for an issue split out by triage, in the "Blocked by" form that blockersInBody reads.
export function splitIssueBody(parent: number, body: string, blockers: number[]): string {
  const deps = blockers.length ? `\n\n## Blocked by\n${blockers.map((b) => `- #${b}`).join("\n")}` : "";
  return `${body}\n\nSplit from #${parent}.${deps}`;
}
