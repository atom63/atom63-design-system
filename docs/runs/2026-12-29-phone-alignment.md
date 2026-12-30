# Alignment in a phone's windows, on OS63 (2026-12-29)

YZ asked for a visual check of OS63's windows on a phone: 「手机端的窗口要做vidual qa，opticsl align」. After the first
round YZ pinned the toolbar's buttons: 「这几个button的spacing around还是觉得怪」. YZ approved the beta and the OS63 launch
together with a tap on 「发 beta 并上线」.

## Outcome

- #1122: on a phone the ends of a window's toolbar keep the page's 16px margin, with the edge of a plate (macOS) or with
  the icon (themes without plates). Plates stand 12px apart, and 12px above the line under the bar. The Windows title is
  15px there. A colour slider keeps its thumb inside its column.
- Beta #1123: styles beta.60, ui-react beta.77, with #1116, #1122 and #1124. The yes is spent.
- atom63/os63#47: the beta, one 16px margin for everything in a phone window, and a check of it in `test:corners`.
- After the beta, in the next one: Retro and Terminal fill a tool's plate on a filled bar, so #1122 left theirs 44px tall
  and 4px apart. `--a63-window-phone-tools-height` makes them 32px on a phone, 12px apart. `atom63 optical` found them.
- The Toaster's `Themes` and `RichColors` stories are split by mode. Six themes in two modes were 72 toasts, which took
  WebKit 11 of the 15 seconds a test has, and ran out of time on #1123.

## Gotchas

- Room outside a group has to be larger than it looks inside it. The icons had 13px around them inside a plate, but the
  plates stood 8px apart and 4px above a line, so separate groups read as one strip.
- A thumb that is centred on its value hangs half its width outside the track at both ends. Pad the control by half the
  thumb and draw the band on a pseudo-element that runs back over the padding. Base UI's `thumbAlignment="edge"` hides
  the thumb until it is measured, which breaks every jsdom test that looks for a slider.
- `axes.visual.ts` read that padding as a gap that ignores density. It is an exception there, with its reason.
- Each theme that is added makes the stories that draw every theme slower. Look at their time in `cross-browser` then.
- `ci.yml` dispatched on the branch runs Firefox and WebKit before the merge.
- A merge to `main` during a release costs a second full CI. Ask for a hold on merges before marking the Version PR
  ready; this beta took two hours from the yes.
- Marking a draft ready right after a push can let the draft's skipped run cancel the real one, in a workflow with
  `cancel-in-progress`. The pull request then reads as clean with nothing tested: rerun the cancelled run.

## Open

- Not checked: Safari on a real iPhone, a screen reader.
