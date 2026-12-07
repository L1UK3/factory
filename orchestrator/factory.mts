// Polls GitHub (zero tokens) and only starts an agent when there is work.
// Session capture is off: sandcastle mounts every worktree's git metadata into each container, so once a
// parallel run's worktree is removed, `docker cp` from the other containers fails. Usage logs are lost with it.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync, appendFileSync, readFileSync, readdirSync } from "node:fs";
import { promisify } from "node:util";
import * as sc from "@ai-hero/sandcastle";
import { docker } from "@ai-hero/sandcastle/sandboxes/docker";
import { MARK, STATES, Issue, has, needsTriage, canBuild, blockersInBody, checkState, Check, TriageResult, splitIssueBody, commitProblems } from "./rules.mts";

const exec = promisify(execFile);
function need(k: string): string {
  const v = process.env[k];
  if (!v) throw new Error(`Missing ${k} in .env`);
  return v;
}
const REPO_DIR = need("REPO_DIR"), REPO = need("GITHUB_REPO"), OWNER = need("OWNER");
const TOKEN = need("CLAUDE_CODE_OAUTH_TOKEN"), FACTORY_DIR = need("FACTORY_DIR");
need("GH_TOKEN");
const BASE = process.env.BASE_BRANCH || "main";
const num = (k: string, d: number) => Number(process.env[k] || d);
const MAX_PARALLEL = num("MAX_PARALLEL", 2), MAX_ENVS = num("MAX_ENVS", 4), MAX_RUNS = num("MAX_RUNS_PER_DAY", 20);
const TRIAGE_MODEL = process.env.TRIAGE_MODEL || "claude-haiku-5-5", BUILD_MODEL = process.env.BUILD_MODEL || "claude-sonnet-5-5";
const BUILD_EFFORT = (process.env.BUILD_EFFORT || "medium") as "low" | "medium" | "high";
const REQUIRED_SKILLS = ["triage", "implement", "tdd"];

const gh = async (...a: string[]) => (await exec("gh", a, { maxBuffer: 1 << 26 })).stdout.trim();
const ghJson = async <T,>(...a: string[]): Promise<T> => JSON.parse(await gh(...a));

const git = async (...a: string[]) =>
  (await exec("git", ["-C", REPO_DIR, "-c", "core.hooksPath=/dev/null", "-c", "core.fsmonitor=false",
    "-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential", ...a])).stdout.trim();

// Last line of defence for the commit rules: refuse to push commits that break them
async function checkCommits(range: string) {
  const bad = (await git("log", "--format=%h%x00%B%x1e", range)).split("\x1e").map((c) => c.trim()).filter(Boolean)
    .flatMap((c) => {
      const [sha, msg] = c.split("\0");
      const p = commitProblems(msg ?? "");
      return p.length ? [`${sha}: ${p.join(", ")}`] : [];
    });
  if (bad.length) throw new Error(`commits break the commit rules, SSH in and reword them:\n${bad.join("\n")}`);
}

const branchOf = (n: number) => `factory/issue-${n}`;
const envs = new Map<number, Promise<sc.Sandbox>>();
const busy = new Set<number>();

const provider = () => docker({
  imageName: "factory-sandbox", env: { CLAUDE_CODE_OAUTH_TOKEN: TOKEN }, memory: "4g",
  mounts: [
    { hostPath: `${FACTORY_DIR}/library`, sandboxPath: "/opt/library", readonly: true },
    { hostPath: `${FACTORY_DIR}/skills`, sandboxPath: "/home/agent/.claude/skills", readonly: true },
  ],
});

function environment(n: number): Promise<sc.Sandbox> {
  let e = envs.get(n);
  if (!e) {
    const branch = branchOf(n);
    e = git("fetch", "origin", `${branch}:${branch}`).catch(() => "").then(() => sc.createSandbox({
      cwd: REPO_DIR, branch, baseBranch: `origin/${BASE}`, sandbox: provider(),
      hooks: { sandbox: { onSandboxReady: [{ command: process.env.SETUP_CMD || "true", timeoutMs: 600_000 }] } },
    })).then((s) => {
      writeFileSync(`/state/factory-${n}`, s.sandboxId!);
      console.log(`env ready: ssh factory-${n}`);
      return s;
    });
    envs.set(n, e);
    e.catch(() => envs.delete(n));
  }
  return e;
}

async function closeEnv(n: number) {
  const e = envs.get(n);
  if (!e) return;
  await (await e).close();
  envs.delete(n);
  rmSync(`/state/factory-${n}`, { force: true });
}

async function cleanupSavedEnvironments() {
  for (const file of readdirSync("/state").filter((name) => name.startsWith("factory-"))) {
    const path = `/state/${file}`;
    const name = readFileSync(path, "utf8").trim();
    if (!/^sandcastle-[\da-f-]{36}$/.test(name)) throw new Error(`Invalid sandbox name in ${file}`);
    await exec("docker", ["rm", "--force", name]).catch(() => { });
    rmSync(path);
  }
}

function takeRun(): boolean {
  const file = `/state/runs-${new Date().toISOString().slice(0, 10)}`;
  let used = 0;
  try { used = readFileSync(file, "utf8").length; } catch { }
  if (used >= MAX_RUNS) return false;
  appendFileSync(file, ".");
  return true;
}

async function agent(box: sc.Sandbox, name: string, prompt: string) {
  return box.run({ name, prompt, maxIterations: 1, agent: sc.claudeCode(BUILD_MODEL, { effort: BUILD_EFFORT, captureSessions: false }) });
}

const thread = (i: Issue) =>
  [`# #${i.number} ${i.title}`, i.body, ...i.comments.filter((c) => c.author.login === OWNER).map((c) => c.body)].join("\n\n");

const comment = (kind: "issue" | "pr", n: number, body: string) =>
  gh(kind, "comment", String(n), "-R", REPO, "--body", `${MARK}\n${body}`);
const label = (kind: "issue" | "pr", n: number, flag: "--add-label" | "--remove-label", l: string) =>
  gh(kind, "edit", String(n), "-R", REPO, flag, l);
const isOpen = async (n: number) =>
  (await gh("issue", "view", String(n), "-R", REPO, "--json", "state", "-q", ".state")) === "OPEN";

async function triage(i: Issue) {
  const name = `triage-${i.number}`, branch = `factory/${name}`;
  try {
    const r = await sc.run({
      name, cwd: REPO_DIR, sandbox: provider(), agent: sc.claudeCode(TRIAGE_MODEL, { captureSessions: false }),
      branchStrategy: { type: "branch", branch, baseBranch: `origin/${BASE}` },
      output: sc.Output.object({ tag: "result", schema: TriageResult, maxRetries: 1 }),
      prompt: `Read and follow /home/agent/.claude/skills/triage/SKILL.md for the issue below.
This run is unattended: you have no tracker access, do not wait for the maintainer, do not edit files or commit.
If anything needs grilling, use needs-info and list the questions. Only recommend wontfix; never close.
Keep exploration brief. The comment must be an agent brief (ready-for-agent) or triage notes.
If the work is too big for one agent run, split it: list each piece under "issues" as a complete agent brief.
The factory files them as ready-for-agent and builds them in order. "blockedBy" holds the indexes of earlier
pieces that must land first. A split issue becomes a tracking issue, so give it ready-for-human, not ready-for-agent.
Finish with exactly: <result>{"category":"bug|enhancement","state":"${STATES.join("|")}","comment":"markdown",
"issues":[{"title":"...","body":"markdown","category":"bug|enhancement","blockedBy":[]}]}</result>
Use "issues":[] when you don't split.

${thread(i)}`,
    });
    const made: number[] = [];
    for (const x of r.output.issues) {
      const url = await gh("issue", "create", "-R", REPO, "--title", x.title, "--label", `${x.category},ready-for-agent`,
        "--body", splitIssueBody(i.number, x.body, x.blockedBy.map((k) => made[k])));
      made.push(Number(url.split("/").pop()));
    }
    const split = made.length ? `\n\nSplit into ${made.map((n) => `#${n}`).join(", ")}.` : "";
    await comment("issue", i.number, `> *This was generated by AI during triage.*\n\n${r.output.comment}${split}`);
    for (const l of [...STATES, "needs-triage"]) if (has(i, l)) await label("issue", i.number, "--remove-label", l);
    await label("issue", i.number, "--add-label", `${r.output.category},${r.output.state}`);
  } finally {
    await git("branch", "-D", branch).catch(() => { });
  }
}

async function implement(i: Issue) {
  const box = await environment(i.number), branch = branchOf(i.number);
  await agent(box, `implement-${i.number}`,
    `Read and follow /home/agent/.claude/skills/implement/SKILL.md for the issue below. Where it says to call a skill,
read that skill under /home/agent/.claude/skills/. Review against origin/${BASE}. This run is unattended: don't ask questions.
Commit to the current branch in small commits, one logical change each, following the commit rules. Do not push.

${thread(i)}`);
  if ((await git("rev-list", "--count", `origin/${BASE}..${branch}`)) === "0") throw new Error("agent made no commits");
  await checkCommits(`origin/${BASE}..${branch}`);
  await git("push", "origin", `${branch}:${branch}`);
  await gh("pr", "create", "-R", REPO, "--head", branch, "--base", BASE, "--title", i.title,
    "--body", `Closes #${i.number}\n\nAdd label \`rework\` (after commenting), \`ship\` or \`hold\`.\n\nSSH: \`factory-${i.number}\``);
  await label("issue", i.number, "--remove-label", "ready-for-agent");
  await label("issue", i.number, "--add-label", "ready-for-human");
}

type PR = {
  number: number; headRefName: string; labels: { name: string }[];
  mergeable: string; statusCheckRollup: Check[];
};

async function feedback(pr: number): Promise<string> {
  const pull = async (path: string) =>
    (await ghJson<any[][]>("api", "--paginate", "--slurp", `repos/${REPO}/${path}`)).flat();
  const all = [
    ...(await pull(`issues/${pr}/comments`)), ...(await pull(`pulls/${pr}/reviews`)), ...(await pull(`pulls/${pr}/comments`)),
  ];
  return all.filter((c) => c.user.login === OWNER && c.body && !c.body.includes(MARK))
    .map((c) => (c.path ? `${c.path}:${c.line ?? c.original_line}\n${c.body}` : c.body)).join("\n\n---\n\n");
}

async function unship(pr: PR, msg: string) {
  await label("pr", pr.number, "--remove-label", "ship");
  await comment("pr", pr.number, msg);
}

async function syncBranch(box: sc.Sandbox, branch: string): Promise<boolean> {
  await git("fetch", "origin", branch);
  if ((await git("rev-list", "--count", `${branch}..origin/${branch}`)) !== "0") {
    const m = await box.exec(`git merge --no-edit origin/${branch}`);
    if (m.exitCode !== 0) throw new Error(`could not merge origin/${branch}: SSH in to resolve it`);
  }
  if ((await git("rev-list", "--count", `origin/${branch}..${branch}`)) === "0") return false;
  await checkCommits(`origin/${branch}..${branch}`);
  await git("push", "origin", `${branch}:${branch}`);
  return true;
}

async function handlePR(pr: PR, n: number) {
  const box = await environment(n), branch = pr.headRefName;
  if (await syncBranch(box, branch)) {
    if (has(pr, "ship")) await unship(pr, "New commits were pushed, so `ship` was removed. Check them and add it again.");
    return;
  }
  if (has(pr, "rework")) {
    if (!takeRun()) return;
    await agent(box, `rework-${n}`,
      `Address this review feedback on the current branch, using /home/agent/.claude/skills/tdd/SKILL.md where behaviour changes.
Run typechecks and tests, then commit in small commits, one logical change each, following the commit rules. Do not push.

${await feedback(pr.number)}`);
    const pushed = await syncBranch(box, branch);
    await label("pr", pr.number, "--remove-label", "rework");
    if (has(pr, "ship")) await label("pr", pr.number, "--remove-label", "ship");
    await comment("pr", pr.number, pushed ? "Rework pushed. Please review." : "The agent made no commits. SSH in to check.");
    return;
  }
  if (!has(pr, "ship") || pr.mergeable === "UNKNOWN") return;
  if (pr.mergeable === "CONFLICTING") {
    if (!takeRun()) return;
    await git("fetch", "origin", BASE);
    await agent(box, `conflicts-${n}`,
      `Merge origin/${BASE} into the current branch, resolve conflicts preserving both intents, run tests, commit. Do not push.`);
    await syncBranch(box, branch);
    await unship(pr, "Conflict resolution attempted. Review, then add `ship` again.");
    return;
  }
  const checks = checkState(pr.statusCheckRollup);
  if (checks === "wait") return;
  if (checks !== "pass") {
    await unship(pr, checks === "missing"
      ? "No CI checks were reported, so `ship` was removed. Configure checks and add `ship` again."
      : "Checks are failing. Comment and add `rework`.");
    return;
  }
  const head = await git("rev-parse", branch);
  await gh("pr", "merge", String(pr.number), "-R", REPO, "--squash", "--match-head-commit", head);
  await closeEnv(n);
}

// key: issue number (one job per issue); target: the issue or PR to report failures on
function start(key: number, kind: "issue" | "pr", target: number, job: () => Promise<void>) {
  busy.add(key);
  job().catch(async (err) => {
    console.error(`${kind} #${target}`, err);
    // Stop retry loops from burning tokens: you remove the label to retry
    await label(kind, target, "--add-label", "agent-failed").catch(() => { });
    await comment(kind, target, `Run failed: ${String(err.message ?? err).slice(0, 500)}\nRemove \`agent-failed\` to retry.`).catch(() => { });
  }).finally(() => busy.delete(key));
}

async function isBlocked(i: Issue) {
  const native = await ghJson<{ state: string }[]>("api", `repos/${REPO}/issues/${i.number}/dependencies/blocked_by`).catch(() => []);
  if (native.some((b) => b.state === "open")) return true;
  for (const b of blockersInBody(i.body))
    if (await isOpen(b)) return true;
  return false;
}

async function tick() {
  await git("fetch", "origin", BASE);
  const prs = (await ghJson<(PR & { isCrossRepository: boolean })[]>("pr", "list", "-R", REPO, "--limit", "100", "--json",
    "number,headRefName,labels,mergeable,statusCheckRollup,isCrossRepository"))
    .filter((p) => !p.isCrossRepository && /^factory\/issue-\d+$/.test(p.headRefName));
  const withPR = new Set<number>();
  for (const pr of prs) {
    const n = Number(pr.headRefName.split("-").pop());
    withPR.add(n);
    if (!envs.has(n) && envs.size >= MAX_ENVS) continue;
    environment(n).catch((e) => console.error(`env ${n}:`, e.message));
    if (busy.has(n) || busy.size >= MAX_PARALLEL || has(pr, "hold") || has(pr, "agent-failed")) continue;
    start(n, "pr", pr.number, () => handlePR(pr, n));
  }
  for (const n of envs.keys()) {
    if (busy.has(n) || withPR.has(n)) continue;
    if (!(await isOpen(n))) await closeEnv(n);
  }
  const issues = await ghJson<Issue[]>("issue", "list", "-R", REPO, "--limit", "200", "--json",
    "number,title,body,createdAt,author,labels,comments");
  for (const i of issues.sort((a, b) => a.number - b.number)) {
    if (busy.size >= MAX_PARALLEL) break;
    if (busy.has(i.number) || withPR.has(i.number)) continue;
    if (needsTriage(i, OWNER, process.env.TRIAGE_SINCE || "9999")) {
      if (takeRun()) start(i.number, "issue", i.number, () => triage(i));
    } else if (canBuild(i, OWNER) && (envs.has(i.number) || envs.size < MAX_ENVS) && !(await isBlocked(i))) {
      if (takeRun()) start(i.number, "issue", i.number, () => implement(i));
    }
  }
}

mkdirSync("/state", { recursive: true });
await cleanupSavedEnvironments();
const missing = REQUIRED_SKILLS.filter((s) => !existsSync(`${FACTORY_DIR}/skills/${s}/SKILL.md`));
if (missing.length) throw new Error(`Missing skills in ${FACTORY_DIR}/skills: ${missing.join(", ")}`);
await git("config", "--get", "remote.origin.url");
appendFileSync(`${REPO_DIR}/.git/info/exclude`, "\n.sandcastle/\n");
for (const l of [...STATES, "needs-triage", "bug", "enhancement", "ship", "rework", "hold", "agent-failed"])
  await gh("label", "create", l, "-R", REPO).catch(() => { });
console.log(`watching ${REPO}`);
for (; ;) {
  await tick().catch((e) => console.error("poll failed:", e.message));
  await new Promise((r) => setTimeout(r, num("POLL_SECONDS", 60) * 1000));
}
