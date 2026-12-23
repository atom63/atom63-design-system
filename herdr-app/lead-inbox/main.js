// Inbox: what the lead needs from you, one card each, with the message it drafted to send back.
// Send it as it is, edit it first, or comment so the lead redrafts; Done (you handled it) and Drop close it.
// Reads <main checkout>/<HARNESS_RUNS>/inbox.md for each repo a live terminal is in, on this computer or another
// machine Herdr reaches (inbox.js has the format), writes back only the card's status and a log line, then tells the
// recipient with `hc send` ("User: [id] …"). Other machines' inboxes are read again every 5 s while the window
// shows (no folder watch there) and written with a compare-and-swap run on that machine.
// Keys with the panel focused: ↑/↓ pick, enter or s send, e edit, c comment, d done, x drop, / search; in a text
// box, cmd+enter sends and esc cancels. Two tabs, Cards and Images, over one search box. Cards is laid out like a
// threads list: foldable groups (Needs you, Waiting, Panes: terminals labelled run=, Resolved, Repos), one row per card with
// a status mark, its title, a one-line gist and an unread dot; the picked card unfolds under its row on a rail.
// Images shows every card's pictures under its title (open and waiting first, resolved folded); ←/→ in the viewer
// walk them all, and a title opens its card in Cards.
// Which cards you've opened is kept in localStorage, so the unread dots and New badges survive a restart.
// Done and Drop wait 5 s with an Undo (u) before writing or sending. A card's sender, when it's a live pane, links to
// it; a pane a card waits on shows that card under its name.
// A card's `images:` show as thumbnails; one opens a viewer window (←/→, Open in the system viewer). Herdr draws
// images only from its own folder, so each is copied to <app home>/cache/lead-inbox/<content hash>.<ext> first:
// a new shot is a new name, so a changed file never shows stale.

import { View, div, image, svg } from "gpui-kit";
import * as fs from "fs/promises";
import { v_flex, h_flex, TextareaState, Textarea, InputState, Input } from "gpui-base";
import { terminals, agents, run, hc, exec, theme, props, settings, shared, setShared, readTextFile, writeTextFile, watchFolder, notify, checking, openOverlay, closeOverlay, appHome, home, window } from "herdr";
import { parse, transition, message, recipient, counts, repoState, leadStatus, agentName, imagePath, imageSize, fitInside, summary, cardTime, ago, matches, machineOf, qualify, fromBase64, landed } from "./inbox.js";

const ICON = (name) => `mods/workspace-chrome/${name}.svg`;
const SEEN_KEY = "lead-inbox.seen";
const TAB_KEY = "lead-inbox.tab";
const onMachine = (machine) => (machine ? { on: machine } : {});
// The live terminals and their folders, as one string: when it changes, which repos to read may have too.
const liveWhere = () => terminals().filter((x) => x.state === "live").map((x) => `${x.address}\t${x.cwd}`).sort().join("\n");
// Bytes: the largest image whose base64 (4/3 the size) still fits exec's 8 MiB of output, with room for the size line.
const MAX_IMAGE = 6200000;
const UNDO_MS = 5000; // Done and Drop wait this long, with Undo, before anything is written or sent

// Compare-and-swap on another machine (writeTextFile is this computer's only). The new text comes on stdin (a
// file's worth of argv hits E2BIG), the text it must replace as its SHA-256. Under a lock (mkdir), so two panels
// can't both pass the check; replaced through a temp file and mv, so a reader never sees half. A lock is never
// taken over by age: removing a "stale" one can remove a live one, so a lock left by a writer that died is reported
// (exit 5) for the person to remove. Cleanup is set before anything is made, and runs on a signal too.
// Exit 3: the file changed; 4: can't read, hash or write it; 5: the lock is held.
const REMOTE_CAS = `f=$1; want=$2; lock="$f.lead-inbox.lock"; tmp=""; locked=""
cleanup() { [ -n "$tmp" ] && rm -f "$tmp"; [ -n "$locked" ] && rmdir "$lock" 2>/dev/null; }
trap cleanup EXIT; trap 'exit 6' INT TERM HUP
sum() { if command -v shasum >/dev/null 2>&1; then h=$(shasum -a 256 < "$1") || return 1; else h=$(sha256sum < "$1") || return 1; fi; printf '%s' "\${h%% *}"; }
tmp=$(mktemp "$f.lead-inbox.XXXXXX") || exit 4
cat > "$tmp" || exit 4
chmod "$(stat -f %Lp "$f" 2>/dev/null || stat -c %a "$f" 2>/dev/null || echo 644)" "$tmp" 2>/dev/null
n=0; until mkdir "$lock" 2>/dev/null; do n=$((n+1)); [ $n -gt 50 ] && exit 5; sleep 0.1; done; locked=1
[ -f "$f" ] || exit 4
have=$(sum "$f") || exit 4
[ \${#have} -eq 64 ] || exit 4
[ "$have" = "$want" ] || exit 3
mv -f -- "$tmp" "$f" || exit 4
tmp=""`;
// This computer's SHA-256 of a file, the same way: the hash command's own failure is a failure, not a mismatch.
const LOCAL_SUM = `if command -v shasum >/dev/null 2>&1; then h=$(shasum -a 256 < "$1") || exit 1; else h=$(sha256sum < "$1") || exit 1; fi; printf '%s' "\${h%% *}"`;
const PIPE_CAS = `exec hc exec -i --timeout 30 --on "$1" sh -c "$2" sh "$3" "$4" < "$5"`;

const DONE_NOTE = { done: "done: I handled it myself", dropped: "dropped: not doing this" };

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// FNV-1a over the bytes: a short, stable name for a file's content.
function contentHash(bytes) {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${h.toString(16).padStart(8, "0")}-${bytes.length}`;
}

// Open a file in the system's own viewer.
function openExternally(path) {
  const os = window()?.platform;
  if (os === "windows") return exec("cmd", ["/c", "start", "", path]);
  return exec(os === "linux" ? "xdg-open" : "open", [path]);
}

export default class Inbox extends View {
  init(_props, cx) {
    this.handle = cx.focus_handle();
    // Opened as the image viewer: props { viewer: { items: [{ rel, abs, label, title }], index } }.
    if (props()?.viewer) {
      this.viewer = props().viewer;
      this.at = this.viewer.index ?? 0;
      if (!checking()) {
        this.handle.focus();
        cx.timer.after(600, () => this.handle.focus()); // the window may not take the keyboard at once
      }
      return;
    }
    this.shots = new Map(); // "<box id>::<path>" -> { rel, abs, label } or { error }
    this.copying = new Set();
    this.boxes = []; // { id, machine, folder, name, dir, path, text, inbox }
    this.outside = 0; // live terminals in no repo that uses the kit
    this.picked = null; // "<box id>#<card id>"
    this.mode = "view"; // view | edit | comment
    this.busy = false;
    this.error = "";
    this.watching = new Map(); // dir -> FolderWatch
    this.mainOf = new Map(); // "<machine>\t<cwd>" -> { folder: its repo's main checkout or null, failed, at }
    this.text = TextareaState.new({ rows: 4 });
    this.text.set_auto_grow(3, 10);
    this.query = "";
    this.searching = false;
    this.search = InputState.new({ placeholder: "Search cards" });
    this.search.on("change", (_e, cx) => { this.query = this.search.value(); cx.notify(); });
    this.search.on("focus", (_e, cx) => { this.searching = true; cx.notify(); });
    this.search.on("blur", (_e, cx) => { this.searching = false; cx.notify(); });
    this.pending = new Map(); // card key -> { card, kind, token }: Done / Drop waiting out the undo time
    this.tokens = 0;
    this.folded = { open: false, waiting: false, panes: false, resolved: true, imgResolved: true };
    this.tab = localStorage.getItem(TAB_KEY) === "images" ? "images" : "cards";
    try { this.seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]")); } catch { this.seen = new Set(); }
    if (checking()) return;
    this.reload(cx);
    cx.timer.every(15000, (cx) => { // spaces come and go; the watches cover file changes here
      for (const [k, v] of this.shots) if (v.error && !v.final) this.shots.delete(k); // and an image that failed gets another try
      this.reload(cx);
    });
    cx.timer.every(5000, (cx) => { if (window()?.visible && this.boxes.some((b) => b.machine)) this.reload(cx); });
    // A terminal opened, closed or moved folder: read again now, not at the next 15 s reload.
    cx.timer.every(1000, (cx) => { if (this.where !== liveWhere()) this.reload(cx); });
  }

  async close() {
    for (const w of this.watching?.values() ?? []) w.cancel();
  }

  // Copy a card's images into Herdr's folder (once per content) so image() can draw them.
  copyShots(card, cx) {
    for (const img of card.images) {
      const key = `${card.box.id}::${img.path}`;
      if (this.shots.has(key) || this.copying.has(key)) continue;
      this.copying.add(key);
      cx.spawn(async (cx) => {
        const machine = card.box.machine;
        // On another machine a ~/ path is read from that machine's home, where exec starts.
        const abs = machine && img.path.startsWith("~/") ? img.path.slice(2) : imagePath(img.path, card.box.folder, home());
        try {
          // Read with exec here too: fs reads only inside home, after symlinks, so a repo on another disk is refused.
          // Its size first, then its bytes: exec's output stops at 8 MiB, so check nothing was cut off.
          const r = await exec("sh", ["-c", `n=$(wc -c < "$1") || exit 1; echo $n; [ $n -le ${MAX_IMAGE} ] || exit 7; base64 < "$1"`, "sh", abs],
            { ...onMachine(machine), timeout: 30000 });
          if (r.code === 7) throw new Error(`too large to show${machine ? ` from ${machine}` : ""}`);
          if (r.code !== 0) throw new Error(r.stderr.trim() || `exit ${r.code}`);
          const nl = r.stdout.indexOf("\n");
          const size = Number(r.stdout.slice(0, nl).trim());
          const bytes = fromBase64(r.stdout.slice(nl + 1));
          if (bytes.length !== size) throw new Error(`got ${bytes.length} of ${size} bytes`);
          const ext = (/\.([A-Za-z0-9]+)$/.exec(abs)?.[1] ?? "png").toLowerCase();
          const rel = `cache/lead-inbox/${contentHash(bytes)}.${ext}`;
          const dest = `${appHome()}/${rel}`;
          if (!(await fs.exists(dest))) {
            await fs.mkdir(`${appHome()}/cache/lead-inbox`, { recursive: true });
            await fs.writeFile(dest, bytes);
          }
          this.shots.set(key, { rel, abs: machine ? dest : abs, label: img.label, size: imageSize(bytes) });
        } catch (e) {
          const big = /too large/.test(e?.message ?? "");
          // Too large stays (retrying won't change it); a read that failed is tried again on the next 15 s reload.
          this.shots.set(key, { error: `${big ? e.message : "can't read"}: ${img.path}`, final: big, abs, label: img.label });
        }
        this.copying.delete(key);
        cx.notify();
      });
    }
  }

  // Open the viewer on list[at] (list: [{ c, i }], a card's images or the Images tab's), ←/→ walking the list.
  openViewer(list, at) {
    const items = [];
    let index = 0;
    list.forEach(({ c, i }, n) => {
      const shot = this.shots.get(`${c.box.id}::${c.images[i].path}`);
      if (!shot?.rel) return;
      if (n === at) index = items.length;
      items.push({ ...shot, title: `${c.id} ${c.title}` });
    });
    if (!items.length) return;
    openOverlay({ mod: "lead-inbox", kind: "window", key: "lead-inbox-viewer", width: 0.8, height: 0.85,
      props: { viewer: { items, index } } });
  }

  renderViewer() {
    const t = theme();
    const items = this.viewer.items;
    const n = items.length;
    const cur = items[((this.at % n) + n) % n];
    const step = (d) => { this.at = (this.at + d + n) % n; };
    const close = () => closeOverlay(props().overlay);
    const stop = (_e, cx) => cx.stop_propagation();
    const btn = (id, text, action) => h_flex().id(id).h(26).px(10).items_center().rounded(6).cursor_pointer()
      .border_1().border_color(t.input).bg(t.raised).text_size(12).text_color(t.foreground)
      .hover((s) => s.bg(t.hover)).on_mouse_down("left", stop).on_click((_e, cx) => { action(); cx.notify(); }).child(text);
    return v_flex().id("viewer").track_focus(this.handle).size_full().min_h(0).p(12).gap(10).bg(t.popover).text_color(t.foreground)
      .on_key_down((e, cx) => {
        if (e.key === "escape") return close();
        if (e.key === "right") step(1);
        else if (e.key === "left") step(-1);
        else return;
        cx.stop_propagation();
        cx.notify();
      })
      .child(h_flex().gap(8).items_center()
        .child(v_flex().flex_1().min_w(0)
          .child(div().truncate().text_size(13).font_semibold().child(cur.title ?? ""))
          .child(div().truncate().text_size(11.5).text_color(t.muted).child(`${cur.label}${n > 1 ? `  ·  ${(((this.at % n) + n) % n) + 1} / ${n}` : ""}`)))
        .when(n > 1, (el) => el.child(btn("v-prev", "←", () => step(-1))).child(btn("v-next", "→", () => step(1))))
        .child(btn("v-open", "Open in viewer", () => void openExternally(cur.abs)))
        .child(btn("v-close", "Close", close)))
      // The image whole and centered in the space left (Herdr's image() fills its box, cropping): sized from its
      // header against the box's measured size. Without a known size it fills the box.
      .child(div().id("viewer-body").flex_1().min_h(0).w_full().rounded(8).overflow_hidden().bg(t.background)
        .flex().items_center().justify_center()
        .on_size_change((size, cx) => { const z = settings().zoom || 1; this.box = { w: size.width / z, h: size.height / z }; cx.notify(); })
        .child(cur.size && this.box
          ? (() => { const f = fitInside(cur.size.w, cur.size.h, this.box.w, this.box.h); return image(cur.rel).w(f.w).h(f.h); })()
          : image(cur.rel).size_full()));
  }

  reload(cx) {
    // One at a time: a reload asked for while one runs (the watch, the 5 s and 15 s timers, after a send) runs once
    // after it. So results land in order, and a slow machine delays the list rather than starving it.
    if (this.reloading) { this.again = true; return; }
    this.reloading = true;
    cx.spawn(async (cx) => {
      try { await this.readAll(cx); } finally {
        this.reloading = false;
        if (this.again) { this.again = false; this.reload(cx); }
      }
    });
  }

  async readAll(cx) {
    {
      // The repos the live terminals are in, here and on other machines, by main checkout (a pane's worktree counts).
      this.where = liveWhere();
      const where = new Map();
      for (const x of terminals()) {
        if (x.state !== "live" || !x.cwd) continue;
        const machine = machineOf(x.address);
        where.set(`${machine ?? ""}\t${x.cwd}`, { machine, cwd: x.cwd });
      }
      // All at once: each lookup on another machine is a round trip, and there may be a dozen terminals.
      // A lookup that found no repo (a machine away, a timeout, a folder not in git) is tried again after a minute.
      const stale = ([k]) => { const m = this.mainOf.get(k); return !m || (!m.folder && Date.now() - m.at > 60000); };
      await Promise.all([...where].filter(stale).map(async ([k, { machine, cwd }]) => {
        const r = await exec("git", ["-C", cwd, "worktree", "list", "--porcelain"], { timeout: 5000, ...onMachine(machine) }).catch(() => null);
        const folder = r?.code === 0 ? (/^worktree (.+)$/m.exec(r.stdout)?.[1] ?? null) : null;
        this.mainOf.set(k, { folder, at: Date.now() });
      }));
      const mains = new Map();
      for (const [k, { machine }] of where) {
        const folder = this.mainOf.get(k)?.folder;
        if (folder) mains.set(`${machine ?? ""}:${folder}`, { machine, folder });
      }
      const read = await Promise.all([...mains.keys()].sort().map(async (id) => {
        const { machine, folder } = mains.get(id);
        const raw = await readTextFile(`${folder}/.harness.conf`, onMachine(machine)).catch(() => null);
        if (raw === null) return null; // not a repo that uses the kit
        const conf = raw.replace(/\r/g, "");
        const runs = /^HARNESS_RUNS=["']?([^"'\n]+)["']?\s*$/m.exec(conf)?.[1] ?? ".runs";
        const dir = runs.startsWith("/") ? runs : `${folder}/${runs}`;
        const path = `${dir}/inbox.md`;
        const text = await readTextFile(path, onMachine(machine)).catch(() => null);
        const name = folder.split("/").pop() + (machine ? ` (${machine})` : "");
        return { id: `${machine ?? ""}:${path}`, machine, folder, name, dir, path, text, inbox: parse(text) };
      }));
      const boxes = read.filter(Boolean);
      for (const b of boxes) if (!b.machine) this.watch(b.dir, cx);
      this.boxes = boxes;
      // Live terminals in no repo that uses the kit: the Repos group says how many, so a quiet panel isn't a mystery.
      const kept = new Set(boxes.map((b) => `${b.machine ?? ""}:${b.folder}`));
      this.outside = terminals().filter((x) => x.state === "live" && x.cwd).filter((x) => {
        const machine = machineOf(x.address);
        return !kept.has(`${machine ?? ""}:${this.mainOf.get(`${machine ?? ""}\t${x.cwd}`)?.folder}`);
      }).length;
      this.loaded = true;
      // The tab bar's Inbox badge (inbox-tabs) reads this.
      const open = boxes.reduce((n, b) => n + counts(b.inbox).open, 0);
      if (shared("inbox.open") !== open) setShared("inbox.open", open);
      cx.notify();
    }
  }

  watch(dir, cx) {
    if (this.watching.has(dir)) return;
    const loop = async (cx) => {
      for (;;) {
        const w = watchFolder(dir);
        this.watching.set(dir, w);
        const changed = await w.catch(() => null);
        if (changed === null || changed.length === 0) { this.watching.delete(dir); return; }
        this.reload(cx);
      }
    };
    cx.spawn(loop);
  }

  // The main checkout a terminal's folder belongs to, as the last reload found it: null when it's in no repo,
  // undefined when it hasn't been looked up yet.
  repoOf(x) {
    const m = this.mainOf.get(`${machineOf(x.address) ?? ""}\t${x.cwd}`);
    return m ? m.folder : undefined;
  }

  // Live terminals called `name` in the card box's repo, on its machine (a pane's worktree counts as the repo), and
  // whether that's certain: while any same-named terminal there hasn't been looked up, a single match proves nothing.
  panesNamed(name, box) {
    const named = terminals().filter((x) => x.state === "live" && x.name === name && machineOf(x.address) === box.machine);
    return { list: named.filter((x) => this.repoOf(x) === box.folder), sure: named.every((x) => this.repoOf(x) !== undefined) };
  }

  // The live terminal a card is from: its pane, or the lead (`from: lead`, the file's `lead:` terminal).
  paneOf(c) {
    if (!c.from) return null;
    if (c.from === "lead") return terminals().find((x) => x.state === "live" && x.address === qualify(c.box.inbox.lead, c.box.machine)) ?? null;
    const named = this.panesNamed(c.from, c.box);
    return named.sure && named.list.length === 1 ? named.list[0] : null;
  }

  // The box's lead as leadStatus() sees it: gone, running no agent, or live and named by its tab.
  leadOf(box) {
    const address = qualify(box.inbox.lead, box.machine);
    return leadStatus(address, terminals().find((x) => x.address === address), agents().find((a) => a.address === address));
  }

  // The Draft line's recipient: where Send would go (the same resolve() it uses), named by its tab; or why it can't.
  draftTo(card) {
    const to = recipient(card.box.inbox, card);
    if (!to) return { label: "nobody", warn: "no lead yet, Send will fail" };
    const r = this.resolve(to, card.box);
    if (!r.target) return { label: to, warn: /isn't running/.test(r.error) ? "gone, Send will fail" : r.error.replace(/\.$/, "") };
    const agent = agents().find((a) => a.address === r.target.address);
    if (!agent?.app) return { label: to, warn: "no agent there, Send will fail" };
    const name = agentName(agent);
    return { label: [to === r.target.address ? to : `${to} (${r.target.address})`, name].filter(Boolean).join(" · ") };
  }

  cards() {
    return this.boxes.flatMap((b) => b.inbox.cards.map((c) => ({ ...c, box: b, key: `${b.id}#${c.id}` })));
  }

  // The unfolded card: the one you picked (any status), else the first open one.
  selected(all, open) {
    return all.find((c) => c.key === this.picked) ?? open[0] ?? null;
  }

  pick(card) {
    if (card) {
      this.markSeen(card);
      // Picked from elsewhere (Panes, Images): unfold the group it's in, so it shows.
      const group = card.status === "open" ? "open" : card.status === "revise" || card.status === "sent" ? "waiting" : "resolved";
      this.folded[group] = false;
    }
    if (this.picked === card?.key) return;
    this.picked = card?.key ?? null;
    this.mode = "view";
    this.error = "";
  }

  // Opened once: no unread dot, no New badge. Kept for the cards still in an inbox.
  markSeen(card) {
    if (this.seen.has(card.key)) return;
    this.seen.add(card.key);
    const live = new Set(this.cards().map((c) => c.key));
    const read = new Set(this.boxes.filter((b) => b.text !== null).map((b) => b.id)); // an inbox that failed to read keeps its marks
    const keep = [...this.seen].filter((k) => live.has(k) || k === card.key || !read.has(k.slice(0, k.lastIndexOf("#"))));
    this.seen = new Set(keep);
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(keep)); } catch {}
  }

  move(open, step) {
    if (!open.length) return;
    const i = Math.max(0, open.findIndex((c) => c.key === this.picked));
    this.pick(open[(i + step + open.length) % open.length]);
  }

  // Done / Drop: hidden at once, written and sent only after UNDO_MS unless undone. Nothing is sent if the panel
  // closes first; the card just stays open.
  closeLater(card, kind, cx) {
    if (this.pending.has(card.key)) return; // a held key repeats
    const token = ++this.tokens;
    this.pending.set(card.key, { card, kind, token });
    if (this.picked === card.key) this.picked = null;
    this.mode = "view";
    this.error = "";
    cx.timer.after(UNDO_MS, (cx) => this.flushPending(card.key, token, cx));
  }

  flushPending(key, token, cx) {
    const p = this.pending.get(key);
    if (!p || p.token !== token) return; // undone, or closed again later with its own timer
    if (this.busy) { cx.timer.after(800, (cx) => this.flushPending(key, token, cx)); return; }
    this.pending.delete(key);
    this.act(p.card, p.kind, cx);
    cx.notify();
  }

  undo(key) {
    if (!this.pending.delete(key)) return;
    if (this.mode === "view") this.picked = key; // while you type in another card, it stays the picked one
  }

  // The newest Done / Drop still waiting: what `u` undoes.
  newestPending() {
    let best = null;
    for (const [key, p] of this.pending) if (!best || p.token > best.token) best = { key, token: p.token };
    return best?.key ?? null;
  }

  // The terminal a card's `to:` means: `lead: t4` in a file on another machine is that machine's t4; a name is a live
  // pane of the card's repo, and only when exactly one is, for certain.
  resolve(to, box) {
    const byAddress = terminals().find((t) => t.address === qualify(to, box.machine));
    if (byAddress) return byAddress.state === "live" ? { target: byAddress } : { error: `${to} isn't running.` };
    const named = this.panesNamed(to, box);
    if (!named.sure) return { error: `Still finding which repo each ${to} is in: try again in a moment.` };
    if (named.list.length > 1) return { error: `${to} names ${named.list.length} live terminals in ${box.name}: give the card a terminal id.` };
    return named.list.length ? { target: named.list[0] } : { error: `${to} isn't running.` };
  }

  // What you started editing from: the send checks the file against this, not against a card a poll replaced meanwhile.
  startEdit(card, mode) {
    const to = recipient(card.box.inbox, card);
    this.editFrom = { key: card.key, status: card.status, draft: card.draft, to, target: to ? this.resolve(to, card.box).target?.address : undefined };
    this.mode = mode;
    this.text.set_value(mode === "edit" ? card.draft : "");
    this.text.focus();
  }

  // Write the card's new status first (so a second press can't send twice), then tell the recipient.
  act(card, kind, cx) {
    if (this.busy) return;
    this.markSeen(card);
    const box = card.box;
    // Sent from a text box: the card as it was when you started typing (the panel may have re-read it since).
    const typing = kind === "edited" || kind === "comment";
    const from = typing ? this.editFrom : { key: card.key, status: card.status, draft: card.draft, to: recipient(box.inbox, card) };
    if (!from || from.key !== card.key) { this.error = "Start the edit again: that card changed."; cx.notify(); return; }
    const to = from.to;
    const typed = this.text.value().trim();
    const body = kind === "send" ? card.draft : kind === "edited" ? typed : kind === "comment" ? typed : DONE_NOTE[kind];
    // Done / Drop run after the card left the list (Undo): say what went wrong in a notification, or it would show
    // on whichever card is picked now.
    const deferred = kind === "done" || kind === "dropped";
    const fail = (msg, at = cx) => { // at: the cx of the callback it's called from
      if (deferred) notify({ title: `${card.id} not closed`, body: msg, timeout: 8000 });
      else this.error = msg;
      at.notify();
    };
    if (!body) return fail(kind === "comment" ? "Write a comment first." : "Nothing to send.");
    if (!to) return fail("inbox.md has no lead: line, so there's no one to send to.");
    const found = this.resolve(to, box);
    if (found.error) return fail(found.error);
    const target = found.target;
    // Typed against one terminal: if the name now means another one, don't send it there.
    if (typing && from.target && from.target !== target.address) return fail(`${to} is another terminal now (${target.address}): look again; your text is kept.`);
    if (target.status === "blocked") return fail(`${to} is on a dialog: answer it there first.`);
    const status = { send: "sent", edited: "sent", comment: "revise", done: "done", dropped: "dropped" }[kind];
    const log = `${stamp()} user ${kind === "comment" ? "commented" : kind === "edited" ? "sent (edited)" : kind === "send" ? "sent" : kind}: ${body}`;
    const text = message(card, kind === "comment" ? "comment" : "send", body);
    this.busy = true;
    this.error = "";
    cx.notify();
    cx.spawn(async (cx) => {
      try {
        // Only from the state you saw: a second press, another view or a lead edit in between stops here.
        await this.write(box, card.id, { from: from.status, draft: from.draft, recipient: to }, status, log);
        let r;
        try { r = await hc(["send", target.address, text]); } catch (e) { r = { code: -1, stdout: "", stderr: String(e?.message ?? e) }; }
        if (r.code !== 0) {
          // Undo only our own step: if the lead changed the card meanwhile, leave its change.
          const reopened = await this.write(box, card.id, { from: status, lastLog: log }, from.status, `${stamp()} send to ${to} failed, reopened`)
            .then(() => true, () => false);
          const why = (r.stderr || r.stdout || `hc send exited ${r.code}`).trim();
          throw new Error(`not sent to ${to}: ${why}${reopened ? "" : ` (the card changed meanwhile, so it was left as it is: check ${card.id})`}`);
        }
        if (!deferred) { this.mode = "view"; this.text.set_value(""); }
        notify({ title: kind === "comment" ? `Comment sent to ${to}` : `${card.id} ${status}`, body: text, timeout: 2500 });
      } catch (e) {
        fail(String(e?.message ?? e), cx);
      }
      this.busy = false;
      this.reload(cx);
    });
  }

  // Compare-and-swap against the file as it is now, re-checking the card each time; one retry if the file changed
  // between the read and the write. A card that changed (CardChanged) isn't retried.
  async write(box, id, expect, status, log) {
    const { path, machine } = box;
    for (let attempt = 0; ; attempt++) {
      const now = await readTextFile(path, onMachine(machine));
      if (now === null) throw new Error(`${path} is gone`);
      const next = transition(now, id, expect, status, log);
      try {
        if (!machine) return await writeTextFile(path, next, now);
        return await this.writeRemote(machine, path, now, next);
      } catch (e) {
        // The answer may be what was lost (a dropped connection after the mv): if the card's latest step is the one
        // we wrote, it landed. Otherwise the retry reads again and refuses whatever changed.
        const after = await readTextFile(path, onMachine(machine)).catch(() => null);
        if (after !== null && landed(after, id, status, log)) return null;
        if (attempt >= 1) throw e;
      }
    }
  }

  async writeRemote(machine, path, now, next) {
    const dir = `${appHome()}/cache/lead-inbox`;
    const tag = `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
    const was = `${dir}/cas-${tag}-was.md`;
    const will = `${dir}/cas-${tag}-next.md`;
    await fs.mkdir(dir, { recursive: true });
    try {
      await fs.writeFile(was, now);
      await fs.writeFile(will, next);
      const h = await exec("sh", ["-c", LOCAL_SUM, "sh", was], { timeout: 10000 });
      const want = h.stdout.trim();
      if (h.code !== 0 || !/^[0-9a-f]{64}$/.test(want)) throw new Error(`can't hash ${path} here: ${h.stderr.trim() || `exit ${h.code}`}`);
      const r = await exec("sh", ["-c", PIPE_CAS, "sh", machine, REMOTE_CAS, path, want, will], { timeout: 40000 });
      if (r.code === 0) return null;
      throw new Error(r.code === 3 ? `${path} changed while writing`
        : r.code === 5 ? `${path}.lead-inbox.lock on ${machine} is held: another panel is writing (try again), or one died mid-write (then remove that folder)`
        : `can't write ${path} on ${machine}: ${(r.stderr || `exit ${r.code}`).trim()}`);
    } finally {
      await fs.unlink(was).catch(() => {});
      await fs.unlink(will).catch(() => {});
    }
  }

  key(e, all, open, cx) {
    if (this.searching) {
      if (e.key !== "escape") return;
      this.search.set_value("");
      this.query = "";
      this.search.blur();
      this.handle.focus();
      cx.stop_propagation();
      cx.notify();
      return;
    }
    if (this.tab === "images") {
      if (e.is_held) return;
      if (e.key === "/") this.search.focus();
      else if (e.key === "u" && this.newestPending()) this.undo(this.newestPending());
      else return;
      cx.stop_propagation();
      cx.notify();
      return;
    }
    // A held key repeats: let it move the selection, not send, close or undo card after card.
    if (e.is_held && this.mode === "view" && e.key !== "up" && e.key !== "down") return;
    const sel = this.selected(all, open);
    // Only an open card you can see takes actions: not while Needs you is folded.
    const card = sel?.status === "open" && !this.folded.open ? sel : null;
    const k = e.key;
    if (this.mode !== "view") {
      if (k === "escape") { this.mode = "view"; this.error = ""; this.text.blur(); this.handle.focus(); }
      else if (k === "enter" && e.modifiers.platform && card) this.act(card, this.mode === "edit" ? "edited" : "comment", cx);
      else return;
    } else if (k === "down" && !this.folded.open) this.move(open, 1);
    else if (k === "up" && !this.folded.open) this.move(open, -1);
    else if (k === "/") this.search.focus();
    else if (k === "u" && this.newestPending()) this.undo(this.newestPending());
    else if (!card) return;
    else if (k === "enter" || k === "s") this.act(card, "send", cx);
    else if (k === "e") this.startEdit(card, "edit");
    else if (k === "c") this.startEdit(card, "comment");
    else if (k === "d") this.closeLater(card, "done", cx);
    else if (k === "x") this.closeLater(card, "dropped", cx);
    else return;
    cx.stop_propagation();
    cx.notify();
  }

  render(cx) {
    if (this.viewer) return this.renderViewer();
    const t = theme();
    const now = Date.now();
    const all = this.cards().filter((c) => matches(c, this.query));
    const open = all.filter((c) => c.status === "open" && !this.pending.has(c.key)); // Done / Drop waiting out Undo: in the bar below
    const waiting = all.filter((c) => c.status === "revise" || c.status === "sent");
    const resolved = all.filter((c) => c.status === "done" || c.status === "dropped").reverse(); // newest first
    const sel = this.selected(all, open);
    // Unread: an open card you haven't opened. The unfolded one shows no dot or New (you're looking at it), but
    // it's only marked read when you pick it or act on it, not by being drawn.
    const unread = (c) => c.status === "open" && !this.seen.has(c.key) && c.key !== sel?.key;
    const since = new Map(agents().map((a) => [a.address, a.since]));
    const panes = terminals().filter((x) => x.state === "live" && x.labels?.run);
    const several = this.boxes.filter((b) => b.inbox.cards.length > 0).length > 1; // name the repo only when it tells cards apart
    const fold = (k, was) => { this.folded[k] = !was; };

    const button = (id, text, primary, action, hint) => h_flex().id(id).h(28).px(10).gap(6).items_center().rounded(7).cursor_pointer()
      .border_1().border_color(primary ? t.solid : t.input).bg(primary ? t.solid : t.raised)
      .text_color(primary ? t.solid_foreground : t.foreground).text_size(12).font_medium()
      .hover((s) => s.opacity(0.88)).on_click((_e, cx) => { action(cx); cx.notify(); })
      .child(text).when(Boolean(hint), (el) => el.child(div().text_size(10.5).opacity(0.6).child(hint)));

    // "Needs you · 2 ⌄": click folds the group.
    const group = (k, label, count, folded = this.folded[k]) => h_flex().id(`group-${k}`).pt(14).pb(4).px(8).gap(4).items_center().cursor_pointer()
      .text_size(12.5).text_color(t.dim).hover((s) => s.text_color(t.muted))
      .on_click((_e, cx) => { fold(k, folded); cx.notify(); })
      .child(div().child(`${label} · ${count}`))
      .child(svg(ICON(folded ? "chevron-right" : "chevron-down")).size(12));

    // The repos the panel reads, one row each: is there a lead, what's in its inbox.
    const repoRow = (b) => {
      const [warn, rest] = repoState(b.inbox, b.text, this.leadOf(b));
      return h_flex().id(`repo-${b.id}`).w_full().px(8).py(6).gap(10).items_center().justify_between()
        .child(div().flex_none().text_size(12.5).text_color(t.foreground).child(b.name))
        .child(h_flex().min_w(0).gap(4).text_size(11.5).text_color(t.dim)
          .when(Boolean(warn), (el) => el.child(div().flex_none().text_color(t.working).child(warn)).child(div().child("·")))
          .child(div().truncate().child(rest)));
    };

    // The status mark left of a row, in a fixed slot so titles line up.
    const mark = (status) => {
      const slot = div().w(16).h(20).flex_none().flex().items_center().justify_center();
      if (status === "open") return slot.child(div().size(8).rounded(4).bg(t.blocked));
      if (status === "revise" || status === "working") return slot.child(svg(ICON("spinner")).size(13).text_color(t.working).spin(900));
      if (status === "blocked") return slot.child(div().size(8).rounded(4).bg(t.blocked));
      if (status === "sent") return slot.child(svg(ICON("check")).size(13).text_color(t.dim));
      if (status === "done") return slot.child(svg(ICON("circle-check")).size(13).text_color(t.dim));
      if (status === "dropped") return slot.child(svg(ICON("x")).size(13).text_color(t.dim));
      return slot.child(div().size(8).rounded(4).border_1().border_color(t.idle ?? t.dim));
    };
    const statusWord = { revise: "redrafting", sent: "sent", done: "done", dropped: "dropped" };

    const row = (c) => {
      const isOpen = c.status === "open";
      const dot = unread(c);
      const meta = [c.id, statusWord[c.status], ago(cardTime(c), now), several ? c.box.name : ""].filter(Boolean).join(" · ");
      const gist = summary(c);
      return h_flex().id(`row-${c.key}`).w_full().px(8).py(7).gap(8).items_start().rounded(8).cursor_pointer()
        .hover((s) => s.bg(t.hover))
        .on_click((_e, cx) => { this.pick(c.key === sel?.key && !isOpen ? null : c); this.handle.focus(); cx.notify(); })
        .child(mark(c.status))
        .child(v_flex().flex_1().min_w(0).gap(2)
          .child(div().whitespace_normal().text_size(13.5).text_color(isOpen ? t.foreground : t.muted).child(c.title))
          .when(Boolean(gist), (el) => el.child(div().truncate().text_size(12).text_color(t.muted).child(gist)))
          .child(div().truncate().text_size(11).text_color(t.dim).child(meta)))
        .child(div().w(10).h(20).flex_none().flex().items_center().justify_center()
          .when(dot, (el) => el.child(div().size(6).rounded(3).bg(t.accent))));
    };

    const thumb = (c, i, w, h, badge, age, list, at) => {
      const img = c.images[i];
      const shot = this.shots.get(`${c.box.id}::${img.path}`);
      return v_flex().id(`shot-${c.key}-${i}`).w(w).flex_none().gap(5).cursor_pointer()
        .on_click((_e, cx) => {
          cx.stop_propagation();
          if (!shot?.rel) return; // still loading, or failed: nothing to open
          this.openViewer(list, at);
          this.markSeen(c);
          cx.notify();
        })
        .child(div().relative().w(w).h(h).rounded(8).overflow_hidden().border_1().border_color(t.border).bg(t.background)
          .hover((s) => s.border_color(t.input))
          .flex().items_center().justify_center()
          // The whole picture, fitted (a crop can hide what the card is asking about).
          .child(shot?.rel ? (shot.size ? (() => { const f = fitInside(shot.size.w, shot.size.h, w - 2, h - 2); return image(shot.rel).w(f.w).h(f.h); })() : image(shot.rel).size_full())
            : div().size_full().flex().items_center().justify_center().text_size(10.5).text_color(shot?.error ? t.blocked : t.dim)
              .child(shot?.error ? "missing" : "…"))
          .when(badge, (el) => el.child(div().absolute().top(6).left(6).px(6).py(1).rounded(5).bg(t.popover)
            .border_1().border_color(t.border).text_size(10.5).text_color(t.foreground).child("New"))))
        .child(h_flex().gap(6).items_center()
          .child(div().flex_1().min_w(0).truncate().text_size(11.5).text_color(shot?.error ? t.blocked : t.foreground).child(shot?.error ?? img.label))
          .when(age, (el) => el.child(div().flex_none().text_size(11).text_color(t.dim).child(ago(cardTime(c), now)))));
    };

    // The picked card, unfolded under its row on a rail from its mark.
    const link = (id, text, action) => div().id(id).cursor_pointer().text_color(t.accent).hover((s) => s.underline())
      .on_click((_e, cx) => { action(); cx.stop_propagation(); cx.notify(); }).child(text);

    const unfolded = (c) => {
      const to = c.to;
      const isOpen = c.status === "open";
      const rail = v_flex().ml(15).pl(14).pr(6).pb(10).gap(10).border_l_1().border_color(t.border)
        .child((() => {
          const pane = this.paneOf(c);
          const line = h_flex().gap(4).flex_wrap().text_size(11).text_color(t.dim);
          if (pane) line.child(div().child("from")).child(link(`from-${c.key}`, c.from, () => run("pane.focus", { terminal: pane.address })));
          else if (c.from) line.child(div().child(`from ${c.from}`));
          return line.child(div().child([`${c.from ? " · " : ""}to ${to}`, several && c.box.name].filter(Boolean).join("  ·  ")));
        })())
        .when(Boolean(c.detail), (el) => el.child(div().whitespace_normal().text_size(12.5).text_color(t.muted).child(c.detail)));
      if (c.images.length) {
        this.copyShots(c, cx);
        rail.child(h_flex().gap(8).flex_wrap().children(c.images.map((_img, i, imgs) => thumb(c, i, 124, 150, false, false, imgs.map((_x, j) => ({ c, i: j })), i))));
      }
      if (!isOpen || this.mode === "view") {
        rail.child(v_flex().p(10).gap(4).rounded(8).bg(t.background).border_1().border_color(t.input)
          .child(isOpen ? (() => {
            const d = this.draftTo(c);
            return h_flex().gap(4).text_size(10.5).text_color(t.dim).child(div().child(`Draft → ${d.label}`))
              .when(Boolean(d.warn), (el) => el.child(div().text_color(t.working).child(`: ${d.warn}`)));
          })() : div().text_size(10.5).text_color(t.dim).child(`Last draft → ${to}`))
          .child(div().whitespace_normal().text_size(12.5).text_color(t.foreground).child(c.draft || "(no draft: Edit to write one)")));
        if (isOpen) {
          rail.child(h_flex().gap(6).flex_wrap()
            .child(button("in-send", "Send", true, (cx) => this.act(c, "send", cx), "↵"))
            .child(button("in-edit", "Edit", false, () => this.startEdit(c, "edit")))
            .child(button("in-comment", "Comment", false, () => this.startEdit(c, "comment")))
            .child(button("in-done", "Done", false, (cx) => this.closeLater(c, "done", cx)))
            .child(button("in-drop", "Drop", false, (cx) => this.closeLater(c, "dropped", cx))));
        } else if (c.log.length) {
          rail.child(div().whitespace_normal().text_size(11).text_color(t.dim).child(c.log.at(-1)));
        }
      } else {
        const editing = this.mode === "edit";
        rail.child(div().text_size(10.5).text_color(t.dim).child(editing ? `Edit, then send → ${to}` : `Comment for the lead (it redrafts; nothing is sent to ${to} as is)`))
          .child(Textarea.new(this.text).px(10).py(8).rounded(8).border_1().border_color(t.accent).bg(t.background).text_size(12.5).text_color(t.foreground))
          .child(h_flex().gap(6)
            .child(button("in-go", editing ? "Send edited" : "Send comment", true, (cx) => this.act(c, editing ? "edited" : "comment", cx), "⌘↵"))
            .child(button("in-cancel", "Cancel", false, () => { this.mode = "view"; this.error = ""; this.handle.focus(); }, "esc")));
      }
      return rail.when(Boolean(this.error), (el) => el.child(div().text_size(11.5).text_color(t.blocked).child(this.error)))
        .when(this.busy, (el) => el.child(div().text_size(11.5).text_color(t.dim).child("sending…")));
    };
    const item = (c) => c.key === sel?.key ? v_flex().child(row(c)).child(unfolded(c)) : row(c);

    // Images tab: each card's pictures under its title; open and waiting cards first, resolved ones folded.
    const pictured = (list) => list.filter((c) => c.images.length);
    const imgActive = pictured([...open, ...waiting]);
    const imgResolved = pictured(resolved);
    const imgShown = [...imgActive, ...(this.folded.imgResolved ? [] : imgResolved)];
    const walk = imgShown.flatMap((c) => c.images.map((_img, i) => ({ c, i }))); // what ←/→ walk in the viewer
    const nImages = imgActive.reduce((n, c) => n + c.images.length, 0); // Resolved counts its own, folded
    const setTab = (tab) => { this.tab = tab; try { localStorage.setItem(TAB_KEY, tab); } catch {} };
    const imageGroup = (c) => {
      if (this.tab === "images") this.copyShots(c, cx);
      const start = walk.findIndex((w) => w.c.key === c.key);
      return v_flex().pt(6).pb(8).gap(8)
        .child(h_flex().id(`img-head-${c.key}`).px(8).py(4).gap(8).items_start().rounded(8).cursor_pointer()
          .hover((s) => s.bg(t.hover))
          .on_click((_e, cx) => { setTab("cards"); this.pick(c); this.handle.focus(); cx.notify(); })
          .child(mark(this.pending.has(c.key) ? this.pending.get(c.key).kind : c.status))
          .child(v_flex().flex_1().min_w(0).gap(1)
            .child(div().whitespace_normal().text_size(13).text_color(c.status === "open" ? t.foreground : t.muted).child(c.title))
            .child(div().truncate().text_size(11).text_color(t.dim).child([c.id, statusWord[c.status], ago(cardTime(c), now), several ? c.box.name : ""].filter(Boolean).join(" · ")))))
        .child(h_flex().px(8).gap(10).flex_wrap()
          .children(c.images.map((_img, i) => thumb(c, i, 176, 120, unread(c), false, walk, start + i))));
    };

    const paneRow = (x) => {
      const st = x.status === "error" ? "blocked" : x.status === "done" ? "idle" : x.status;
      const asks = open.filter((c) => c.from === x.name && c.box.machine === machineOf(x.address) && c.box.folder === this.repoOf(x));
      const sub = [x.labels.branch, x.status, ago(since.get(x.address) ?? null, now)].filter(Boolean).join(" · ");
      return h_flex().id(`pane-${x.address}`).px(8).py(6).gap(8).items_start().rounded(8).cursor_pointer()
        .hover((s) => s.bg(t.hover)).on_click(() => run("pane.focus", { terminal: x.address }))
        .child(mark(st))
        .child(v_flex().flex_1().min_w(0).gap(1)
          .child(div().truncate().text_size(13.5).text_color(st === "idle" ? t.muted : t.foreground).child(x.name || x.address))
          .child(div().truncate().text_size(11).text_color(t.dim).child(sub))
          .children(asks.map((c) => h_flex().id(`ask-${x.address}-${c.key}`).gap(5).items_center().cursor_pointer()
            .text_size(11.5).text_color(t.blocked).hover((s) => s.underline())
            .on_click((_e, cx) => { this.pick(c); this.handle.focus(); cx.stop_propagation(); cx.notify(); })
            .child(div().flex_none().child(c.id))
            .child(div().min_w(0).truncate().child(`needs you: ${c.title}`)))))
        .when(asks.length > 0, (el) => el.child(div().w(10).h(20).flex_none().flex().items_center().justify_center()
          .child(div().size(6).rounded(3).bg(t.blocked))));
    };

    const searchBox = h_flex().id("inbox-search").h(32).px(10).gap(8).items_center().rounded(8).cursor_text()
      .border_1().border_color(this.searching ? t.accent : t.border).bg(t.background)
      .on_mouse_down("left", (_e, cx) => { this.search.focus(); cx.stop_propagation(); })
      .child(svg(ICON("search")).size(14).text_color(t.dim))
      .child(Input.new(this.search).flex_1().h_full().text_size(12.8).text_color(t.foreground))
      .when(Boolean(this.query), (el) => el.child(div().id("search-clear").cursor_pointer().text_color(t.dim).hover((s) => s.text_color(t.foreground))
        .on_mouse_down("left", (_e, cx) => { this.search.set_value(""); this.query = ""; cx.stop_propagation(); cx.notify(); })
        .child(svg(ICON("x")).size(13))));

    // Like Claude's Threads / Context: the shown tab raised, the other plain text.
    const tabButton = (tab, label, count) => h_flex().id(`tab-${tab}`).h(28).px(10).gap(6).items_center().rounded(7).cursor_pointer()
      .text_size(12.5).text_color(this.tab === tab ? t.foreground : t.dim)
      .when(this.tab === tab, (el) => el.bg(t.raised).border_1().border_color(t.border))
      .hover((s) => s.text_color(t.foreground))
      .on_click((_e, cx) => { setTab(tab); this.mode = "view"; this.handle.focus(); cx.notify(); })
      .child(div().child(label))
      .when(count > 0, (el) => el.child(div().text_size(11).text_color(tab === "cards" && open.length ? t.blocked : t.dim).child(String(count))));
    const tabs = h_flex().gap(4).items_center()
      .child(tabButton("cards", "Cards", open.length))
      .child(tabButton("images", "Images", nImages));

    const body = v_flex().id("inbox-body").flex_1().min_h(0).px(8).pb(12).overflow_y_scrollbar();
    if (this.boxes.length === 0) {
      body.child(div().p(8).pt(14).whitespace_normal().text_size(12.5).text_color(t.dim)
        .child(!this.loaded ? "Loading…" : "No terminal here is in a repo that uses the harness. A lead writes its cards to .runs/inbox.md."));
    } else if (this.tab === "images") {
      if (!imgActive.length && !imgResolved.length) {
        body.child(div().px(8).pt(14).text_size(12.5).text_color(t.dim).child(this.query ? "No card with images matches." : "No card has images."));
      }
      body.children(imgActive.map(imageGroup));
      if (imgResolved.length) {
        body.child(group("imgResolved", "Resolved", imgResolved.length));
        if (!this.folded.imgResolved) body.children(imgResolved.map(imageGroup));
      }
    } else {
      body.child(group("open", "Needs you", open.length));
      if (!this.folded.open) {
        if (open.length === 0) body.child(div().px(8).py(4).text_size(12.5).text_color(t.dim).child(this.query ? "No open card matches." : "Nothing needs you."));
        body.children(open.map(item));
      }
      if (waiting.length) {
        body.child(group("waiting", "Waiting", waiting.length));
        if (!this.folded.waiting) body.children(waiting.map(item));
      }
      if (panes.length) {
        body.child(group("panes", "Panes", panes.length));
        if (!this.folded.panes) body.children(panes.map(paneRow));
      }
      if (resolved.length) {
        body.child(group("resolved", "Resolved", resolved.length));
        if (!this.folded.resolved) body.children(resolved.map(item));
      }
      // Open while nothing needs you or waits, folded otherwise, until you fold or open it yourself.
      if (!this.query) {
        const folded = this.folded.repos ?? (open.length + waiting.length > 0);
        body.child(group("repos", "Repos", this.boxes.length, folded));
        if (!folded) {
          body.children(this.boxes.map(repoRow));
          if (this.outside) body.child(div().px(8).pt(6).whitespace_normal().text_size(12).text_color(t.dim)
            .child(`${this.outside} terminal${this.outside === 1 ? " is" : "s are"} in folders without the harness.`));
        }
      }
    }

    // bare: inside a layout panel (the side panel), the layout's surface shows through.
    return v_flex().id("inbox").track_focus(this.handle).size_full().min_h(0).when(!props()?.bare, (el) => el.bg(t.surface)).text_color(t.foreground)
      .on_key_down((e, cx) => this.key(e, all, open, cx))
      .on_click((_e, cx) => { if (this.mode === "view" && !this.searching) this.handle.focus(); cx.notify(); })
      .child(v_flex().px(10).pt(props()?.bare ? 8 : 12).pb(4).gap(8).child(tabs).child(searchBox))
      .child(body)
      // Done / Drop waiting out Undo, newest first: outside the tabs, groups and search, so it never hides.
      .when(this.pending.size > 0, (el) => el.child(v_flex().px(10).py(6).gap(4).border_t_1().border_color(t.border)
        .children([...this.pending].sort((a, b) => b[1].token - a[1].token).map(([key, p]) =>
          h_flex().id(`undo-${key}`).gap(8).items_center()
            .child(mark(p.kind))
            .child(div().flex_1().min_w(0).truncate().text_size(12.5).text_color(t.muted).child(`${p.card.id} ${p.card.title}`))
            .child(div().flex_none().text_size(11.5).text_color(t.dim).child(p.kind === "done" ? "Done" : "Dropped"))
            .child(button(`undo-btn-${key}`, "Undo", false, () => this.undo(key), key === this.newestPending() ? "u" : ""))))));
  }
}
