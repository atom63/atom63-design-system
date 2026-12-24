import { MDXContentProvider, mdxStyles, PhotoSwipeGallery, PhotoSwipeImage } from '@atom63/mdx'
import {
  Accordion,
  Callout,
  CodeBlock,
  ColorSwatchItem,
  Compare,
  ComparisonPair,
  CreditsBlock,
  DemoConfigPanel,
  DemoStage,
  DocExample,
  ExampleContainer,
  FigureBlock,
  ImageCompare,
  KeyIdea,
  LayerStack,
  MediaPlaceholder,
  MermaidDiagram,
  PageMeta,
  PageTableOfContents,
  ResourceList,
  ScrollStage,
  StatCard,
  StatGrid,
  Steps,
  Tabs,
  Timeline,
  VideoBlock,
} from '@atom63/mdx/blocks'
import { MdxLivePreview, MdxSourceEditor, MdxSourceView } from '@atom63/mdx/editor'
import {
  Aside,
  Bleed,
  Grid,
  Reveal,
  Section,
  Stack as MdxStack,
  Stagger,
} from '@atom63/mdx/primitives'
import { Button } from '@atom63/ui-react'
import { type ReactNode, useId, useRef, useState } from 'react'
import { PICTURE, PICTURE_MUTED, Stack, type ThemeSpecimenGroup } from './kit'
import ProseSample from './prose.mdx'

/* An article column: MDX blocks space and colour themselves from the `.mdx` root. */
function Article({ children }: { children: ReactNode }) {
  return <div className={mdxStyles.root}>{children}</div>
}

const SNIPPET = `export function Total({ value }: { value: number }) {
  return <Amount currency="USD" value={value} />
}`

const FLOW = `flowchart TD
  A[Token] --> B{Theme}
  B --> C[Light]
  B --> D[Dark]`

function TocSpecimen() {
  const id = useId().replaceAll(':', '')
  return (
    <div className="grid grid-cols-1 gap-group">
      <div className="text-sm" id={id}>
        <h2 id={`${id}-roles`}>Roles</h2>
        <h2 id={`${id}-values`}>Values</h2>
        <h2 id={`${id}-themes`}>Themes</h2>
      </div>
      <PageTableOfContents containerSelector={`#${id}`} variant="rail" />
    </div>
  )
}

function EditorSpecimen() {
  const [source, setSource] = useState('## Hello\n\n<Callout type="info">Edit me.</Callout>')
  return (
    <div className="h-40 overflow-hidden rounded-lg border border-border">
      <MdxSourceEditor onChange={setSource} value={source} />
    </div>
  )
}

const SOURCE = '## Hello\n\nA line of **MDX**.'

function DemoStageSpecimen() {
  const stage = useRef<HTMLElement>(null)
  return (
    <DemoStage
      headerEnd={
        // The media query never matches, so a phone draws the panel here and not a sheet.
        <DemoConfigPanel defaultOpen mobileQuery="not all" panelWidth={180} stageRef={stage}>
          <p className="m-0 p-item text-sm">Speed, 40%</p>
        </DemoConfigPanel>
      }
      ref={stage}
    >
      <div className="h-32">Demo content</div>
    </DemoStage>
  )
}

const groups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'mdx-text',
    title: 'Prose and text blocks',
    specimens: [
      {
        covers: ['mdx-prose'],
        label: 'Prose',
        Specimen: () => (
          <Article>
            <MDXContentProvider>
              <ProseSample />
            </MDXContentProvider>
          </Article>
        ),
      },
      {
        covers: ['mdx-page-meta'],
        label: 'Page meta',
        Specimen: () => (
          <PageMeta
            description="How one set of roles draws four themes."
            eyebrow="Guide"
            meta="6 min read"
            title="Theme roles"
          />
        ),
      },
      {
        covers: ['mdx-callout'],
        label: 'Callout',
        Specimen: () => (
          <Article>
            {(['info', 'success', 'warning', 'error'] as const).map(type => (
              <Callout key={type} type={type}>
                Read the role, not the value.
              </Callout>
            ))}
          </Article>
        ),
      },
      {
        covers: ['mdx-key-idea'],
        label: 'Key idea',
        Specimen: () => (
          <KeyIdea label="Key idea" title="Roles outlive values">
            A theme changes the values and keeps the roles.
          </KeyIdea>
        ),
      },
      {
        covers: ['mdx-layout'],
        label: 'Section, aside',
        Specimen: () => (
          <Article>
            <Section>
              <p>The main column.</p>
              <Aside>A note beside it.</Aside>
            </Section>
          </Article>
        ),
      },
      {
        covers: [],
        label: 'Grid, stack, bleed, reveal',
        Specimen: () => (
          // The clip stands in for the window that a bleed fills.
          <Article>
            <Grid>
              <p>First cell</p>
              <p>Second cell</p>
            </Grid>
            <div className="overflow-clip">
              <Bleed className="bg-muted py-item text-center">Edge to edge</Bleed>
            </div>
            <MdxStack gap="sm">
              <Reveal>
                <p>Fades in once.</p>
              </Reveal>
              <Stagger>
                <p>One after</p>
                <p>the other.</p>
              </Stagger>
            </MdxStack>
          </Article>
        ),
      },
      {
        covers: [],
        label: 'Accordion, tabs',
        Specimen: () => (
          <Article>
            <Accordion collapsible defaultValue="token" type="single">
              <Accordion.Item value="token">
                <Accordion.Trigger>What is a token?</Accordion.Trigger>
                <Accordion.Content>
                  <p>A named value that components read.</p>
                </Accordion.Content>
              </Accordion.Item>
              <Accordion.Item value="theme">
                <Accordion.Trigger>What is a theme?</Accordion.Trigger>
                <Accordion.Content>
                  <p>A set of values for the roles.</p>
                </Accordion.Content>
              </Accordion.Item>
            </Accordion>
            <Tabs defaultValue="css">
              <Tabs.List>
                <Tabs.Tab value="css">CSS</Tabs.Tab>
                <Tabs.Tab value="react">React</Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="css">
                <p>Import the stylesheet.</p>
              </Tabs.Panel>
              <Tabs.Panel value="react">
                <p>Wrap the app in a provider.</p>
              </Tabs.Panel>
            </Tabs>
          </Article>
        ),
      },
    ],
  },
  {
    id: 'mdx-frames',
    title: 'Frames and sequences',
    specimens: [
      {
        covers: ['mdx-compare', 'mdx-frame', 'mdx-frame-item'],
        label: 'Compare',
        Specimen: () => (
          <Compare title="Naming a colour">
            <Compare.Item eyebrow="Avoid" title="By value" tone="negative">
              Breaks in dark mode.
            </Compare.Item>
            <Compare.Item eyebrow="Prefer" title="By role" tone="positive">
              Follows the theme.
            </Compare.Item>
          </Compare>
        ),
      },
      {
        covers: ['mdx-comparison-pair'],
        label: 'Comparison pair',
        Specimen: () => (
          <ComparisonPair>
            <ComparisonPair.Before>
              <Button>Save</Button>
            </ComparisonPair.Before>
            <ComparisonPair.After>
              <Button variant="primary">Save</Button>
            </ComparisonPair.After>
          </ComparisonPair>
        ),
      },
      {
        covers: ['mdx-steps', 'mdx-sequence'],
        label: 'Steps',
        Specimen: () => (
          <Steps>
            <Steps.Step title="Install">
              <p>Add the packages.</p>
            </Steps.Step>
            <Steps.Step title="Import">
              <p>Load the stylesheet once.</p>
            </Steps.Step>
          </Steps>
        ),
      },
      {
        covers: ['mdx-timeline'],
        label: 'Timeline',
        Specimen: () => (
          <Timeline>
            <Timeline.Item date="2025" title="Roles">
              <p>Every colour gets a job.</p>
            </Timeline.Item>
            <Timeline.Item date="2026" title="Themes">
              <p>Four looks from one set.</p>
            </Timeline.Item>
          </Timeline>
        ),
      },
      {
        covers: ['mdx-layer-stack'],
        label: 'Layer stack',
        Specimen: () => (
          <LayerStack
            layers={[
              { description: 'Ramps, sizes and radii.', label: 'Foundation', title: 'Values' },
              { description: 'What each value is for.', label: 'Semantic', title: 'Roles' },
            ]}
            title="How a theme is built"
          />
        ),
      },
      {
        covers: ['mdx-stat-card'],
        label: 'Stat cards',
        Specimen: () => (
          <StatGrid>
            <StatCard change="12%" label="Revenue" trend="up" value="$48,200" />
            <StatCard change="2" label="Overdue" trend="down" value="5" />
          </StatGrid>
        ),
      },
      {
        covers: ['mdx-resource-list', 'mdx-credits'],
        cuts: "A resource's note ends in an ellipsis.",
        label: 'Resource list, credits',
        Specimen: () => (
          <Stack>
            <ResourceList
              items={[
                { name: 'Colors', note: 'Every role', url: 'https://system.atom63.io/docs/colors' },
                { name: 'Type', url: 'https://system.atom63.io/docs/typography' },
              ]}
            />
            <CreditsBlock credits={[{ credits: 'Ada Byron', role: 'Design' }]} label="Credits" />
          </Stack>
        ),
      },
      {
        covers: ['mdx-scroll-stage'],
        label: 'Scroll stage',
        Specimen: () => (
          <ScrollStage>
            <ScrollStage.Step media={<div className="h-24 rounded-lg bg-muted" />}>
              <p>Values land first.</p>
            </ScrollStage.Step>
            <ScrollStage.Step media={<div className="h-24 rounded-lg bg-accent" />}>
              <p>Roles come next.</p>
            </ScrollStage.Step>
          </ScrollStage>
        ),
      },
    ],
  },
  {
    id: 'mdx-code',
    title: 'Code and examples',
    specimens: [
      {
        covers: ['mdx-code-block', 'mdx-technical-frame'],
        cuts: 'Long lines scroll sideways.',
        label: 'Code block',
        Specimen: () => <CodeBlock code={SNIPPET} lang="tsx" />,
      },
      {
        covers: ['mdx-doc-example'],
        label: 'Doc example',
        Specimen: () => (
          <DocExample code="<Button>Save</Button>" title="Button">
            <Button>Save</Button>
          </DocExample>
        ),
      },
      {
        covers: ['mdx-example'],
        label: 'Example container',
        Specimen: () => (
          <ExampleContainer>
            <Button variant="outline">Preview</Button>
          </ExampleContainer>
        ),
      },
      {
        covers: ['mdx-demo-stage'],
        label: 'Demo stage, config panel',
        Specimen: DemoStageSpecimen,
      },
      {
        covers: ['mdx-editor'],
        cuts: 'Long lines scroll sideways.',
        label: 'Source editor',
        Specimen: EditorSpecimen,
      },
      {
        covers: ['mdx-editor'],
        label: 'Source view, live preview',
        Specimen: () => (
          <Stack>
            <MdxSourceView activeRange={{ endLine: 3, startLine: 3 }} source={SOURCE} />
            <Article>
              <MdxLivePreview components={{}} source={SOURCE} />
            </Article>
          </Stack>
        ),
      },
      {
        covers: ['mdx-mermaid'],
        cuts: 'The title ends in an ellipsis.',
        label: 'Diagram',
        Specimen: () => <MermaidDiagram chart={FLOW} title="From token to theme" />,
      },
    ],
  },
  {
    id: 'mdx-media',
    title: 'Pictures and page parts',
    specimens: [
      {
        covers: ['mdx-media'],
        label: 'Figure',
        Specimen: () => (
          <Article>
            <FigureBlock alt="Hills at dusk" caption="Hills at dusk." src={PICTURE} />
            <PhotoSwipeGallery images={[]}>
              <PhotoSwipeImage
                alt="Hills in grey"
                height={540}
                index={0}
                src={PICTURE_MUTED}
                width={960}
              />
            </PhotoSwipeGallery>
          </Article>
        ),
      },
      {
        covers: ['mdx-image-compare'],
        label: 'Image compare',
        Specimen: () => (
          <ImageCompare
            after={{ alt: 'In colour', label: 'After', src: PICTURE }}
            before={{ alt: 'In grey', label: 'Before', src: PICTURE_MUTED }}
            caption="Drag to compare."
            title="Colour pass"
          />
        ),
      },
      {
        covers: ['mdx-video'],
        label: 'Video',
        Specimen: () => (
          <VideoBlock captionPolicy="decorative" src="data:video/mp4," title="Product tour" />
        ),
      },
      {
        covers: ['mdx-media-placeholder'],
        label: 'Media placeholder',
        Specimen: () => <MediaPlaceholder kind="diagram" label="Diagram to come" />,
      },
      {
        covers: ['mdx-color-swatch'],
        label: 'Color swatch',
        Specimen: () => (
          <div className="grid grid-cols-2 gap-item">
            <ColorSwatchItem name="Accent" variable="--a63-text-accent" />
            <ColorSwatchItem name="Muted" variable="--a63-surface-muted" />
          </div>
        ),
      },
      { covers: ['mdx-page-toc'], label: 'Table of contents', Specimen: TocSpecimen },
    ],
  },
]

export default groups
