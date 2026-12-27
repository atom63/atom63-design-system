/*
 * Lets an agent operate the design system's controls inside one region of a page: read them by
 * accessible name, set a value, press a button. It works on the rendered DOM, through the events a
 * person's input would send, so every `onValueChange`, `onCheckedChange` and `onClick` runs as usual
 * and the components need no change. No React and no import from `@atom63/ui-react`: the contract is
 * the `data-slot` each component renders.
 */

export type AgentControlKind = 'button' | 'input' | 'select' | 'switch'

/** What an agent reads about one control. */
export interface AgentControl {
  /** The sentence a person is asked before an agent may operate it. */
  approval?: string
  /** The text the control points at with `aria-describedby`: what it does, or why it is off. */
  description?: string
  disabled?: true
  kind: AgentControlKind
  /** The accessible name. */
  name: string
  /** A select's choices, known once its list has rendered (`act` renders it). */
  options?: string[]
  /** Names this control for as long as it stays on the page. */
  ref: string
  /** The value must not be read, such as a password. */
  secret?: true
  /** A field's text, a select's shown label, or whether a switch is on. */
  value?: string | boolean
}

/** What a model may ask for. `control` is a control's `ref` or its name; a select takes an option's label. */
export type AgentControlStep =
  { action: 'press'; control: string } | { action: 'set'; control: string; value: string | boolean }

export type AgentControlResult =
  | { control: AgentControl; status: 'done' }
  /** Nothing ran. Ask the person `message`, then call `act` again with `approvalId`. */
  | { approvalId: string; message: string; status: 'needs-approval' }
  | { error: string; status: 'failed' }

export interface AgentControls {
  /**
   * Runs one step. `approvalId` comes from the host after the person said yes, never from the
   * model's input. It is good for one run of the step it was issued for, and only while every
   * control in the region still reads as it did when the person was asked.
   */
  act(step: AgentControlStep, options?: { approvalId?: string }): Promise<AgentControlResult>
  /** Every control in the region an agent may operate, in page order. */
  read(): AgentControl[]
}

export interface AgentControlsOptions {
  /**
   * Called before a step touches its control, and before a person is asked about one. Show where the
   * agent is, such as on an AgentRegion from `@atom63/ui-react`, and return a promise to hold the step
   * until the person has seen it. Return `false` to leave the step undone, such as when they took over.
   */
  onStep?: (
    step: AgentControlStep,
    element: HTMLElement
  ) => boolean | void | Promise<boolean | void>
}

interface Approval {
  element: HTMLElement
  /** What every control in the region held when the person was asked. */
  page: string
  value: string | boolean | undefined
}

const SELECTORS: Record<AgentControlKind, string> = {
  button: '[data-slot="button"]',
  input: 'input[data-slot="input"]:not([type="file"])',
  select: '[data-slot="select-trigger"]',
  switch: '[data-slot="switch"]',
}
const KINDS = Object.keys(SELECTORS) as AgentControlKind[]
const ANY_CONTROL = Object.values(SELECTORS).join(',')

/** `chat-approval` is where a person answers the agent, so the agent never sees it. */
const OFF_LIMITS =
  '[data-agent-hidden], [data-slot="chat-approval"], [aria-hidden="true"], [hidden], [inert]'

const agentEvents = new WeakSet<Event>()

/**
 * Whether an agent caused `event`. Pass `details.event` from a change callback, or
 * `event.nativeEvent` from a click handler; `details.cancel()` then refuses the change.
 */
export function isAgentEvent(event: Event): boolean {
  return agentEvents.has(event)
}

/** `getRoot` returns the region the agent may operate; everything outside it stays out of reach. */
export function createAgentControls(
  getRoot: () => HTMLElement | null,
  { onStep }: AgentControlsOptions = {}
): AgentControls {
  const refs = new WeakMap<HTMLElement, string>()
  const approvals = new Map<string, Approval>()
  /** Fields once seen as secret stay secret, so "show password" does not reveal them to the agent. */
  const secrets = new WeakSet<HTMLElement>()
  let count = 0

  function refOf(element: HTMLElement): string {
    const known = refs.get(element)
    if (known) return known
    count += 1
    const ref = `c${count}`
    refs.set(element, ref)
    return ref
  }

  function elements(): HTMLElement[] {
    const root = getRoot()
    if (!root) return []
    return [...root.querySelectorAll<HTMLElement>(ANY_CONTROL)].filter(
      element => !element.closest(OFF_LIMITS) && isVisible(element)
    )
  }

  function describe(element: HTMLElement): AgentControl {
    const kind = kindOf(element)
    const approval = approvalOf(element)
    const description = textAt(element, 'aria-describedby')
    if (isSecret(element)) secrets.add(element)
    const secret = secrets.has(element)
    const options = kind === 'select' ? optionsOf(element).map(textOf) : []
    const value = secret ? undefined : valueOf(element, kind)
    return {
      ...(approval ? { approval } : {}),
      ...(description ? { description } : {}),
      ...(isDisabled(element) ? { disabled: true as const } : {}),
      kind,
      name: nameOf(element),
      ...(options.length > 0 ? { options } : {}),
      ref: refOf(element),
      ...(secret ? { secret: true as const } : {}),
      ...(value === undefined ? {} : { value }),
    }
  }

  function find(control: string): HTMLElement | string {
    const all = elements()
    const byRef = all.find(element => refOf(element) === control)
    if (byRef) return byRef
    const named = all.filter(element => sameText(nameOf(element), control))
    const [only] = named
    if (only && named.length === 1) return only
    return only
      ? `${named.length} controls are named "${control}": use a ref (${named.map(refOf).join(', ')}).`
      : `No control is named "${control}".`
  }

  async function act(
    step: AgentControlStep,
    options: { approvalId?: string } = {}
  ): Promise<AgentControlResult> {
    const element = find(step.control)
    if (typeof element === 'string') return failed(element)

    const kind = kindOf(element)
    const name = nameOf(element)
    if (isDisabled(element)) return failed(`"${name}" is disabled.`)
    if ((kind === 'button') !== (step.action === 'press')) {
      return failed(`"${name}" is a ${kind}: use "${kind === 'button' ? 'press' : 'set'}".`)
    }
    if (step.action === 'set' && (kind === 'switch') !== (typeof step.value === 'boolean')) {
      return failed(`"${name}" takes ${kind === 'switch' ? 'true or false' : 'text'}.`)
    }

    if (onStep) {
      // A list takes a moment to render: ask for it now, so nothing waits between the answer and the change.
      if (kind === 'select' && !listOf(element)) await renderList(element)
      const goOn = await onStep(step, element)
      if (goOn === false) return failed('The person took over, so this step did not run.')
      // The page may have changed while the person looked.
      if (!elements().includes(element) || isDisabled(element)) {
        return failed(`"${name}" is no longer available.`)
      }
    }

    const message = approvalOf(element)
    if (message) {
      const value = step.action === 'set' ? step.value : undefined
      const asked: Approval = { element, page: fingerprint(), value }
      if (!takeApproval(options.approvalId, asked)) {
        const approvalId = globalThis.crypto.randomUUID()
        approvals.set(approvalId, asked)
        return {
          approvalId,
          message: value === undefined ? message : `${message} (${name}: ${String(value)})`,
          status: 'needs-approval',
        }
      }
    }

    if (step.action === 'press') {
      press(element)
      await nextTask()
    } else {
      const problem = await set(element, kind, step.value)
      if (problem) return failed(`"${name}" ${problem}`)
    }
    return { control: describe(element), status: 'done' }
  }

  /** What the person sees when asked: each control's name, guard and value. Never leaves here. */
  function fingerprint(): string {
    return JSON.stringify(
      elements().map(element => [
        refOf(element),
        nameOf(element),
        approvalOf(element),
        valueOf(element, kindOf(element)),
      ])
    )
  }

  function takeApproval(approvalId: string | undefined, asked: Approval): boolean {
    const issued = approvalId === undefined ? undefined : approvals.get(approvalId)
    if (!issued || approvalId === undefined) return false
    approvals.delete(approvalId)
    return (
      issued.element === asked.element && issued.value === asked.value && issued.page === asked.page
    )
  }

  return { act, read: () => elements().map(describe) }
}

function failed(error: string): AgentControlResult {
  return { error, status: 'failed' }
}

function kindOf(element: HTMLElement): AgentControlKind {
  return KINDS.find(kind => element.matches(SELECTORS[kind])) ?? 'button'
}

/** The nearest guard's sentence. An empty attribute still guards, so a missing string fails safe. */
function approvalOf(element: HTMLElement): string | undefined {
  let guard = element.closest('[data-agent-confirm]')
  if (!guard) return undefined
  while (guard) {
    const sentence = guard.getAttribute('data-agent-confirm')?.trim()
    if (sentence) return sentence
    guard = guard.parentElement?.closest('[data-agent-confirm]') ?? null
  }
  return `Use “${nameOf(element)}”`
}

function isVisible(element: HTMLElement): boolean {
  // jsdom has no checkVisibility.
  return typeof element.checkVisibility !== 'function' || element.checkVisibility()
}

function isDisabled(element: HTMLElement): boolean {
  return (
    element.matches(':disabled, [aria-disabled="true"], [data-disabled], [aria-readonly="true"]') ||
    (element instanceof HTMLInputElement && element.readOnly)
  )
}

function isSecret(element: HTMLElement): boolean {
  return (
    element.closest('[data-agent-secret]') !== null ||
    (element instanceof HTMLInputElement &&
      (element.type === 'password' || /\b(cc-|one-time-code|password)/.test(element.autocomplete)))
  )
}

function valueOf(element: HTMLElement, kind: AgentControlKind): string | boolean | undefined {
  switch (kind) {
    case 'button':
      return undefined
    case 'input':
      return (element as HTMLInputElement).value
    case 'select':
      return element.querySelector('[data-slot="select-value"][data-placeholder]')
        ? ''
        : textOf(element.querySelector('[data-slot="select-value"]'))
    case 'switch':
      return element.getAttribute('aria-checked') === 'true'
  }
}

/** The name a screen reader gives the control: `aria-labelledby`, `aria-label`, `<label>`, text. */
function nameOf(element: HTMLElement): string {
  const labelledBy = textAt(element, 'aria-labelledby')
  if (labelledBy) return labelledBy
  const label = element.getAttribute('aria-label')?.trim()
  if (label) return label
  const labels =
    'labels' in element ? (element.labels as NodeListOf<HTMLLabelElement> | null) : null
  const labelText = [...(labels ?? [])].map(textOf).filter(Boolean).join(' ')
  return labelText || (element.matches(SELECTORS.button) ? textOf(element) : '')
}

/** The text of the elements an ARIA attribute names by id. */
function textAt(element: HTMLElement, attribute: string): string {
  return (element.getAttribute(attribute) ?? '')
    .split(/\s+/)
    .map(id => textOf(id ? element.ownerDocument.getElementById(id) : null))
    .filter(Boolean)
    .join(' ')
}

function textOf(element: Element | null): string {
  if (!element) return ''
  const copy = element.cloneNode(true) as Element
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove()
  for (const image of copy.querySelectorAll('img[alt]'))
    image.replaceWith(image.getAttribute('alt') ?? '')
  return (copy.textContent ?? '').replace(/\s+/g, ' ').trim()
}

function sameText(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

/*
 * Base UI keeps a form input beside a select's trigger and a switch's track, and takes a change to it
 * as the person's own. Writing there sets a closed select without opening its popup.
 */
function formInputOf(element: HTMLElement): HTMLInputElement | null {
  let next = element.nextElementSibling
  while (next && !(next instanceof HTMLInputElement && next.type !== 'hidden')) {
    next = next.nextElementSibling
  }
  return next
}

/** A select's list, by the id Base UI derives from the root, or from the open trigger. */
function listOf(trigger: HTMLElement): HTMLElement | null {
  const id =
    trigger.getAttribute('aria-controls') ??
    formInputOf(trigger)?.id.replace(/-hidden-input$/, '-list')
  return id ? trigger.ownerDocument.getElementById(id) : null
}

/** The options a person could choose. */
function optionsOf(trigger: HTMLElement): HTMLElement[] {
  return [...(listOf(trigger)?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])]
    .filter(option => !option.matches('[aria-disabled="true"], [data-disabled]'))
    .map(option => option.querySelector<HTMLElement>('[data-slot="select-item-text"]') ?? option)
}

/** Waits up to about 200 ms for the app to render what a step changed. */
async function settles(done: () => boolean): Promise<boolean> {
  for (let wait = 0; wait < 12; wait += 1) {
    await nextTask()
    if (done()) return true
  }
  return false
}

/**
 * A closed select has no list until something asks for it. A value no option can have makes Base UI
 * render the list and change nothing.
 */
async function renderList(trigger: HTMLElement): Promise<void> {
  const input = formInputOf(trigger)
  if (!input) return
  type(input, '\u0000')
  await settles(() => listOf(trigger) !== null)
}

/** Sets a value and says what went wrong, if anything did. */
async function set(
  element: HTMLElement,
  kind: AgentControlKind,
  value: string | boolean
): Promise<string | undefined> {
  const input = kind === 'input' ? (element as HTMLInputElement) : formInputOf(element)
  if (!input) return 'has no form input to change.'

  const holds = () => {
    const held = valueOf(element, kind)
    return kind === 'select' ? sameText(String(held), String(value)) : held === value
  }

  if (typeof value === 'boolean') {
    if (holds()) return undefined
    press(input)
  } else if (kind === 'select') {
    if (!listOf(element)) await renderList(element)
    if (listOf(element)?.getAttribute('aria-multiselectable') === 'true')
      return 'takes several values, which an agent cannot set yet.'
    const options = optionsOf(element).map(textOf)
    if (options.length === 0) return 'has no options an agent can read.'
    if (!options.some(option => sameText(option, value)))
      return `has no option "${value}": use one of ${options.map(option => `"${option}"`).join(', ')}.`
    if (holds()) return undefined
    type(input, value)
  } else {
    if (holds()) return undefined
    if (input.maxLength >= 0 && value.length > input.maxLength)
      return `takes at most ${input.maxLength} characters.`
    // A number or date field empties itself on text it cannot hold, so try a copy first.
    const copy = input.cloneNode() as HTMLInputElement
    copy.value = value
    if (copy.value !== value) return `cannot hold "${value}".`
    type(input, value)
  }

  return (await settles(holds))
    ? undefined
    : 'did not take the value: the app refused or changed it.'
}

/** Writes past React's own value tracking, which would drop the event as "nothing changed". */
function type(input: HTMLInputElement, value: string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value)
  send(input, new InputEvent('input', { bubbles: true, data: value }))
}

function press(element: HTMLElement): void {
  send(element, new MouseEvent('click', { bubbles: true, cancelable: true }))
}

function send(element: HTMLElement, event: Event): void {
  agentEvents.add(event)
  // A pressed submit button sends its form's submit event before `dispatchEvent` returns.
  const claim = (submit: Event) => agentEvents.add(submit)
  const page = element.ownerDocument
  page.addEventListener('submit', claim, true)
  try {
    element.dispatchEvent(event)
  } finally {
    page.removeEventListener('submit', claim, true)
  }
}

function nextTask(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 16))
}
