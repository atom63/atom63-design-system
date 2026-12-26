import { stepsContract, themes } from '@atom63/ui-foundation'
import { Steps, type StepsItem, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

const phases: StepsItem[] = [
  { label: 'Topic', state: 'done' },
  { label: 'Style', state: 'done' },
  { label: 'Render', state: 'current' },
  { label: 'Review', state: 'todo' },
  { label: 'Publish', state: 'todo' },
]

const meta = {
  title: 'UI React/Steps',
  component: Steps,
  argTypes: {
    tone: { control: 'inline-radio', options: stepsContract.tones },
    variant: { control: 'inline-radio', options: stepsContract.variants },
  },
  args: { steps: phases, tone: 'neutral', variant: 'segments' },
  parameters: { layout: 'padded' },
  render: args => (
    <div className="grid w-full max-w-sm grid-cols-1">
      <Steps {...args} />
    </div>
  ),
} satisfies Meta<typeof Steps>

export default meta
type Story = StoryObj<typeof meta>

/** `segments`: one bar per step, compact enough to sit under a list row's title. */
export const Playground: Story = {}

/** `labelled`: a numbered marker and a label per step, for a project header. */
export const Labelled: Story = {
  args: { variant: 'labelled' },
}

/** Under a list row's title: the segments take the row's width. */
export const InListRow: Story = {
  render: args => (
    <div className="grid w-full max-w-sm grid-cols-1 gap-item">
      {[
        { name: 'Spring campaign', steps: phases },
        {
          name: 'Product launch',
          steps: phases.map((step, index) => ({
            ...step,
            state: index < 4 ? 'done' : index === 4 ? 'current' : 'todo',
          })) as StepsItem[],
        },
      ].map(project => (
        <div className="grid grid-cols-1 gap-tight" key={project.name}>
          <span className="text-sm text-[var(--a63-text-primary)]">{project.name}</span>
          <Steps {...args} aria-label={`${project.name} progress`} steps={project.steps} />
        </div>
      ))}
    </div>
  ),
}

/** Five steps fit a phone's width without scrolling; a long label truncates. */
export const LabelledPhone: Story = {
  name: 'Labelled on a phone',
  args: {
    steps: [
      { label: '选题', state: 'done' },
      { label: '风格', state: 'done' },
      { label: '出图', state: 'current' },
      { label: '终审与修改意见', state: 'todo' },
      { label: '发布', state: 'todo' },
    ],
    variant: 'labelled',
  },
  globals: { viewport: { value: 'a63-phone', isRotated: false } },
  render: args => (
    <div className="grid w-full grid-cols-1 px-4">
      <Steps {...args} />
    </div>
  ),
}

/** `tone="accent"` when the current step is one of the view's accent cues. */
export const Accent: Story = {
  render: args => (
    <div className="grid w-full max-w-sm grid-cols-1 gap-group">
      <Steps {...args} tone="accent" />
      <Steps {...args} tone="accent" variant="labelled" />
    </div>
  ),
}

export const RightToLeft: Story = {
  render: args => (
    <UIProvider dir="rtl">
      <div className="grid w-full max-w-sm grid-cols-1 gap-group">
        <Steps {...args} />
        <Steps {...args} variant="labelled" />
      </div>
    </UIProvider>
  ),
}

export const Themes: Story = {
  render: args => (
    <div className="grid grid-cols-1 gap-3">
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div className="grid w-full max-w-sm grid-cols-1 gap-item bg-[var(--a63-surface-page)] p-3">
              <Steps {...args} />
              <Steps {...args} variant="labelled" />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
