// How often the person's answer to an inbox card was the lead's draft. Pure functions over inbox.md text, so
// tests/agreement.test.mjs can check them; bin/run-agreement prints the report.
//
// Each card gets a kind (what it asks) and an outcome (how it was answered):
//   kind     merge (land / merge a branch), pick (choose an option), reflect (accept a kit or rule change), other
//   outcome  as-drafted  the answer is the draft, a part of it, or a plain yes ("用推荐", "合并", "Accept")
//            added       the draft, plus words of the person's own (a new rule, "做完叫我")
//            different   anything else: a different pick, a correction, a drop
//            closed      closed by the person without sending (done: handled it themselves)
//            unrecorded  resolved, but no log line holds the person's answer
//            pending     still open or waiting
//            no-draft    the card had no draft to agree with
import { parse } from "../herdr-app/lead-inbox/inbox.js";

export const OUTCOMES = ["as-drafted", "added", "different", "closed", "unrecorded", "pending", "no-draft"];

export function kind(title) {
  if (/accept|改进|反思|kit fix|reflect/i.test(title)) return "reflect";
  if (/合并|\bland\b|\bmerge\b/i.test(title)) return "merge";
  if (/选|哪种|哪个|哪些|还是|怎么|which|pick|option|\b[A-D]\b/i.test(title)) return "pick";
  return "other";
}

// The person's answer in a log line, or null. Written by the Inbox panel ("user sent: …", "user sent (edited): …",
// "user done: …", "user dropped: …"), by the lead for an answer in chat ("user answered in chat: …; what I did"),
// or by hand in older files ("YZ: 「…」", "YZ \"…\"", "accepted (\"…\")", "user: …").
export function answerIn(line) {
  let m;
  if ((m = /\buser sent \(edited\): (.+)$/.exec(line))) return { how: "edited", text: m[1] };
  if ((m = /\buser sent: (.+)$/.exec(line))) return { how: "sent", text: m[1] };
  if ((m = /\buser (done|dropped)(?:: (.*))?$/.exec(line))) return { how: m[1], text: m[2] ?? "" };
  if ((m = /\buser answered in chat: ([^;]+)/.exec(line))) return { how: "chat", text: m[1] };
  if (/relayed/.test(line)) return null;
  if ((m = /\b(?:YZ|accepted|approved)[^"「“\n]{0,12}["「“]([^"」”]+)["」”]/.exec(line))) return { how: "chat", text: m[1] };
  if ((m = /\b(?:YZ|user): (.+?)(?:\s+→|;|$)/.exec(line))) return { how: "chat", text: m[1] };
  return null;
}

const SHA = /\b[0-9a-f]{7,40}\b/g;
export function norm(s) {
  return s.toLowerCase().replace(/\[[a-z0-9-]+\]/g, "").replace(SHA, "").replace(/[\s，。,.!！？?、:：;；"'「」“”()（）]+/g, "");
}

// An answer that settles several cards at once ("c6 A，c7 都按推荐"): the part for this card, else the whole.
// Only the ids of cards in the same file count as tags, so an option's name ("B2") isn't one.
function partFor(text, id, ids) {
  const alt = ids.map((x) => x.replace(/[^a-z0-9-]/gi, "")).join("|");
  const tag = new RegExp(`^(?:${alt})\\b`, "i");
  const parts = text.split(new RegExp(`(?=\\b(?:${alt})\\b)`, "i")).map((p) => p.trim()).filter(Boolean);
  if (!parts.some((p) => tag.test(p))) return text;
  const mine = parts.find((p) => p.toLowerCase().startsWith(`${id} `) || p.toLowerCase() === id);
  // "l3 l4 都接受": ids side by side share the words after the last of them.
  if (mine && norm(mine.slice(id.length)) === "") return parts.slice(parts.indexOf(mine)).join(" ").replace(new RegExp(`\\b(?:${alt})\\b`, "gi"), "");
  return mine ? mine.slice(id.length) : text;
}

// A plain yes: nothing but approval words.
const YES = /^(?:都|两个都|全部|就|按|用|照|这样|那就|并)?(?:用推荐|按推荐|都按推荐|按建议|按建议做|推荐|接受|都接受|accept|accepted|同意|可以|好|ok|合并|都合并|land|做|开始|上线|下一步|并|按这个来)+$/;

export function outcome(card, ids = [card.id]) {
  if (card.status === "open" || card.status === "revise") return card.draft ? "pending" : "no-draft";
  const answers = card.log.map(answerIn).filter(Boolean);
  if (!card.draft) return "no-draft";
  const last = answers.at(-1);
  if (!last) return "unrecorded";
  if (last.how === "done") return "closed";
  if (last.how === "dropped") return "different";
  const a = norm(partFor(last.text, card.id, ids).replace(new RegExp(`^\\s*${card.id}\\b`, "i"), ""));
  const d = norm(card.draft.replace(new RegExp(`^\\s*(\\[${card.id}\\]|${card.id}\\b)`, "i"), ""));
  if (last.how === "sent" && a === d) return "as-drafted";
  if (a === d || YES.test(a) || (a.length >= 4 && d.startsWith(a))) return "as-drafted";
  if (d && a.startsWith(d)) return "added";
  // One message answering an earlier card first, then this one ("合并标签页标题，用 B").
  if (d.length >= 2 && a.endsWith(d)) return "as-drafted";
  return "different";
}

export function cards(text, repo = "") {
  const box = parse(text);
  const ids = box.cards.map((c) => c.id);
  return box.cards.map((c) => ({ repo, id: c.id, title: c.title, kind: kind(c.title), outcome: outcome(c, ids), draft: c.draft }));
}

// Agreement per kind: of the cards with a recorded answer, the share answered as drafted (added counts as agreeing
// with the draft, since nothing in it was turned down; it is listed apart so the additions can be read).
export function tally(rows) {
  const by = {};
  for (const r of rows) {
    const t = (by[r.kind] ??= Object.fromEntries(OUTCOMES.map((o) => [o, 0])));
    t[r.outcome]++;
  }
  const out = {};
  for (const [k, t] of Object.entries(by)) {
    const answered = t["as-drafted"] + t.added + t.different;
    out[k] = { ...t, answered, agreement: answered ? (t["as-drafted"] + t.added) / answered : null };
  }
  return out;
}

// Open or waiting cards with no draft: the person can't answer them with one press, and they can't be measured.
export function lint(text) {
  return parse(text).cards.filter((c) => (c.status === "open" || c.status === "revise") && !c.draft).map((c) => c.id);
}
