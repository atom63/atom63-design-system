// bin/ui-review.mjs: the reviewer's prompt, its answer and the trial's count. Run: node --test tests/ui-review.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAnswer, prompt, recordLines, records, summary, verdictLines } from "../bin/ui-review.mjs";

const cli = join(dirname(fileURLToPath(import.meta.url)), "../bin/ui-review");
const levels = { 1: "bad", 2: "fair", 3: "good" };
const rubric = { criteria: ["grouping", "hierarchy", "spacing-rhythm", "alignment", "token-use"].map((id) => ({ id, definition: `About ${id}.`, levels })) };
const answer = (over = {}) => JSON.stringify({
  groups: [], worst: "",
  scores: ["grouping", "hierarchy", "spacing-rhythm", "alignment"].map((criterion) => ({ criterion, score: over[criterion] ?? 3, evidence: "the row -->" })),
});
const body = (over, tokens, ...more) => [recordLines(parseAnswer(answer(over)), { round: 1, model: "sonnet", tokens }), ...more].join("\n");

test("the prompt asks only for what a screenshot shows", () => {
  const text = prompt(rubric, "a settings panel", ["/x/1.png"]);
  assert.match(text, /a settings panel/);
  assert.match(text, /### grouping: About grouping\.\n- 1: bad/);
  assert.doesNotMatch(text, /token-use/);
});

test("a fenced answer reads; a partial or invalid one is refused", () => {
  assert.equal(parseAnswer("```json\n" + answer() + "\n```").scores.length, 4);
  assert.throws(() => parseAnswer("looks good to me"), /no JSON/);
  assert.throws(() => parseAnswer('{"scores":[{"criterion":"hierarchy","score":3,"evidence":"x"}]}'), /not scored: spacing-rhythm, alignment/);
  assert.throws(() => parseAnswer(answer({ hierarchy: 4 })), /must be 1, 2 or 3/);
});

test("a record survives the trip through a pull request body", () => {
  const { rounds, verdict } = records(body({ grouping: 1 }, 59949, verdictLines("changes", "fixed", "分组 --> 不清楚")));
  assert.deepEqual(rounds.map((r) => [r.round, r.tokens, r.failed]), [[1, 59949, ["grouping"]]]);
  assert.deepEqual(verdict, { verdict: "changes", finding: "fixed", note: "分组 --> 不清楚" });
  assert.deepEqual(records("no review here"), { rounds: [], verdict: null });
});

test("the count: caught, false alarm, missed, and tokens over both rounds", () => {
  const second = recordLines(parseAnswer(answer()), { round: 2, model: "sonnet", tokens: 100 });
  const s = summary([
    body({ grouping: 1 }, 300, second, verdictLines("accepted", "fixed")),
    body({ hierarchy: 1 }, 200, verdictLines("accepted", "wrong")),
    body({}, null, verdictLines("changes", "none", "太挤")),
    body({}, 100),
  ].map(records));
  assert.deepEqual(s, { prs: 4, withVerdict: 3, caught: 1, falseAlarms: 1, missed: 1, tokens: 700, medianTokens: 200, unknownTokens: 1 });
});

test("prep copies the shots under neutral names; check refuses a third round", () => {
  const dir = mkdtempSync(join(tmpdir(), "ur-"));
  writeFileSync(join(dir, "rubric.json"), JSON.stringify(rubric));
  writeFileSync(join(dir, "after-regrouped.png"), "png");
  writeFileSync(join(dir, "answer.json"), answer());
  const file = execFileSync(cli, ["prep", "--for", "a panel", "--rubric", join(dir, "rubric.json"), join(dir, "after-regrouped.png")], { encoding: "utf8" }).trim();
  assert.deepEqual(readdirSync(dirname(file)).sort(), ["1.png", "prompt.txt"]);
  assert.doesNotMatch(readFileSync(file, "utf8"), /regrouped/);
  const third = spawnSync(cli, ["check", join(dir, "answer.json"), "--round", "3"], { encoding: "utf8" });
  assert.equal(third.status, 1);
  assert.match(third.stderr, /no third round/);
});
