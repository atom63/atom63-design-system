import { InformBanner, InformCornerFlyout } from '@atom63/ui-react/inform/surfaces'
import { PICTURE, Stack, type ThemeSpecimenGroup } from './kit'

const ACTIONS = [
  { id: 'ok', label: 'Got it', onSelect: () => {}, variant: 'primary' as const },
  { id: 'later', label: 'Not now', onSelect: () => {}, variant: 'secondary' as const },
]

function BannerSpecimen() {
  return (
    <Stack>
      <InformBanner body="Version 2.4 is ready to install." dismissable severity="info" />
      <InformBanner body="Payments are back." severity="success" title="All clear" />
      <InformBanner
        body="We’ll be offline at 9 PM."
        severity="warning"
        title="Scheduled maintenance"
      />
      <InformBanner body="Payments aren’t going through." severity="error" title="Outage" />
    </Stack>
  )
}

const groups: readonly ThemeSpecimenGroup[] = [
  {
    id: 'inform',
    title: 'Messages',
    specimens: [
      { covers: ['inform', 'inform-banner'], label: 'Banner', Specimen: BannerSpecimen },
      {
        covers: ['inform-corner-flyout'],
        label: 'Corner flyout',
        Specimen: () => (
          <Stack>
            <InformCornerFlyout
              actions={ACTIONS}
              body="How the OS63 windows work."
              open
              title="New case study"
            />
            <InformCornerFlyout
              body="Your plan ends on Friday."
              media={<img alt="" src={PICTURE} />}
              open
              severity="warning"
              title="Renew your plan"
            />
          </Stack>
        ),
      },
    ],
  },
]

export default groups
