import assert from "node:assert/strict";
import { test } from "node:test";
import { checkState, TriageResult, splitIssueBody, blockersInBody } from "./rules.mts";

test("missing checks cannot pass", () => {
  assert.equal(checkState([]), "missing");
});

test("reported checks must all succeed before merge", () => {
  assert.equal(checkState([{ conclusion: "SUCCESS" }, { state: "NEUTRAL" }]), "pass");
  assert.equal(checkState([{ status: "IN_PROGRESS" }]), "wait");
  assert.equal(checkState([{ conclusion: "FAILURE" }]), "fail");
});

test("triage result defaults to no new issues", () => {
  const r = TriageResult.parse({ category: "bug", state: "ready-for-agent", comment: "brief" });
  assert.deepEqual(r.issues, []);
});

test("split issues may only be blocked by earlier ones, and the parent is not built", () => {
  const issue = (blockedBy: number[]) => ({ title: "t", body: "b", category: "bug", blockedBy });
  const ok = { category: "enhancement", state: "ready-for-human", comment: "c", issues: [issue([]), issue([0])] };
  assert.ok(TriageResult.safeParse(ok).success);
  assert.ok(!TriageResult.safeParse({ ...ok, issues: [issue([0])] }).success);
  assert.ok(!TriageResult.safeParse({ ...ok, state: "ready-for-agent" }).success);
});

test("split issue bodies carry blockers the factory can read back", () => {
  assert.deepEqual(blockersInBody(splitIssueBody(7, "Do it.", [8, 9])), [8, 9]);
  assert.deepEqual(blockersInBody(splitIssueBody(7, "Do it.", [])), []);
});
