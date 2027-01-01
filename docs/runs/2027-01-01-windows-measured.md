# The Windows theme against real Windows 11 (2027-01-01)

YZ asked to compare the Windows look with a real PC before visitors on Windows start on it, and then had no PC
(2026-12-30: 「现在没有pc电脑了」). The comparison was made on a cloud Windows 11 instead.

## How it was measured

A GitHub-hosted `windows-11-arm` runner (Windows 11 Enterprise 25H2, build 26200). A script read the sizes of File Explorer,
Settings and the taskbar from UI Automation and their grounds from the screen, in light and dark mode, and photographed OS63 in
Edge there. Sizes and colours were kept; no picture of Windows is in a repository.

## What it showed

- Already the same: the window ground (`#f3f3f3`, `#202020`), cards, status colours, corners. Segoe UI Variable and the blur of
  acrylic both render as meant in Edge on Windows.
- **The blue** was an older WinUI value. Windows draws `#0067c0` in light mode and `#4cc2ff` in dark mode. The theme now does.
- **File Explorer** lists its files on white, not on the window ground: `#ffffff`, and `#191919` in dark mode, which is darker than
  the window. No token said that, so there is a new public one, `--a63-surface-document`. In the other themes it is the page.
- **Secondary text** is `#5f5f5f` on Windows and `#4e4e4e` here, on purpose. The system keeps secondary text 1.3 times the contrast
  of tertiary text, and tertiary text at 4.5:1; Windows' own tertiary text does neither.

## Gotchas

- After a new `--a63-surface-*` token run `pnpm generate:design` too, not only `generate:tokens`: the per-theme JSON and the
  derivations come from it, and `derivations.browser.test.ts` fails in every theme until it has run.
- A surface token joins the contrast walk by its name; the list in `contrast-invariants` only names what is walked.

## Open

- OS63 takes the token and the sizes it measured (Settings rows, Explorer fields, taskbar search) after the next beta.
