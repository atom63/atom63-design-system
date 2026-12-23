// What run-herdr-ui changes in Herdr's own files, as pure functions (patch.test.mjs checks them):
//   - tabsSource: Herdr's sheet-tabs (the Files / Changes buttons over the side panel), cloned as inbox-tabs,
//     gets an Inbox button with a badge (shared "inbox.open", set by lead-inbox).
//   - sideSource: Herdr's sheet-side (the sidebar), cloned as inbox-side: an agent whose row would read as its
//     tab's number ("1") shows its pane's name instead, when the pane has one (pane.rename).
//   - layoutWithInbox: a clone of the main layout gets an "inbox" block in its side panel stack and uses
//     inbox-tabs for its tab bar and inbox-side for its sidebar.
// Every edit replaces one exact passage that must appear exactly once. When Herdr changes that file, the passage
// is gone and the edit throws, naming it, instead of guessing.

export const MARK = "// lead-harness: Inbox panel button (run-herdr-ui).";

const TAB_EDITS = [
  {
    what: "the enabled panels",
    find: 'const enabled = shared("workspace.panels") ?? ["files", "changes"];',
    put: `${MARK}
    const enabled = [...(shared("workspace.panels") ?? ["files", "changes"]).filter(p => p !== "inbox"), "inbox"];
    const needYou = shared("inbox.open") ?? 0;`,
  },
  {
    what: "the panel label widths",
    find: 'const panelWidths = (enabled.includes("files") ? 64 : 0) + (enabled.includes("changes") ? 86 : 0);',
    put: 'const panelWidths = (enabled.includes("files") ? 64 : 0) + (enabled.includes("changes") ? 86 : 0) + 76 + (needYou ? 22 : 0);',
  },
  {
    what: "the panel icon widths",
    find: 'const iconWidths = enabled.filter(panel => panel === "files" || panel === "changes").length * 32;',
    put: 'const iconWidths = enabled.filter(panel => panel === "files" || panel === "changes" || panel === "inbox").length * 32;',
  },
  {
    what: "the panel button's signature",
    find: "const panelButton = (id, label, icon) => {",
    put: "const panelButton = (id, label, icon, badge = 0) => {",
  },
  {
    what: "the panel button's last line",
    find: ".child(svg(icon).size(14)).when(panelLabels, el => el.child(label));",
    put: `.child(svg(icon).size(14)).when(panelLabels, el => el.child(label))
        .when(badge > 0, el => el.child(div().min_w(16).h(16).px(4).rounded(8).bg(t.blocked).text_color(t.solid_foreground)
          .text_size(10.5).font_semibold().flex().items_center().justify_center().child(String(badge))));`,
  },
  {
    what: "the Changes button",
    find: '.when(panelIcons && enabled.includes("changes"), el => el.child(panelButton("changes", "Changes", "mods/changes/changes.svg")))',
    put: `.when(panelIcons && enabled.includes("changes"), el => el.child(panelButton("changes", "Changes", "mods/changes/changes.svg")))
        .when(panelIcons, el => el.child(panelButton("inbox", "Inbox", "mods/lead-inbox/inbox.svg", needYou)))`,
  },
];

export const SIDE_MARK = "// lead-harness: pane names in the Agents list (run-herdr-ui).";

const SIDE_EDITS = [
  {
    what: "agent row label",
    find: 'const label = tab ? ((tab.name === program || !tab.named || many) && telling ? live : tab.name) : a.title || a.program?.name || "";',
    put: `const shownLabel = tab ? ((tab.name === program || !tab.named || many) && telling ? live : tab.name) : a.title || a.program?.name || "";
    ${SIDE_MARK}
    const label = /^\\d+$/.test(shownLabel) && a.pane_name ? a.pane_name : shownLabel;`,
  },
];

const count = (s, part) => s.split(part).length - 1;

function applyEdits(src, mark, edits, where) {
  if (src.includes(mark)) return src;
  let out = src;
  for (const e of edits) {
    const n = count(out, e.find);
    if (n !== 1) throw new Error(`the ${where}'s ${e.what} isn't where it was (found ${n}x): this Herdr version needs a new patch`);
    out = out.replace(e.find, () => e.put);
  }
  return out;
}

// The tab bar with the Inbox button. Already patched: returned as it is.
export function tabsSource(src) {
  return applyEdits(src, MARK, TAB_EDITS, "tab bar");
}

// The sidebar's agents.js with pane names. Already patched: returned as it is.
export function sideSource(src) {
  return applyEdits(src, SIDE_MARK, SIDE_EDITS, "sidebar");
}

function nodes(n, visit) {
  if (Array.isArray(n)) n.forEach((c) => nodes(c, visit));
  else if (n && typeof n === "object") {
    visit(n);
    Object.values(n).forEach((c) => nodes(c, visit));
  }
}

// The layout object with an inbox panel, inbox-tabs and inbox-side; { layout, changed }. Throws if the layout
// has no side panel stack (id "panel-body"), no tab bar or no sidebar block.
export function layoutWithInbox(layout, tabsMod = "inbox-tabs", sideMod = "inbox-side") {
  const copy = structuredClone(layout);
  let changed = false;
  let stacks = 0;
  let tabs = 0;
  let sides = 0;
  nodes(copy, (n) => {
    const c = n.content;
    if (c && typeof c === "object" && (c.mod === "sheet-tabs" || c.mod === tabsMod)) {
      tabs++;
      if (c.mod !== tabsMod) { c.mod = tabsMod; changed = true; }
    }
    if (c && typeof c === "object" && (c.mod === "sheet-side" || c.mod === sideMod)) {
      sides++;
      if (c.mod !== sideMod) { c.mod = sideMod; changed = true; }
    }
    if (n.id === "panel-body" && Array.isArray(n.children)) {
      stacks++;
      if (!n.children.some((k) => k.id === "inbox")) {
        n.children.push({ id: "inbox", type: "block", content: { mod: "lead-inbox", props: { bare: true } } });
        changed = true;
      }
    }
  });
  if (stacks !== 1) throw new Error(`the layout has ${stacks} side panel stacks (id "panel-body"), not 1`);
  if (tabs !== 1) throw new Error(`the layout has ${tabs} tab bars (mod sheet-tabs), not 1`);
  if (sides < 1) throw new Error("the layout has no sidebar (mod sheet-side)");
  return { layout: copy, changed };
}
