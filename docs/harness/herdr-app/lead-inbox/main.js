// Inbox: what the lead needs from you, one card each, with the message it drafted to send back.
// Send it as it is, edit it first, or comment so the lead redrafts; Done (you handled it) and Drop close it.
// Reads <main checkout>/<HARNESS_RUNS>/inbox.md for each repo a live terminal here is in (inbox.js has the format),
// writes back only the card's status and a log line, then tells the recipient with `hc send` ("User: [id] …").
// Keys with the panel focused: ↑/↓ pick, enter or s send, e edit, c comment, d done, x drop; in a text box,
// cmd+enter sends and esc cancels. Live panes of a run (terminals labelled run=) are listed underneath.
// A card's `images:` show as thumbnails; one opens a viewer window (←/→, Open in the system viewer). Herdr draws
// images only from its own folder, so each is copied to <app home>/cache/lead-inbox/<content hash>.<ext> first:
// a new shot is a new name, so a changed file never shows stale.

import { View, div, image } from "gpui-kit";
import * as fs from "fs/promises";
import { v_flex, h_flex, TextareaState, Textarea } from "gpui-base";
import { terminals, run, hc, exec, theme, props, settings, shared, setShared, readTextFile, writeTextFile, watchFolder, notify, checking, openOverlay, closeOverlay, appHome, home, window } from "herdr";
import { parse, transition, message, recipient, counts, imagePath, imageSize, fitInside } from "./inbox.js";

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
    // Opened as the image viewer: props { viewer: { title, items: [{ rel, abs, label }], index } }.
    if (props()?.viewer) {
      this.viewer = props().viewer;
      this.at = this.viewer.index ?? 0;
      if (!checking()) this.handle.focus();
      return;
    }
    this.shots = new Map(); // "<repo>::<path>" -> { rel, abs, label } or { error }
    this.copying = new Set();
    this.boxes = []; // { folder, name, dir, path, text, inbox }
    this.picked = null; // "<path>#<id>"
    this.mode = "view"; // view | edit | comment
    this.busy = false;
    this.error = "";
    this.watching = new Map(); // dir -> FolderWatch
    this.mainOf = new Map(); // terminal cwd -> its repo's main checkout, or null
    this.text = TextareaState.new({ rows: 4 });
    this.text.set_auto_grow(3, 10);
    if (checking()) return;
    this.reload(cx);
    cx.timer.every(15000, (cx) => this.reload(cx)); // spaces come and go; the watches cover file changes
  }

  async close() {
    for (const w of this.watching?.values() ?? []) w.cancel();
  }

  // Copy a card's images into Herdr's folder (once per content) so image() can draw them.
  copyShots(card, cx) {
    for (const img of card.images) {
      const key = `${card.box.folder}::${img.path}`;
      if (this.shots.has(key) || this.copying.has(key)) continue;
      this.copying.add(key);
      cx.spawn(async (cx) => {
        const abs = imagePath(img.path, card.box.folder, home());
        try {
          const bytes = await fs.readFile(abs);
          const ext = (/\.([A-Za-z0-9]+)$/.exec(abs)?.[1] ?? "png").toLowerCase();
          const rel = `cache/lead-inbox/${contentHash(bytes)}.${ext}`;
          const dest = `${appHome()}/${rel}`;
          if (!(await fs.exists(dest))) {
            await fs.mkdir(`${appHome()}/cache/lead-inbox`, { recursive: true });
            await fs.writeFile(dest, bytes);
          }
          this.shots.set(key, { rel, abs, label: img.label, size: imageSize(bytes) });
        } catch {
          this.shots.set(key, { error: `can't read ${img.path}`, abs, label: img.label });
        }
        this.copying.delete(key);
        cx.notify();
      });
    }
  }

  openViewer(card, index) {
    const items = card.images.map((img) => this.shots.get(`${card.box.folder}::${img.path}`)).filter((s) => s?.rel);
    if (!items.length) return;
    openOverlay({ mod: "lead-inbox", kind: "window", key: "lead-inbox-viewer", width: 0.8, height: 0.85,
      props: { viewer: { title: `${card.id} ${card.title}`, items, index: Math.min(index, items.length - 1) } } });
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
          .child(div().truncate().text_size(13).font_semibold().child(this.viewer.title))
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
    cx.spawn(async (cx) => {
      // The repos the live terminals on this computer are in, by their main checkout (a pane's worktree counts).
      const cwds = [...new Set(terminals().filter((x) => x.state === "live" && x.cwd && !x.address.includes("/")).map((x) => x.cwd))];
      const mains = new Set();
      for (const cwd of cwds) {
        if (!this.mainOf.has(cwd)) {
          const r = await exec("git", ["-C", cwd, "worktree", "list", "--porcelain"], { timeout: 5000 }).catch(() => null);
          this.mainOf.set(cwd, r?.code === 0 ? (/^worktree (.+)$/m.exec(r.stdout)?.[1] ?? null) : null);
        }
        if (this.mainOf.get(cwd)) mains.add(this.mainOf.get(cwd));
      }
      const boxes = [];
      for (const folder of [...mains].sort()) {
        const name = folder.split("/").pop();
        const conf = await readTextFile(`${folder}/.harness.conf`).catch(() => null);
        if (conf === null) continue; // not a repo that uses the kit
        const runs = /^HARNESS_RUNS=["']?([^"'\n]+)["']?\s*$/m.exec(conf)?.[1] ?? ".runs";
        const dir = runs.startsWith("/") ? runs : `${folder}/${runs}`;
        const path = `${dir}/inbox.md`;
        const text = await readTextFile(path).catch(() => null);
        boxes.push({ folder, name, dir, path, text, inbox: parse(text) });
        this.watch(dir, cx);
      }
      this.boxes = boxes;
      // The tab bar's Inbox badge (inbox-tabs) reads this.
      const open = boxes.reduce((n, b) => n + counts(b.inbox).open, 0);
      if (shared("inbox.open") !== open) setShared("inbox.open", open);
      cx.notify();
    });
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

  cards() {
    return this.boxes.flatMap((b) => b.inbox.cards.map((c) => ({ ...c, box: b, key: `${b.path}#${c.id}` })));
  }

  selected(open) {
    return open.find((c) => c.key === this.picked) ?? open[0] ?? null;
  }

  pick(card) {
    if (this.picked === card?.key) return;
    this.picked = card?.key ?? null;
    this.mode = "view";
    this.error = "";
  }

  move(open, step) {
    if (!open.length) return;
    const i = Math.max(0, open.findIndex((c) => c.key === this.selected(open)?.key));
    this.pick(open[(i + step + open.length) % open.length]);
  }

  startEdit(card, mode) {
    this.mode = mode;
    this.text.set_value(mode === "edit" ? card.draft : "");
    this.text.focus();
  }

  // Write the card's new status first (so a second press can't send twice), then tell the recipient.
  act(card, kind, cx) {
    if (this.busy) return;
    const box = card.box;
    const to = recipient(box.inbox, card);
    const typed = this.text.value().trim();
    const body = kind === "send" ? card.draft : kind === "edited" ? typed : kind === "comment" ? typed : DONE_NOTE[kind];
    if (!body) { this.error = kind === "comment" ? "Write a comment first." : "Nothing to send."; cx.notify(); return; }
    if (!to) { this.error = "inbox.md has no lead: line, so there's no one to send to."; cx.notify(); return; }
    const target = terminals().find((t) => t.address === to || t.name === to);
    if (!target || target.state !== "live") { this.error = `${to} isn't running.`; cx.notify(); return; }
    if (target.status === "blocked") { this.error = `${to} is on a dialog: answer it there first.`; cx.notify(); return; }
    const status = { send: "sent", edited: "sent", comment: "revise", done: "done", dropped: "dropped" }[kind];
    const log = `${stamp()} user ${kind === "comment" ? "commented" : kind === "edited" ? "sent (edited)" : kind === "send" ? "sent" : kind}: ${body}`;
    const text = message(card, kind === "comment" ? "comment" : "send", body);
    this.busy = true;
    this.error = "";
    cx.notify();
    cx.spawn(async (cx) => {
      try {
        // Only from the state you saw: a second press, another view or a lead edit in between stops here.
        await this.write(box.path, card.id, { from: card.status, draft: card.draft, recipient: to }, status, log);
        let r;
        try { r = await hc(["send", target.address, text]); } catch (e) { r = { code: -1, stdout: "", stderr: String(e?.message ?? e) }; }
        if (r.code !== 0) {
          // Undo only our own step: if the lead changed the card meanwhile, leave its change.
          const reopened = await this.write(box.path, card.id, { from: status, lastLog: log }, card.status, `${stamp()} send to ${to} failed, reopened`)
            .then(() => true, () => false);
          const why = (r.stderr || r.stdout || `hc send exited ${r.code}`).trim();
          throw new Error(`not sent to ${to}: ${why}${reopened ? "" : ` (the card changed meanwhile, so it was left as it is: check ${card.id})`}`);
        }
        this.mode = "view";
        this.text.set_value("");
        notify({ title: kind === "comment" ? `Comment sent to ${to}` : `${card.id} ${status}`, body: text, timeout: 2500 });
      } catch (e) {
        this.error = String(e?.message ?? e);
      }
      this.busy = false;
      this.reload(cx);
    });
  }

  // Compare-and-swap against the file as it is now, re-checking the card each time; one retry if the file changed
  // between the read and the write. A card that changed (CardChanged) isn't retried.
  async write(path, id, expect, status, log) {
    for (let attempt = 0; ; attempt++) {
      const now = await readTextFile(path);
      if (now === null) throw new Error(`${path} is gone`);
      const next = transition(now, id, expect, status, log);
      try {
        return await writeTextFile(path, next, now);
      } catch (e) {
        if (attempt >= 1) throw e;
      }
    }
  }

  key(e, open, cx) {
    const card = this.selected(open);
    const k = e.key;
    if (this.mode !== "view") {
      if (k === "escape") { this.mode = "view"; this.text.blur(); this.handle.focus(); }
      else if (k === "enter" && e.modifiers.platform && card) this.act(card, this.mode === "edit" ? "edited" : "comment", cx);
      else return;
    } else if (k === "down") this.move(open, 1);
    else if (k === "up") this.move(open, -1);
    else if (!card) return;
    else if (k === "enter" || k === "s") this.act(card, "send", cx);
    else if (k === "e") this.startEdit(card, "edit");
    else if (k === "c") this.startEdit(card, "comment");
    else if (k === "d") this.act(card, "done", cx);
    else if (k === "x") this.act(card, "dropped", cx);
    else return;
    cx.stop_propagation();
    cx.notify();
  }

  render(cx) {
    if (this.viewer) return this.renderViewer();
    const t = theme();
    const all = this.cards();
    const open = all.filter((c) => c.status === "open");
    const waiting = all.filter((c) => c.status === "revise" || c.status === "sent");
    const sel = this.selected(open);
    const n = this.boxes.reduce((a, b) => { const c = counts(b.inbox); return { open: a.open + c.open, waiting: a.waiting + c.waiting }; }, { open: 0, waiting: 0 });
    const panes = terminals().filter((x) => x.state === "live" && x.labels?.run);
    const several = this.boxes.filter((b) => b.inbox.cards.length > 0).length > 1; // name the repo only when it tells cards apart

    const chip = (text, color) => div().px(6).py(1).rounded(5).border_1().border_color(t.border).text_size(11).text_color(color ?? t.dim).child(text);
    const button = (id, text, primary, action, hint) => h_flex().id(id).h(28).px(10).gap(6).items_center().rounded(7).cursor_pointer()
      .border_1().border_color(primary ? t.solid : t.input).bg(primary ? t.solid : t.raised)
      .text_color(primary ? t.solid_foreground : t.foreground).text_size(12).font_medium()
      .hover((s) => s.opacity(0.88)).on_click((_e, cx) => { action(cx); cx.notify(); })
      .child(text).when(Boolean(hint), (el) => el.child(div().text_size(10.5).opacity(0.6).child(hint)));
    const section = (label, count) => h_flex().pt(14).pb(6).gap(6).items_center()
      .child(div().text_size(11).font_semibold().text_color(t.dim).child(label.toUpperCase()))
      .child(div().text_size(11).text_color(t.dim).child(String(count)));
    const line = (c, dim) => h_flex().id(`row-${c.key}`).h(30).px(8).gap(8).items_center().rounded(7).cursor_pointer()
      .hover((s) => s.bg(t.hover)).on_click((_e, cx) => { this.pick(c); this.handle.focus(); cx.notify(); })
      .child(div().size(7).rounded(4).bg(dim ? t.idle : t.blocked))
      .child(div().flex_1().min_w(0).truncate().text_size(12.5).text_color(dim ? t.muted : t.foreground).child(c.title))
      .child(div().text_size(11).text_color(t.dim).child([c.id, c.status === "revise" ? "redrafting" : dim ? "sent" : "", several ? c.box.name : ""].filter(Boolean).join(" · ")));

    const expanded = (c) => {
      const to = c.to === "lead" ? "lead" : c.to;
      const box = v_flex().mt(4).p(12).gap(8).rounded(10).bg(t.raised).border_1().border_color(t.border)
        .child(h_flex().gap(8).items_start()
          .child(div().flex_1().text_size(13.5).font_semibold().text_color(t.foreground).child(c.title))
          .child(chip(c.id)))
        .child(h_flex().gap(6).children([c.from && chip(`from ${c.from}`), chip(`to ${to}`), several && chip(c.box.name)].filter(Boolean)))
        .when(Boolean(c.detail), (el) => el.child(div().text_size(12).text_color(t.muted).child(c.detail)));
      if (c.images.length) {
        this.copyShots(c, cx);
        box.child(h_flex().gap(8).flex_wrap().children(c.images.map((img, i) => {
          const shot = this.shots.get(`${c.box.folder}::${img.path}`);
          return v_flex().id(`shot-${c.key}-${i}`).w(132).gap(4).cursor_pointer()
            .on_click((_e, cx) => { this.openViewer(c, i); cx.stop_propagation(); })
            .child(div().w(132).h(84).rounded(6).overflow_hidden().border_1().border_color(t.border).bg(t.background)
              .hover((s) => s.border_color(t.input))
              .child(shot?.rel ? image(shot.rel).size_full()
                : div().size_full().flex().items_center().justify_center().text_size(10.5).text_color(shot?.error ? t.blocked : t.dim)
                  .child(shot?.error ? "missing" : "…")))
            .child(div().truncate().text_size(10.5).text_color(shot?.error ? t.blocked : t.dim).child(shot?.error ?? img.label));
        })));
      }
      if (this.mode === "view") {
        box.child(v_flex().p(10).gap(4).rounded(8).bg(t.background).border_1().border_color(t.input)
          .child(div().text_size(10.5).text_color(t.dim).child(`DRAFT → ${to}`))
          .child(div().text_size(12.5).text_color(t.foreground).child(c.draft || "(no draft: Edit to write one)")))
          .child(h_flex().pt(2).gap(6).flex_wrap()
            .child(button("in-send", "Send", true, (cx) => this.act(c, "send", cx)))
            .child(button("in-edit", "Edit", false, () => this.startEdit(c, "edit")))
            .child(button("in-comment", "Comment", false, () => this.startEdit(c, "comment")))
            .child(button("in-done", "Done", false, (cx) => this.act(c, "done", cx)))
            .child(button("in-drop", "Drop", false, (cx) => this.act(c, "dropped", cx))));
      } else {
        const editing = this.mode === "edit";
        box.child(div().text_size(10.5).text_color(t.dim).child(editing ? `EDIT, THEN SEND → ${to}` : `COMMENT FOR THE LEAD (it redrafts; nothing is sent to ${to} as is)`))
          .child(Textarea.new(this.text).px(10).py(8).rounded(8).border_1().border_color(t.accent).bg(t.background).text_size(12.5).text_color(t.foreground))
          .child(h_flex().gap(6)
            .child(button("in-go", editing ? "Send edited" : "Send comment", true, (cx) => this.act(c, editing ? "edited" : "comment", cx), "⌘↵"))
            .child(button("in-cancel", "Cancel", false, () => { this.mode = "view"; this.handle.focus(); }, "esc")));
      }
      return box.when(Boolean(this.error), (el) => el.child(div().text_size(11.5).text_color(t.blocked).child(this.error)))
        .when(this.busy, (el) => el.child(div().text_size(11.5).text_color(t.dim).child("sending…")));
    };

    const statusDot = (s) => ({ working: t.working, blocked: t.blocked, done: t.done, idle: t.idle })[s] ?? t.unknown;
    const pane = (x) => h_flex().id(`pane-${x.address}`).h(28).px(8).gap(8).items_center().rounded(7).cursor_pointer()
      .hover((s) => s.bg(t.hover)).on_click(() => run("pane.focus", { terminal: x.address }))
      .child(div().size(7).rounded(4).bg(statusDot(x.status)))
      .child(div().flex_1().min_w(0).truncate().text_size(12.5).text_color(t.foreground).child(x.name || x.address))
      .child(div().text_size(11).text_color(t.dim).child([x.labels.branch, x.status].filter(Boolean).join(" · ")));

    const updated = this.boxes.find((b) => b.text !== null);
    // bare: inside a layout panel (the side panel), the layout's surface shows through.
    return v_flex().id("inbox").track_focus(this.handle).size_full().min_h(0).when(!props()?.bare, (el) => el.bg(t.surface)).text_color(t.foreground)
      .on_key_down((e, cx) => this.key(e, open, cx))
      .on_click((_e, cx) => { if (this.mode === "view") this.handle.focus(); cx.notify(); })
      .child(v_flex().px(14).pt(props()?.bare ? 8 : 12).pb(8).gap(4).border_b_1().border_color(t.border)
        .child(div().text_size(14).font_semibold().child("Inbox"))
        .child(h_flex().gap(12).text_size(11.5)
          .child(div().text_color(n.open ? t.blocked : t.dim).child(`${n.open} need you`))
          .child(div().text_color(t.dim).child(`${n.waiting} waiting on the lead`))
          .child(div().text_color(t.dim).child(`${panes.length} ${panes.length === 1 ? "pane" : "panes"}`))))
      .child(v_flex().id("inbox-body").flex_1().min_h(0).px(10).pb(10).overflow_y_scrollbar()
        .when(this.boxes.length === 0, (el) => el.child(div().p(8).pt(14).text_size(12).text_color(t.dim)
          .child("No terminal here is in a repo that uses the harness. A lead writes its cards to .runs/inbox.md.")))
        .when(this.boxes.length > 0, (el) => el
          .child(section("Needs you", open.length))
          .when(open.length === 0, (el) => el.child(div().px(8).text_size(12).text_color(t.dim).child("Nothing needs you.")))
          .children(open.map((c) => (c.key === sel?.key ? expanded(c) : line(c, false))))
          .when(waiting.length > 0, (el) => el.child(section("Waiting", waiting.length)).children(waiting.map((c) => line(c, true))))
          .when(panes.length > 0, (el) => el.child(section("Panes", panes.length)).children(panes.map(pane)))))
      .child(h_flex().px(14).py(6).border_t_1().border_color(t.border).text_size(10.5).text_color(t.dim)
        .child(div().flex_1().truncate().child(updated ? updated.path.replace(/^.*\/([^/]+\/[^/]+\/[^/]+)$/, "$1") : "inbox.md"))
        .child(div().child("↵ send · e edit · c comment · d done · x drop")));
  }
}
