import { proseContract, themes } from '@atom63/ui-foundation'
import { Prose, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

/* What react-markdown (with remark-gfm) renders for a short document: plain
   HTML elements, no classes. */
function SampleDocument() {
  return (
    <>
      <h1>Release notes</h1>
      <p>
        This release moves the <strong>reader</strong> onto the design system. Body text, links such
        as <a href="#changes">the change list</a>, <em>emphasis</em> and <code>inline code</code>{' '}
        follow the theme, the mode and the type scale.
      </p>
      <h2 id="changes">Changes</h2>
      <ul>
        <li>Headings, lists and quotes take the system&apos;s type ramp.</li>
        <li>
          Nested lists keep their rhythm:
          <ul>
            <li>a second level draws a circle</li>
            <li>and markers stay quiet</li>
          </ul>
        </li>
      </ul>
      <ol>
        <li>Install the package.</li>
        <li>Wrap the rendered Markdown in Prose.</li>
      </ol>
      <ul className="contains-task-list">
        <li className="task-list-item">
          <input aria-label="Done" defaultChecked disabled type="checkbox" /> Task lists show a
          checkbox, not a bullet
        </li>
        <li className="task-list-item">
          <input aria-label="Not done" disabled type="checkbox" /> Still to do
        </li>
      </ul>
      <blockquote>
        <p>Quotes sit in the secondary text colour behind a single rule.</p>
      </blockquote>
      <h3>Code</h3>
      <pre>
        <code>{`import { Prose } from '@atom63/ui-react'

export function Notes({ html }: { html: string }) {
  return <Prose dangerouslySetInnerHTML={{ __html: html }} />
}`}</code>
      </pre>
      <h3>Table</h3>
      <table>
        <thead>
          <tr>
            <th>Section</th>
            <th>Time</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Verse 1</td>
            <td>0:21–0:49</td>
            <td>Five long lines, dense, low register; prose cells wrap instead of clipping.</td>
          </tr>
          <tr>
            <td>Chorus</td>
            <td>0:49–1:12</td>
            <td>The hook repeats twice.</td>
          </tr>
        </tbody>
      </table>
      <hr />
      <p>
        Press <kbd>⌘</kbd> <kbd>K</kbd> to search. <del>Old behaviour</del> is gone.
      </p>
    </>
  )
}

const meta = {
  title: 'UI React/Prose',
  component: Prose,
  argTypes: {
    size: { control: 'inline-radio', options: proseContract.sizes },
  },
  args: { size: 'md' },
  render: args => (
    <div style={{ maxWidth: '42rem' }}>
      <Prose {...args}>
        <SampleDocument />
      </Prose>
    </div>
  ),
} satisfies Meta<typeof Prose>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** `sm` for a panel or window, `md` for an article, `lg` for a long read. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 32 }}>
      {proseContract.sizes.map(size => (
        <div key={size} style={{ maxWidth: '42rem' }}>
          <Prose size={size}>
            <h2>Size {size}</h2>
            <p>
              Prose sets plain HTML in the reading type. A <a href="#sizes">link</a> stays in the
              text colour with an underline, and <code>code</code> sits on a muted chip.
            </p>
            <ul>
              <li>Lists keep one gap</li>
              <li>between items</li>
            </ul>
          </Prose>
        </div>
      ))}
    </div>
  ),
}

/** A table wider than its column scrolls inside itself; the page does not. */
export const WideTable: Story = {
  render: args => (
    <div style={{ maxWidth: '20rem' }}>
      <Prose {...args}>
        <table>
          <thead>
            <tr>
              <th>Token</th>
              <th>Light</th>
              <th>Dark</th>
              <th>Figma</th>
              <th>Swift</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>--a63-text-primary</code>
              </td>
              <td>neutral 950</td>
              <td>neutral 50</td>
              <td>text/primary</td>
              <td>Atom63.Text.primary</td>
            </tr>
          </tbody>
        </table>
      </Prose>
    </div>
  ),
}

export const RightToLeft: Story = {
  render: args => (
    <div dir="rtl" lang="ar" style={{ maxWidth: '42rem' }}>
      <Prose {...args}>
        <h2>ملاحظات الإصدار</h2>
        <p>
          يتبع النص <a href="#rtl">الروابط</a> والقوائم اتجاه الكتابة.
        </p>
        <ul>
          <li>العنصر الأول</li>
          <li>العنصر الثاني</li>
        </ul>
        <blockquote>
          <p>يقع خط الاقتباس عند بداية السطر.</p>
        </blockquote>
      </Prose>
    </div>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div style={{ background: 'var(--a63-surface-page)', padding: '0.75rem' }}>
              <Prose size="sm">
                <h3>
                  {theme} / {mode}
                </h3>
                <p>
                  Body text with a <a href="#themes">link</a> and <code>code</code>.
                </p>
                <blockquote>
                  <p>A quote.</p>
                </blockquote>
              </Prose>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
