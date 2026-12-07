// Message a session: pick an agent, type a line, Enter sends it there as "User: <line>"
// (hc send, so a pane files it under ## Steers, not as the lead). ↑/↓ pick, Esc leaves.
// An agent waiting on a dialog is never typed into: clicking it goes there instead.
// props: { terminal? } preselects that agent.

import { View, div } from "gpui-kit";
import { v_flex, h_flex, InputState, Input } from "gpui-base";
import { agents, panes, terminals, run, hc, theme, props, closeOverlay, notify, checking } from "herdr";

export default class Say extends View {
  init(_props, cx) {
    this.text = "";
    this.error = "";
    this.sending = false;
    this.picked = props()?.terminal ?? null;
    this.input = InputState.new({ placeholder: "Message…" });
    this.input.on("change", (_e, cx) => { this.text = this.input.value(); this.error = ""; cx.notify(); });
    this.input.on("submit", (_e, cx) => this.send(cx));
    this.input.focus();
    if (!checking()) cx.timer.after(600, () => this.input.focus());
    this.handle = cx.focus_handle();
  }

  // Agents shown in panes, then background agents (a lead's panes run with hc run --bg and have no pane).
  rows() {
    const byPane = Object.fromEntries(panes().map((p) => [p.pane, p]));
    const shown = agents().map((a) => ({
      ...a,
      name: a.pane_name || byPane[a.pane]?.name || a.title || a.address,
      where: [a.space_name, a.tab_name, byPane[a.pane]?.branch].filter(Boolean).join(" · "),
      background: false,
    }));
    const seen = new Set(shown.map((r) => r.address));
    const STATES = ["working", "blocked", "done", "idle"];
    const bg = terminals()
      .filter((x) => x.state === "live" && !seen.has(x.address) && STATES.includes(x.status))
      .map((x) => ({
        address: x.address,
        status: x.status,
        focused: false,
        name: x.name || x.address,
        where: ["background", x.labels?.branch ?? x.cwd?.split("/").pop()].filter(Boolean).join(" · "),
        background: true,
      }));
    return [...shown, ...bg];
  }

  // The picked row, else the first one not on a dialog and not the one you're in.
  target(rows) {
    const usable = rows.filter((r) => r.status !== "blocked");
    return rows.find((r) => r.address === this.picked) ?? usable.find((r) => !r.focused) ?? usable[0] ?? null;
  }

  move(step) {
    const rows = this.rows().filter((r) => r.status !== "blocked");
    if (!rows.length) return;
    const i = rows.findIndex((r) => r.address === this.target(this.rows())?.address);
    this.picked = rows[(i + step + rows.length) % rows.length].address;
  }

  close() {
    closeOverlay(props().overlay);
  }

  send(cx) {
    const to = this.target(this.rows());
    const msg = this.text.trim();
    if (!to || !msg || this.sending) return;
    if (to.status === "blocked") { this.error = `${to.name} is on a dialog: open it and answer it yourself.`; cx.notify(); return; }
    this.sending = true;
    cx.notify();
    cx.spawn(async (cx) => {
      // No --force: hc send refuses to type into a dialog, and waits for a person's unfinished draft.
      const r = await hc(["send", to.address, `User: ${msg}`]).catch((e) => ({ code: 1, stdout: "", stderr: String(e) }));
      this.sending = false;
      if (r.code === 0) {
        this.close();
        notify({ title: `Sent to ${to.name}`, body: msg, timeout: 3000 });
      } else {
        this.error = (r.stderr || r.stdout || `hc send exited ${r.code}`).trim();
        cx.notify();
      }
    });
  }

  render() {
    const t = theme();
    const rows = this.rows();
    const sel = this.target(rows);
    const dot = (s) => ({ working: t.working, blocked: t.blocked, done: t.done, idle: t.idle })[s] ?? t.unknown;
    const row = (r) => {
      const on = sel?.address === r.address;
      const blocked = r.status === "blocked";
      return h_flex().id(`say-${r.address}`).h(40).px(10).gap(10).items_center().rounded(8).cursor_pointer()
        .bg(on ? t.selected : t.popover).hover((s) => s.bg(on ? t.selected : t.hover))
        .on_click((_e, cx) => {
          if (blocked && !r.background) { this.close(); run("pane.focus", { terminal: r.address }); return; }
          if (blocked) { this.error = `${r.name} is on a dialog: in a shell, hc attach ${r.address} and answer it.`; cx.notify(); return; }
          this.picked = r.address; this.input.focus(); cx.notify();
        })
        .child(div().size(8).rounded(4).bg(dot(r.status)))
        .child(v_flex().flex_1().min_w(0)
          .child(h_flex().gap(6).items_center()
            .child(div().truncate().text_size(13).text_color(blocked ? t.muted : t.foreground).child(r.name))
            .when(r.focused, (el) => el.child(div().text_size(11).text_color(t.dim).child("here"))))
          .child(div().truncate().text_size(11.5).text_color(t.dim)
            .child(r.where)))
        .child(div().text_size(11.5).text_color(blocked ? t.blocked : t.dim)
          .child(blocked ? "on a dialog · open" : r.status));
    };
    return v_flex().id("say").track_focus(this.handle).w_full().min_h(0).p(18).gap(10).bg(t.popover).text_color(t.foreground)
      .on_key_down((e, cx) => {
        if (e.key === "escape") return this.close();
        if (e.key === "down") this.move(1);
        else if (e.key === "up") this.move(-1);
        else return;
        cx.stop_propagation();
        cx.notify();
      })
      .child(h_flex().items_center()
        .child(div().flex_1().text_size(15).font_semibold().child("Message a session"))
        .child(div().id("say-esc").px(6).py(2).rounded(5).text_size(11).text_color(t.dim).cursor_pointer()
          .hover((s) => s.bg(t.hover).text_color(t.foreground)).on_click(() => this.close()).child("Esc")))
      .child(rows.length
        ? v_flex().id("say-list").gap(2).max_h(320).overflow_y_scrollbar().children(rows.map(row))
        : div().py(12).text_size(12.5).text_color(t.dim).child("No agents running."))
      .child(h_flex().h(36).flex_none().px(10).gap(8).items_center().rounded(9).border_1().border_color(t.accent).bg(t.background)
        .child(div().text_size(12).text_color(t.dim).child(sel ? `to ${sel.name}` : "to —"))
        .child(Input.new(this.input).flex_1().h_full().text_size(12.8).text_color(t.foreground)))
      .child(h_flex().items_center()
        .child(div().flex_1().text_size(11.5).text_color(this.error ? t.blocked : t.dim)
          .child(this.error || "Arrives as “User: …”. ↑/↓ pick · Enter send"))
        .when(this.sending, (el) => el.child(div().text_size(11.5).text_color(t.dim).child("sending…"))));
  }
}
