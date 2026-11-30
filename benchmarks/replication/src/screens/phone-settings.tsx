import {
  Avatar,
  AvatarFallback,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemGroupDescription,
  ItemGroupLabel,
  ItemMedia,
  ItemTitle,
  SearchField,
  Switch,
  TabBar,
} from '@atom63/ui-react'
import type { ItemMediaProps } from '@atom63/ui-react'
import { AppView } from '@atom63/ui-react/layout'
import {
  Bell,
  ChevronRight,
  Globe,
  House,
  Lock,
  Moon,
  Search,
  Settings,
  User,
  Volume2,
} from 'lucide-react'
import type { ReactNode } from 'react'

const tabs = [
  { href: '#home', icon: <House />, label: 'Home' },
  { href: '#search', icon: <Search />, label: 'Search' },
  { href: '#profile', icon: <User />, label: 'Profile' },
  { current: true, href: '#settings', icon: <Settings />, label: 'Settings' },
]

function Tile({ children, hue }: { children: ReactNode; hue: ItemMediaProps['hue'] }) {
  return (
    <ItemMedia hue={hue} variant="icon">
      {children}
    </ItemMedia>
  )
}

function ValueRow({ icon, label, value }: { icon: ReactNode; label: string; value?: string }) {
  return (
    <Item
      render={
        <a href={`#${label.toLowerCase()}`}>
          {icon}
          <ItemContent>
            <ItemTitle>{label}</ItemTitle>
          </ItemContent>
          <ItemActions>
            {value ? <span className="text-muted-foreground">{value}</span> : null}
            <ChevronRight aria-hidden />
          </ItemActions>
        </a>
      }
      size="sm"
    />
  )
}

function SwitchRow({
  defaultChecked,
  icon,
  label,
}: {
  defaultChecked?: boolean
  icon: ReactNode
  label: string
}) {
  return (
    <Item render={<label />} size="sm">
      {icon}
      <ItemContent>
        <ItemTitle>{label}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <Switch defaultChecked={defaultChecked} />
      </ItemActions>
    </Item>
  )
}

function GroupHeading({ children, id }: { children: ReactNode; id: string }) {
  return (
    <ItemGroupLabel id={id} render={<h2 />}>
      {children}
    </ItemGroupLabel>
  )
}

export function PhoneSettings() {
  return (
    <AppView layout="phone" tabBar={<TabBar items={tabs} />}>
      <div className="flex flex-col gap-6 px-4 pt-[env(safe-area-inset-top)] pb-8">
        <div className="flex flex-col gap-3 pt-4">
          <h1 className="text-large-title-strong">Settings</h1>
          <SearchField aria-label="Search settings" placeholder="Search" variant="filled" />
        </div>

        <ItemGroup variant="inset">
          <Item
            render={
              <a href="#account">
                <ItemMedia>
                  <Avatar size="lg">
                    <AvatarFallback>MR</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Maya Rivera</ItemTitle>
                  <ItemDescription>maya.rivera@example.com</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ChevronRight aria-hidden />
                </ItemActions>
              </a>
            }
          />
        </ItemGroup>

        <section aria-labelledby="notifications">
          <GroupHeading id="notifications">Notifications</GroupHeading>
          <ItemGroup variant="inset">
            <SwitchRow
              defaultChecked
              icon={
                <Tile hue="red">
                  <Bell aria-hidden />
                </Tile>
              }
              label="Push notifications"
            />
            <SwitchRow
              defaultChecked
              icon={
                <Tile hue="pink">
                  <Volume2 aria-hidden />
                </Tile>
              }
              label="Sounds"
            />
            <SwitchRow
              icon={
                <Tile hue="indigo">
                  <Moon aria-hidden />
                </Tile>
              }
              label="Quiet hours"
            />
          </ItemGroup>
          <ItemGroupDescription>
            Quiet hours silence everything except calls from your favourites.
          </ItemGroupDescription>
        </section>

        <section aria-labelledby="general">
          <GroupHeading id="general">General</GroupHeading>
          <ItemGroup variant="inset">
            <ValueRow
              icon={
                <Tile hue="blue">
                  <Moon aria-hidden />
                </Tile>
              }
              label="Appearance"
              value="System"
            />
            <ValueRow
              icon={
                <Tile hue="green">
                  <Globe aria-hidden />
                </Tile>
              }
              label="Language"
              value="English"
            />
            <ValueRow
              icon={
                <Tile hue="neutral">
                  <Lock aria-hidden />
                </Tile>
              }
              label="Privacy"
            />
          </ItemGroup>
        </section>

        <ItemGroup variant="inset">
          <Item render={<button type="button" />} size="sm" tone="destructive">
            <ItemContent>
              <ItemTitle>Sign out</ItemTitle>
            </ItemContent>
          </Item>
        </ItemGroup>
      </div>
    </AppView>
  )
}
