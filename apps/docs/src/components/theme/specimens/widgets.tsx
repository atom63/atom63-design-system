import { WidgetGrid, WidgetImage, type WidgetSize, WidgetViewport } from '@atom63/ui-react/widgets'
import {
  WidgetAvatar,
  WidgetBlock,
  WidgetBlockContent,
  WidgetBlockFooter,
  WidgetBlockHeader,
  WidgetCard,
  WidgetCardContent,
  WidgetCardHeader,
  WidgetCardHeaderLeft,
  WidgetCardHeaderRight,
  WidgetCardRow,
  WidgetCardTextGroup,
  WidgetCardTitle,
  WidgetShell,
  WidgetSurface,
  WidgetText,
} from '@atom63/ui-react/widgets/primitives'
import {
  WidgetHostedShell,
  WidgetHostErrorFallback,
  WidgetHostLoadingShell,
  WidgetHostOptionalHeader,
  WidgetHostTitleTransition,
} from '@atom63/ui-react/widgets/runtime'
import { WidgetStateFeedback, widgetStateCopy } from '@atom63/ui-react/widgets/state'
import { Activity, Music } from 'lucide-react'
import type { ReactNode } from 'react'
import { PICTURE, type ThemeSpecimenGroup, Wrap } from './kit'

const FILL = { blockSize: '100%', inlineSize: '100%' }

const stateCopy = widgetStateCopy({
  empty: 'No commits yet',
  error: 'Could not load activity',
  loading: 'Loading activity',
})

/* Two tracks, as a phone's home screen has them; each tile scales to the track it gets. */
function Tiles({ children }: { children: ReactNode }) {
  return (
    <WidgetGrid columns={2} gap={8}>
      {children}
    </WidgetGrid>
  )
}

function ActivityCard({ size }: { size: WidgetSize }) {
  return (
    <WidgetCard size={size} style={FILL}>
      <WidgetCardHeader>
        <WidgetCardTitle icon={<Activity aria-hidden />}>Activity</WidgetCardTitle>
      </WidgetCardHeader>
      <WidgetCardContent style={{ flex: 1, justifyContent: 'flex-end' }}>
        <WidgetText variant="display">42</WidgetText>
        <WidgetText tone="muted" variant="label">
          commits this week
        </WidgetText>
      </WidgetCardContent>
    </WidgetCard>
  )
}

function CardSpecimen() {
  return (
    <Tiles>
      {(['small', 'small', 'medium', 'large'] as const).map((size, index) => (
        <WidgetViewport key={index} size={size}>
          <ActivityCard size={size} />
        </WidgetViewport>
      ))}
    </Tiles>
  )
}

function SurfaceSpecimen() {
  return (
    <Tiles>
      <WidgetViewport size="small">
        <WidgetSurface size="small" style={FILL}>
          <WidgetText variant="headline">Surface</WidgetText>
        </WidgetSurface>
      </WidgetViewport>
      <WidgetViewport size="small">
        <WidgetSurface size="small" style={FILL}>
          <WidgetImage alt="Hills at dusk" src={PICTURE} />
        </WidgetSurface>
      </WidgetViewport>
    </Tiles>
  )
}

function StateSpecimen() {
  return (
    <Tiles>
      {(['loading', 'empty'] as const).map(state => (
        <WidgetViewport key={state} size="small">
          <WidgetCard size="small" style={FILL}>
            <WidgetStateFeedback copy={stateCopy(state, null)} state={state} />
          </WidgetCard>
        </WidgetViewport>
      ))}
      <WidgetViewport size="medium">
        <WidgetCard size="medium" style={FILL}>
          <WidgetStateFeedback
            copy={stateCopy('error', new Error('Status 503'))}
            onRetry={() => {}}
            state="error"
          />
        </WidgetCard>
      </WidgetViewport>
    </Tiles>
  )
}

function HostedSpecimen() {
  return (
    <Tiles>
      <WidgetViewport size="medium">
        <WidgetHostedShell
          contentKey="listening"
          header={
            <WidgetCardHeader>
              <WidgetCardTitle icon={<Music aria-hidden />}>Listening</WidgetCardTitle>
            </WidgetCardHeader>
          }
          size="medium"
        >
          <WidgetCardContent>
            <WidgetText variant="body">Three recent tracks</WidgetText>
          </WidgetCardContent>
        </WidgetHostedShell>
      </WidgetViewport>
      <WidgetViewport size="small">
        <WidgetHostLoadingShell size="small" />
      </WidgetViewport>
      <WidgetViewport size="small">
        <WidgetHostErrorFallback size="small" />
      </WidgetViewport>
    </Tiles>
  )
}

function PartsSpecimen() {
  return (
    <Tiles>
      <WidgetViewport size="medium">
        <WidgetCard size="medium" style={FILL}>
          <WidgetHostOptionalHeader visible>
            <WidgetCardHeader>
              <WidgetCardHeaderLeft>
                <WidgetHostTitleTransition contentKey="listening">
                  <WidgetCardTitle icon={<Music aria-hidden />}>Listening</WidgetCardTitle>
                </WidgetHostTitleTransition>
              </WidgetCardHeaderLeft>
              <WidgetCardHeaderRight>
                <WidgetText tone="muted" variant="label">
                  Live
                </WidgetText>
              </WidgetCardHeaderRight>
            </WidgetCardHeader>
          </WidgetHostOptionalHeader>
          <WidgetCardContent>
            <WidgetCardTextGroup>
              <WidgetText variant="headline">Quiet hours</WidgetText>
              <WidgetCardRow>
                <WidgetText tone="muted" variant="label">
                  Late drive, 4 min
                </WidgetText>
              </WidgetCardRow>
            </WidgetCardTextGroup>
          </WidgetCardContent>
        </WidgetCard>
      </WidgetViewport>
      <WidgetViewport size="small">
        <WidgetShell icon={<Activity aria-hidden />} size="small" style={FILL} title="Shell">
          <WidgetText variant="body">Header and body in one.</WidgetText>
        </WidgetShell>
      </WidgetViewport>
      <WidgetViewport size="small">
        <WidgetCard size="small" style={FILL}>
          <WidgetBlock>
            <WidgetBlockHeader>
              <WidgetText variant="label">Block</WidgetText>
            </WidgetBlockHeader>
            <WidgetBlockContent>
              <WidgetText variant="body">Its middle fills.</WidgetText>
            </WidgetBlockContent>
            <WidgetBlockFooter>
              <WidgetText tone="muted" variant="label">
                Footer
              </WidgetText>
            </WidgetBlockFooter>
          </WidgetBlock>
        </WidgetCard>
      </WidgetViewport>
    </Tiles>
  )
}

const groups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'widgets',
    title: 'Widgets',
    specimens: [
      {
        covers: ['widget-card', 'widget-text', 'widget-type', 'widget-grid'],
        label: 'Card at each footprint',
        Specimen: CardSpecimen,
      },
      {
        covers: ['widget-surface', 'widget-image'],
        label: 'Surface, image',
        Specimen: SurfaceSpecimen,
      },
      {
        covers: ['widget-state-feedback'],
        label: 'Loading, empty, error',
        Specimen: StateSpecimen,
      },
      { covers: ['widget-hosted-shell'], label: 'Hosted shell', Specimen: HostedSpecimen },
      { covers: ['widget-card'], label: 'Card parts, shell, block', Specimen: PartsSpecimen },
      {
        covers: ['widget-avatar'],
        label: 'Avatar',
        Specimen: () => (
          <Wrap>
            <WidgetAvatar fallback="AB" size="sm" />
            <WidgetAvatar fallback="AB" size="md" />
            <WidgetAvatar fallback="AB" size="lg" status />
          </Wrap>
        ),
      },
    ],
  },
]

export default groups
