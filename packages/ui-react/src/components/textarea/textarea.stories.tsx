import { inputContract, textareaContract, themes } from '@atom63/ui-foundation'
import { Input, Textarea, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'

const meta = {
  title: 'UI React/Textarea',
  component: Textarea,
  args: {
    disabled: false,
    invalid: false,
    placeholder: 'Type something...',
    shadow: true,
    size: 'md',
    variant: 'default',
  },
  argTypes: {
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    shadow: { control: 'boolean' },
    size: { control: 'select', options: textareaContract.sizes },
    variant: { control: 'select', options: textareaContract.variants },
  },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

function PreviewCard({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div
      style={{
        background: 'var(--a63-surface-panel)',
        border: '1px solid var(--a63-border-subtle)',
        borderRadius: 'var(--radius-lg)',
        color: 'var(--a63-text-primary)',
        display: 'grid',
        gap: '0.75rem',
        padding: '1rem',
      }}
    >
      <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>{label}</span>
      {children}
    </div>
  )
}

export const Playground: Story = {
  render: args => (
    <div style={{ maxWidth: 320 }}>
      <Textarea {...args} />
    </div>
  ),
}

/* Disabled state dims the recessed chrome. */
export const Disabled: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Textarea
        aria-label="Example text area, disabled"
        disabled
        defaultValue="Read only content"
      />
    </div>
  ),
}

/* Auto-grows with content via field-sizing: content. */
export const AutoSizing: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Textarea
        aria-label="Example text area"
        defaultValue={'Line one\nLine two\nLine three\nLine four'}
      />
    </div>
  ),
}

/* Long pasted text, Latin and CJK: the field grows to maxRows (12 by default,
   4 here) and then scrolls instead of growing without bound. */
const longText = Array.from(
  { length: 6 },
  (_, line) => `Line ${line + 1}: release notes pasted from the changelog, long enough to wrap.`
).join('\n')
const longCjkText = Array.from(
  { length: 6 },
  (_, line) => `第${line + 1}行：从更新日志粘贴的发布说明，内容足够长，会自动换行。`
).join('\n')

export const LongContent: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem', maxWidth: 320 }}>
      <Textarea aria-label="Release notes" defaultValue={longText} maxRows={4} />
      <Textarea aria-label="发布说明" defaultValue={longCjkText} lang="zh" maxRows={4} />
    </div>
  ),
}

/* Rest, hover and keyboard focus side by side. The visual project hovers the
   second field and tabs to the third (parameters.visualState, see
   apps/storybook/README.md "Visual states"). */
export const InteractionStates: Story = {
  render: () => (
    <UIProvider designLanguage="web" input="pointer" mode="light">
      <PreviewCard label="web / light / pointer">
        {(
          [
            ['Rest', 'rest'],
            ['Hover', 'hover'],
            ['Focus visible', 'focus'],
          ] as const
        ).map(([label, target]) => (
          <Textarea
            aria-label={`${label} text area`}
            data-state-target={target}
            defaultValue={label}
            key={target}
          />
        ))}
      </PreviewCard>
    </UIProvider>
  ),
  parameters: {
    visualState: {
      hover: 'textarea[data-state-target="hover"]',
      focusVisible: 'textarea[data-state-target="focus"]',
    },
  },
}

/* Drops the field chrome so it can nest inside a parent that provides it. */
export const Unstyled: Story = {
  // `unstyled` hands all field chrome, the focus ring included, to the parent
  // (InputGroup rings on `:focus-within`); this story's plain frame draws none.
  parameters: { craft: { disable: ['focus-visible'] } },
  render: () => (
    <div
      style={{
        background: 'var(--a63-surface-panel)',
        border: '1px solid var(--a63-border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: '0.75rem',
        width: 320,
      }}
    >
      <Textarea
        aria-label="Example text area"
        defaultValue="No chrome of my own — the parent frame owns it."
        unstyled
      />
    </div>
  ),
}

export const SizesAndStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem', maxWidth: 360 }}>
      {textareaContract.sizes.map(size => (
        <Textarea
          aria-label="Example text area"
          defaultValue={`${size} textarea`}
          key={size}
          size={size}
        />
      ))}
      <Textarea
        aria-label="Example text area, invalid"
        invalid
        defaultValue="This content needs attention."
      />
      <Textarea aria-label="Example text area, disabled" disabled defaultValue="Disabled content" />
      <Textarea aria-label="Example text area" defaultValue="Flat field shadow" shadow={false} />
    </div>
  ),
}

/* The variant axis matches Input's, so a filled or plain form keeps its
   single-line and multi-line fields in the same chrome: each column pairs an
   Input with a Textarea of the same variant, at rest and invalid. */
export const Variants: Story = {
  render: () => (
    <div
      style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(3, minmax(0, 14rem))' }}
    >
      {textareaContract.variants.map(variant => (
        <PreviewCard key={variant} label={variant}>
          <Input aria-label={`Title, ${variant}`} placeholder="Title" variant={variant} />
          <Textarea aria-label={`Notes, ${variant}`} placeholder="Notes" variant={variant} />
          <Textarea
            aria-label={`Notes, ${variant}, invalid`}
            defaultValue="Too short"
            invalid
            variant={variant}
          />
        </PreviewCard>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    if (textareaContract.variants.join() !== inputContract.variants.join())
      throw new Error('Textarea and Input variants differ')
    for (const variant of textareaContract.variants) {
      const input = canvasElement.querySelector(
        `[data-slot="input-control"][data-variant="${variant}"]`
      )
      const textarea = canvasElement.querySelector(
        `[data-slot="textarea-control"][data-variant="${variant}"]`
      )
      if (!input || !textarea) throw new Error(`No ${variant} pair rendered`)
      const a = getComputedStyle(input)
      const b = getComputedStyle(textarea)
      if (a.backgroundColor !== b.backgroundColor || a.borderTopColor !== b.borderTopColor)
        throw new Error(
          `${variant}: the Textarea chrome (${b.backgroundColor}, ${b.borderTopColor}) differs from Input's (${a.backgroundColor}, ${a.borderTopColor})`
        )
    }
  },
}

export const Themes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <PreviewCard label={`${theme} / ${mode}`}>
              <Textarea aria-label="Example text area" defaultValue="The quick brown fox." />
              <Textarea
                aria-label="Example text area, invalid"
                invalid
                defaultValue="Invalid notes"
              />
            </PreviewCard>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

export const Endpoints: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))',
      }}
    >
      <UIProvider designLanguage="web" input="pointer">
        <PreviewCard label="web / pointer">
          <Textarea aria-label="Example text area" defaultValue="Desktop notes" />
        </PreviewCard>
      </UIProvider>
      <UIProvider designLanguage="ios" input="touch">
        <PreviewCard label="ios / touch">
          <Textarea aria-label="Example text area" defaultValue="Touch notes" />
        </PreviewCard>
      </UIProvider>
      <UIProvider density="compact" designLanguage="web" input="pointer">
        <PreviewCard label="extension / compact">
          <Textarea aria-label="Example text area" defaultValue="Compact notes" />
        </PreviewCard>
      </UIProvider>
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(textareaContract, null, 2)}
    </pre>
  ),
}

/* Right-to-left: the text, the placeholder and the caret start at the right edge,
   and a left-to-right run (an address) stays in its own order inside the
   Arabic paragraph. */
export const RightToLeft: Story = {
  render: () => (
    <UIProvider dir="rtl">
      <div style={{ display: 'grid', gap: '0.75rem', maxWidth: '22rem' }}>
        <Textarea aria-label="ملاحظات" placeholder="اكتب ملاحظاتك هنا" />
        <Textarea
          aria-label="الرسالة"
          data-testid="rtl-filled"
          defaultValue="أرسل التقرير إلى team@example.com قبل نهاية الأسبوع، ثم راجع الملاحظات مع الفريق."
        />
        <Textarea aria-label="الوصف" defaultValue="الوصف قصير جدًا" invalid />
      </div>
    </UIProvider>
  ),
  play: async ({ canvasElement }) => {
    const fields = Array.from(canvasElement.querySelectorAll('textarea'))
    if (fields.length !== 3) throw new Error('The RTL story did not render its text areas')
    for (const field of fields) {
      const style = getComputedStyle(field)
      if (style.direction !== 'rtl')
        throw new Error(`A text area reads ${style.direction}, not rtl, inside dir="rtl"`)
      if (!['start', 'right'].includes(style.textAlign))
        throw new Error(`A text area aligns its text to ${style.textAlign} in RTL`)
    }
  },
}
