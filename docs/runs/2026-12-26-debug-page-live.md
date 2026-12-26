# Debug page live, and labels that keep their descenders

**Outcome.** The Debug page of atom63.io and OS63 works in production, loaded on demand (atom63-vite #701). The names in the
appearance panel and the value in a Select show their descenders whole (this pull request).

**YZ's decision (2026-12-26).** 「线上也要能用，普通访客看到无所谓的」: the Debug page ships to every visitor, with no hidden entry.

## What broke

- A label with `line-height: 1` and `overflow: hidden` loses the tail of a g or a p. It showed in the serif face as a cut "Light"
  in the live panel. Badge had the fix already: padding that lets the clip box reach past the line, and a negative margin that takes
  the room back, so nothing changes size. VisualChoiceControl and Select now do the same.
- `fit.browser.test.tsx` looked only at width. It now measures the descenders of the drawn text against the box that cuts them,
  in every theme and in a sans, a serif and a mono face. Give a new part that truncates its text a row there.

## Open

- The apps get the label fix with the next beta.
