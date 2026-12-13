/**
 * The test cases of the transitions the component specs write down (ADR 0010, Phase 5), without a
 * renderer: what every renderer runs to prove its components behave as the specs say. A
 * transition (schema/component.schema.json, `behavior.<name>.transitions`) gives one case per state
 * it applies in (`from`, or the component's base state, the last in its precedence) and one per
 * state that blocks it (`blockedBy`).
 *
 * A case starts the component in `state`, then gives it the input `on`:
 * - `{ key, part? }`: focus the part (where focus is when it names none) and press the key;
 * - `{ text, part? }`: focus the part and type the characters, one key each;
 * - `{ press }`: a pointer press and release on the part, or outside the component (`"outside"`).
 *
 * Then, for a case that applies (`expect`):
 * - the component is in `expect.state` (the transition's `to`, or the state it started in);
 * - it reported `expect.emits` once (`action`, `open-change` or `value-change`), or reported
 *   nothing when that is `null`;
 * - focus is where `expect.focus` says: on the control that opened it (`origin`), inside it
 *   (`first-focusable`), still on the part keyed or where it was (`stays`), or on `{ part }`. It is
 *   not checked when that is `null`.
 * For a case that is blocked (`blocked: true`), it is still in `state` and reported nothing.
 */

/** The base state of a spec: the one its precedence lists last. */
export const baseState = spec => spec.states.precedence.at(-1) ?? 'rest'

/** Every case of every spec in `specs` (`{ [component]: spec }`), in a stable order. */
export function transitionCases(specs) {
  const cases = []
  for (const component of Object.keys(specs).sort()) {
    const spec = specs[component]
    for (const [behavior, { transitions = [] }] of Object.entries(spec.behavior ?? {}))
      transitions.forEach((transition, index) => {
        const at = `${component}/${behavior}/${index}`
        for (const state of transition.from ?? [baseState(spec)])
          cases.push({
            id: `${at}/${state}`,
            component,
            behavior,
            on: transition.on,
            state,
            expect: {
              state: transition.to ?? state,
              emits: transition.emits ?? null,
              focus: transition.focus ?? null,
            },
          })
        for (const state of transition.blockedBy ?? [])
          cases.push({
            id: `${at}/${state}`,
            component,
            behavior,
            on: transition.on,
            state,
            blocked: true,
          })
      })
  }
  return cases
}
