// The inbox file: what the lead needs from the person, one card each, with a message drafted to send.
// Pure functions, no Herdr imports, so `node --test` can check them (inbox.test.js).
//
//   # Inbox
//   lead: t12
//
//   ## l1 Land website-nav?
//   from: website-nav
//   to: lead
//   status: open
//   detail: Checks pass; shots in .runs/2026-12-04-site/evidence/website-nav/.
//   draft:
//     Land website-nav at 3f2a1c, as reviewed.
//   images:
//     .runs/2026-12-04-site/evidence/website-nav/after.png | After
//   log: 2026-12-04 10:37 lead drafted
//
// A card is a `## <id> <title>` heading and the `key: value` lines under it. A field may continue on lines
// indented by at least two spaces (two are taken off, deeper indents stay), with blank lines inside it when the
// next line is indented again. `log:` repeats. Unknown keys are kept as they are. CRLF files read the same and
// stay CRLF when updated.
// status: open (needs you), revise (you commented; the lead is redrafting), sent, done, dropped.
// images: the pictures the person judges by, one per line: a path (relative to the repo's main checkout, absolute,
// or from ~/), optionally ` | label`. The panel shows them on the card.

const STATUSES = ["open", "revise", "sent", "done", "dropped"];
const CARD = /^## ([a-z0-9][a-z0-9-]*) +(.+?)\s*$/;
const FIELD = /^([a-z][a-z-]*):(?: (.*))?$/;

const lf = (text) => (text ?? "").replace(/\r\n/g, "\n");
const indented = (line) => /^ {2}/.test(line) && line.trim() !== "";

export function parse(text) {
  const lines = lf(text).split("\n");
  const inbox = { lead: null, cards: [] };
  let card = null;
  let key = null;
  lines.forEach((line, i) => {
    const head = CARD.exec(line);
    if (head) {
      card = { id: head[1], title: head[2], fields: {}, log: [], line: i };
      inbox.cards.push(card);
      key = null;
      return;
    }
    // A continuation: indented, or blank (or whitespace) with an indented line before the next field.
    const next = line.trim() === "" ? lines.slice(i + 1).find((l) => l.trim() !== "") : undefined;
    const blankInside = next !== undefined && indented(next);
    if (card && key && (indented(line) || blankInside)) {
      const v = card.fields[key];
      const part = line.trim() === "" ? "" : line.slice(2);
      card.fields[key] = v ? `${v}\n${part}` : part;
      return;
    }
    const f = FIELD.exec(line);
    if (!f) { key = null; return; }
    const [, k, v = ""] = f;
    if (!card) { if (k === "lead") inbox.lead = v.trim() || null; key = null; return; }
    if (k === "log") { card.log.push(v); key = null; return; }
    card.fields[k] = v;
    key = k;
  });
  for (const c of inbox.cards) {
    const s = (c.fields.status ?? "open").trim();
    c.status = STATUSES.includes(s) ? s : "open";
    c.to = (c.fields.to ?? "lead").trim() || "lead";
    c.from = c.fields.from?.trim() ?? "";
    c.detail = c.fields.detail?.trim() ?? "";
    c.draft = c.fields.draft?.trim() ?? "";
    c.images = images(c.fields.images);
  }
  return inbox;
}

function images(field) {
  return (field ?? "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [path, ...rest] = l.split(" | ");
    const label = rest.join(" | ").trim();
    return { path: path.trim(), label: label || path.trim().split("/").pop() };
  });
}

// Where an image's file is: absolute, from the home folder, or relative to the repo's main checkout.
export function imagePath(path, repo, home) {
  if (path.startsWith("/")) return path;
  if (path.startsWith("~/")) return `${home}/${path.slice(2)}`;
  return `${repo.replace(/\/$/, "")}/${path}`;
}

// An image's pixel size from its header bytes (PNG, JPEG, GIF), or null: the viewer fits it whole by it.
export function imageSize(b) {
  const u16be = (i) => (b[i] << 8) | b[i + 1];
  const u32be = (i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { w: u32be(16), h: u32be(20) };
  if (b.length > 10 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return { w: b[6] | (b[7] << 8), h: b[8] | (b[9] << 8) };
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 9 < b.length; ) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      // A start-of-frame marker (C0-CF but not C4 DHT, C8 JPG, CC DAC) holds the size.
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: u16be(i + 7), h: u16be(i + 5) };
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
      i += 2 + u16be(i + 2);
    }
  }
  return null;
}

// The size that shows a w×h image whole inside a box (contain), never larger than the image itself.
export function fitInside(w, h, boxW, boxH) {
  const s = Math.min(boxW / w, boxH / h, 1);
  return { w: Math.max(1, Math.floor(w * s)), h: Math.max(1, Math.floor(h * s)) };
}

// The terminal a card goes to: `lead` is the file's `lead:` terminal; anything else names a terminal.
export function recipient(inbox, card) {
  return card.to === "lead" ? inbox.lead : card.to;
}

// One line, for a log entry.
function oneLine(s) {
  return s.replace(/\s*\n\s*/g, " / ").trim();
}

// The text sent for a card: the person's words, tagged with the card so the lead can match it.
export function message(card, kind, text) {
  const body = oneLine(text);
  return kind === "comment" ? `User: [${card.id}] comment on your draft: ${body}` : `User: [${card.id}] ${body}`;
}

// The same file with card `id`'s status set and one log line appended after its last line; every other byte
// stays. Throws if the card isn't there.
export function update(text, id, status, logLine) {
  if (!STATUSES.includes(status)) throw new Error(`unknown status ${status}`);
  const crlf = text.includes("\r\n");
  const lines = lf(text).split("\n");
  const start = lines.findIndex((l) => CARD.exec(l)?.[1] === id);
  if (start < 0) throw new Error(`no card ${id}`);
  let end = lines.findIndex((l, i) => i > start && (CARD.test(l) || /^# /.test(l)));
  if (end < 0) end = lines.length;
  // The card's last non-blank line: new lines go after it, before the blank lines that separate cards.
  let last = end - 1;
  while (last > start && lines[last].trim() === "") last--;
  const statusAt = lines.findIndex((l, i) => i > start && i < end && /^status:/.test(l));
  if (statusAt >= 0) lines[statusAt] = `status: ${status}`;
  const add = [];
  if (statusAt < 0) add.push(`status: ${status}`);
  if (logLine) add.push(`log: ${oneLine(logLine)}`);
  lines.splice(last + 1, 0, ...add);
  return lines.join(crlf ? "\r\n" : "\n");
}

// update(), but only if the card is still as the person saw it: status `from`, and when given, the same draft,
// the same recipient, and `lastLog` still its last log line (nothing happened to it since that line). Otherwise
// throws CardChanged, so a second view, a retry or a lead edit in between can't send twice, send to someone else,
// mark a draft sent that wasn't, or (rolling back) undo what came after.
export class CardChanged extends Error {}
export function transition(text, id, expect, status, logLine) {
  const box = parse(text);
  const card = box.cards.find((c) => c.id === id);
  if (!card) throw new CardChanged(`${id} is no longer in the inbox`);
  if (card.status !== expect.from) throw new CardChanged(`${id} is ${card.status} now, not ${expect.from}: look again`);
  if (expect.draft !== undefined && card.draft !== expect.draft) throw new CardChanged(`${id}'s draft changed: look again`);
  if (expect.recipient !== undefined && recipient(box, card) !== expect.recipient) {
    throw new CardChanged(`${id} goes to ${recipient(box, card) ?? "nobody"} now, not ${expect.recipient}: look again`);
  }
  if (expect.lastLog !== undefined && card.log.at(-1) !== oneLine(expect.lastLog)) {
    throw new CardChanged(`${id} changed after that: left as it is`);
  }
  return update(text, id, status, logLine);
}

// Counts for the header.
export function counts(inbox) {
  const n = (s) => inbox.cards.filter((c) => c.status === s).length;
  return { open: n("open"), waiting: n("revise") + n("sent"), closed: n("done") + n("dropped") };
}
