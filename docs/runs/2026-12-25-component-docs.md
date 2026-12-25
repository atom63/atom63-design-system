# Component docs pages for designers (2026-12-25)

YZ asked for more agents working in parallel ("多开几个subahent迭代"). This track took the "Designer docs" item of
[`plan-2026-12-review.md`](../design-system/plan-2026-12-review.md): one page per component, generated from its spec,
with why, when and when not, anatomy, states and one crafted demo. Every page existed, but many had plain demos,
anatomy as text, states as text and one sentence for when.

## Outcome

| Pull request | Result |
| --- | --- |
| #1026 | Every component page draws a demo, an anatomy with numbered pins and each state, forced through the binding's own selectors. A docs unit test and `docs-visual` fail for a part or state left out. |
| #1027 | 13 component bugs the drawings showed: icon and spinner sizes, a SegmentedControl plate under zoom, a PageTitle that never collapsed in its own scroller, and others listed in its changeset |
| This one | Each spec says `when`, `whenNot` (a case and what to use there) and `guidance`. The page, its Markdown twin, `atom63 component` and `ds:new` read them. |

## YZ's decisions

None new. The work follows the first audience in `DECISIONS.md`: "设计师 看到why and how，看到这个组件很漂亮很craft".

## Gotchas worth keeping

- An unlayered `<style>` inside a component beats every utility and every recipe. Put its rules in
  `@layer components` with `:where()`.
- A textarea's `scrollHeight` includes its placeholder. A "does the text wrap" check needs an empty-value case; the
  reviewer found this one, not the tests.
- Rects from `getBoundingClientRect` are in screen pixels and `scrollLeft` is in layout pixels. They differ under CSS
  zoom and inside a surface that scales as it opens.
- The docs dev server keeps the plugin code it started with, so a change to the usage data's shape gives a blank page
  until it restarts.
- Golden-cell tests time out at about 15 s when several browser suites run at once. Run a failing file alone before
  reading it as a failure.

## Open

- The wording of `when`, `whenNot` and `guidance` for all 160 specs is the agents', reviewed by another agent, not by YZ.
- 61 specs outside the catalog (MDX blocks, widgets, inform, media, page layout) have this advice in
  `component-usage.json`, but no page of their own shows it; their pattern pages could.
- An Alert's action does not wrap in a narrow column.
- A few specs say something the component does not draw: the ChatApproval denied icon, FileDropzone's dragging state,
  Resizable's hover, Frame's border states, Spot's "square".
- `DateRange` is not exported from `@atom63/ui-react/calendar`, and Button overwrites a `data-slot` passed to it.
