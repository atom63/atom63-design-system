// bin/agreement.mjs: how an inbox card was answered against its draft. Run: node --test tests/agreement.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { cards, tally, lint, kind, answerIn } from "../bin/agreement.mjs";

const card = (id, title, status, draft, ...log) =>
  `## ${id} ${title}\nto: lead\nstatus: ${status}\ndraft:\n  ${draft}\n${log.map((l) => `log: ${l}\n`).join("")}`;
const one = (...a) => cards(`# Inbox\nlead: t1\n\n${card(...a)}`)[0].outcome;

test("the panel's own log lines", () => {
  assert.equal(one("l1", "Land a?", "sent", "Land a at 3f2a1c9.", "2026-12-01 10:00 user sent: Land a at 3f2a1c9."), "as-drafted");
  assert.equal(one("l1", "Land a?", "sent", "合并 a。", "2026-12-01 10:00 user sent (edited): 先别合并"), "different");
  assert.equal(one("l1", "Pick?", "dropped", "用 B", "2026-12-01 10:00 user dropped"), "different");
  assert.equal(one("l1", "Pick?", "done", "用 B", "2026-12-01 10:00 user done"), "closed");
});

test("a plain yes counts as the draft", () => {
  for (const yes of ["用推荐", "都按推荐", "按建议做", "合并", "Accept", "都接受", "可以，开始", "合并并上线"]) {
    assert.equal(one("l1", "Pick?", "done", "用 B，然后开 PR。", `2026-12-01 YZ: "${yes}"`), "as-drafted", yes);
  }
});

test("words added to the draft, or a different pick", () => {
  assert.equal(one("c5", "Land #618?", "done", "c5 合并", '2026-12-08 YZ: "c5 合并，规则也写进 DS，做完叫我"'), "added");
  assert.equal(one("l2", "A or B?", "done", "用 B", "2026-12-08 YZ: 「用 A」"), "different");
});

test("one message answering several cards: only this card's part counts, and option names aren't card ids", () => {
  const text = `# Inbox\n\n${card("c6", "Scope?", "done", "c6 A", '2026-12-08 YZ: "c6 A，c7 都按推荐"')}\n${card(
    "c7", "Rest?", "done", "c7 都按推荐", '2026-12-08 YZ: "c6 A，c7 都按推荐"')}\n${card(
    "c3", "Which look?", "done", "c3 选 B2，那 14 组不测", '2026-12-07 YZ: "c3 选 B2，那 14 组不测"')}`;
  assert.deepEqual(cards(text).map((c) => c.outcome), ["as-drafted", "as-drafted", "as-drafted"]);
});

test("the last answer wins; relayed words and drafting notes aren't answers", () => {
  assert.equal(answerIn("2026-12-12 t4w relayed YZ: 「让 lead 改」"), null);
  assert.equal(answerIn("2026-12-12 lead drafted"), null);
  assert.equal(one("l15", "合并 B?", "done", "合并网格方案 B，328d40b。",
    "2026-12-12 t4w relayed YZ: 「先开卡片问我」", "2026-12-12 user: 合并网格方案 B，328d40b。"), "as-drafted");
});

test("answers in chat, logged by the lead", () => {
  assert.equal(one("l4", "Land b?", "done", "Land b at 1a2b3c4.", "2026-12-02 user answered in chat: land b; landed as #12"), "as-drafted");
});

test("unrecorded, pending and no-draft cards are kept apart from the share", () => {
  const text = `# Inbox\n\n${card("l1", "合并 a？", "done", "合并")}\n${card("l2", "Pick?", "open", "用 A")}\n## l3 Report\nstatus: open\ndetail: x\n`;
  const rows = cards(text);
  assert.deepEqual(rows.map((r) => r.outcome), ["unrecorded", "pending", "no-draft"]);
  assert.equal(tally(rows).merge.agreement, null);
  assert.deepEqual(lint(text), ["l3"]);
});

test("kinds", () => {
  assert.equal(kind("合并 PR #605 吗？"), "merge");
  assert.equal(kind("Land modern-figures?"), "merge");
  assert.equal(kind("hover 底板：选哪种画法？"), "pick");
  assert.equal(kind("收尾反思：先核对 ROADMAP？"), "reflect");
  assert.equal(kind("合并版式求解的四条规则？"), "merge");
});
