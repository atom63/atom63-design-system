// The parts of bin/ui-review that don't touch the network or the disk. Tests: tests/ui-review.test.mjs

// What a still image can show. The rubric's other criteria (states, motion, accessibility, token use) need the code or
// a running page, so the design system's own checks and the builder cover them.
export const VISIBLE = ["grouping", "hierarchy", "spacing-rhythm", "alignment"];

/** The reviewer's whole brief. `rubric` is the design system's craft-rubric.json. */
export function prompt(rubric, purpose, shots) {
  const criteria = rubric.criteria.filter((c) => VISIBLE.includes(c.id));
  if (!criteria.length) throw new Error(`the rubric has none of: ${VISIBLE.join(", ")}`);
  const text = criteria.map((c) =>
    [`### ${c.id}: ${c.definition}`, ...[1, 2, 3].map((n) => `- ${n}: ${c.levels[n]}`)].join("\n"));
  return `You review a user interface from its screenshots only. You did not build it. Open every image listed below with the Read tool and open nothing else: no code, no other files, no search. Judge what is visible, not what the builder may have meant.

What the screen is for: ${purpose}
Images:
${shots.map((s) => `- ${s}`).join("\n")}

First, before scoring, write down what you see: each group, its title, and for each row its parts (name, help, key, control). Then ask of each group: do these belong together under this title, and can someone see at a glance where each row starts and ends?

Then score each criterion 1, 2 or 3 against its levels. Between two levels, give the lower. Class names in the levels are how the code gets there: judge the visible result.

${text.join("\n\n")}

Rules: every score names the element that earned it. For each score below 3, say what is wrong and where, and the smallest change that fixes it. Do not score what a screenshot cannot show (keyboard, motion, hidden states, token names). Do not praise.

Answer with one JSON object and nothing else:
{"groups":["<title>: <rows>"],"scores":[{"criterion":"<id>","score":1,"evidence":"...","fix":"..."}],"worst":"<the one thing to fix first, or empty>"}
The criteria to score, once each: ${criteria.map((c) => c.id).join(", ")}.
`;
}

/** Reads the reviewer's answer, tolerating a code fence around it, and refuses one that isn't a full score. */
export function parseAnswer(text) {
  const from = text.indexOf("{"), to = text.lastIndexOf("}");
  if (from < 0 || to < from) throw new Error("no JSON object in the answer");
  const a = JSON.parse(text.slice(from, to + 1));
  if (!Array.isArray(a.scores) || !a.scores.length) throw new Error("the answer has no scores");
  const seen = new Set();
  for (const { criterion, score, evidence } of a.scores) {
    if (!VISIBLE.includes(criterion)) throw new Error(`not a criterion this reviewer scores: ${criterion}`);
    if (seen.has(criterion)) throw new Error(`${criterion} is scored twice`);
    if (![1, 2, 3].includes(score)) throw new Error(`${criterion}: the score must be 1, 2 or 3`);
    if (typeof evidence !== "string" || !evidence.trim()) throw new Error(`${criterion}: no evidence`);
    seen.add(criterion);
  }
  // Grouping is not required: the rubric on the design system's main may not have it yet.
  const missing = VISIBLE.filter((id) => id !== "grouping" && !seen.has(id));
  if (missing.length) throw new Error(`not scored: ${missing.join(", ")}`);
  return a;
}

// "-->" would close the HTML comment the record sits in.
const marker = (name, value) => `<!-- ${name}: ${JSON.stringify(value).replaceAll(">", "\\u003e")} -->`;

export function recordLines(answer, { round, model, tokens }) {
  const scores = Object.fromEntries(answer.scores.map((s) => [s.criterion, s.score]));
  const failed = answer.scores.filter((s) => s.score === 1);
  const list = Object.entries(scores).map(([id, n]) => `${id} ${n}`).join(", ");
  const cost = tokens === null ? "tokens unknown" : `${tokens} tokens`;
  return [
    marker("ui-review", { round, model, tokens, scores }),
    `UI review from screenshots, round ${round} (${model}, ${cost}): ${failed.length ? "**fails**" : "passes"}. ${list}.`,
    ...failed.map((s) => `- ${s.criterion}: ${s.evidence.replace(/\s+/g, " ").trim()}`),
  ].join("\n");
}

export function verdictLines(verdict, finding = "none", note = "") {
  if (!["accepted", "changes"].includes(verdict)) throw new Error("the verdict is accepted or changes");
  if (!["fixed", "wrong", "none"].includes(finding)) throw new Error("--finding is fixed, wrong or none");
  return marker("ui-review-verdict", { verdict, finding, note });
}

const read = (body, name) =>
  [...body.matchAll(new RegExp(`<!-- ${name}: (\\{.*?\\}) -->`, "g"))].flatMap((m) => {
    try { return [JSON.parse(m[1])]; } catch { return []; }
  });

/** Every round recorded in a pull request's body, and the newest verdict. */
export function records(body) {
  const rounds = read(body, "ui-review").filter((r) => r.scores).map((r) => ({
    ...r, failed: Object.keys(r.scores).filter((id) => r.scores[id] === 1),
  }));
  return { rounds, verdict: read(body, "ui-review-verdict").at(-1) ?? null };
}

export function summary(rows) {
  const judged = rows.filter((r) => r.verdict);
  const failedFirst = (r) => r.rounds[0].failed.length > 0;
  const totals = rows.filter((r) => r.rounds.every((x) => x.tokens != null))
    .map((r) => r.rounds.reduce((n, x) => n + x.tokens, 0)).sort((a, b) => a - b);
  const mid = totals.length >> 1;
  return {
    prs: rows.length,
    withVerdict: judged.length,
    caught: judged.filter((r) => failedFirst(r) && r.verdict.finding === "fixed").length,
    falseAlarms: judged.filter((r) => failedFirst(r) && r.verdict.finding === "wrong").length,
    missed: judged.filter((r) => !r.rounds.at(-1).failed.length && r.verdict.verdict === "changes").length,
    tokens: rows.flatMap((r) => r.rounds).reduce((n, x) => n + (x.tokens ?? 0), 0),
    medianTokens: totals.length ? (totals.length % 2 ? totals[mid] : Math.round((totals[mid - 1] + totals[mid]) / 2)) : null,
    unknownTokens: rows.flatMap((r) => r.rounds).filter((x) => x.tokens == null).length,
  };
}
