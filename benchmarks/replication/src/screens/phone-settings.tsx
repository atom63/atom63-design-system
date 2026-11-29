import {
  Avatar,
  AvatarFallback,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  SearchField,
  Switch,
} from '@atom63/ui-react'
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

/* gap: no TabBar component; the tab bar is a copy-paste block, so this screen rebuilds it from raw links. */
function TabBar() {
  const tabs = [
    { icon: <House aria-hidden />, label: 'Home' },
    { icon: <Search aria-hidden />, label: 'Search' },
    { icon: <User aria-hidden />, label: 'Profile' },
    { icon: <Settings aria-hidden />, label: 'Settings' },
  ]
  return (
    <nav aria-label="Main" className="border-border bg-background border-t">
      <ul className="flex">
        {tabs.map(tab => (
          <li className="flex-1" key={tab.label}>
            <a
              aria-current={tab.label === 'Settings' ? 'page' : undefined}
              className={`focus-visible:outline-ring flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 ${
                tab.label === 'Settings' ? 'text-selected-foreground' : 'text-muted-foreground'
              }`}
              href={`#${tab.label.toLowerCase()}`}
            >
              {tab.icon}
              {tab.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/* gap: ItemMedia variant="icon" has no hue prop, and a solid category fill has no paired foreground token, so the tile uses the subtle pair through utilities. */
function Tile({ children, hue }: { children: ReactNode; hue: string }) {
  return (
    <ItemMedia className={hue} variant="icon">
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

/* gap: no section header for an inset group; the group caption is a plain styled paragraph. */
function GroupHeading({ children, id }: { children: ReactNode; id: string }) {
  return (
    <h2 className="text-muted-foreground text-footnote px-4 pb-1.5 uppercase" id={id}>
      {children}
    </h2>
  )
}

export function PhoneSettings() {
  return (
    <AppView layout="phone" tabBar={<TabBar />}>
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
                <Tile hue="bg-category-red-subtle text-category-red-subtle-foreground">
                  <Bell aria-hidden />
                </Tile>
              }
              label="Push notifications"
            />
            <SwitchRow
              defaultChecked
              icon={
                <Tile hue="bg-category-pink-subtle text-category-pink-subtle-foreground">
                  <Volume2 aria-hidden />
                </Tile>
              }
              label="Sounds"
            />
            <SwitchRow
              icon={
                <Tile hue="bg-category-indigo-subtle text-category-indigo-subtle-foreground">
                  <Moon aria-hidden />
                </Tile>
              }
              label="Quiet hours"
            />
          </ItemGroup>
          <p className="text-muted-foreground text-footnote px-4 pt-1.5">
            Quiet hours silence everything except calls from your favourites.
          </p>
        </section>

        <section aria-labelledby="general">
          <GroupHeading id="general">General</GroupHeading>
          <ItemGroup variant="inset">
            <ValueRow
              icon={
                <Tile hue="bg-category-blue-subtle text-category-blue-subtle-foreground">
                  <Moon aria-hidden />
                </Tile>
              }
              label="Appearance"
              value="System"
            />
            <ValueRow
              icon={
                <Tile hue="bg-category-green-subtle text-category-green-subtle-foreground">
                  <Globe aria-hidden />
                </Tile>
              }
              label="Language"
              value="English"
            />
            <ValueRow
              icon={
                <Tile hue="bg-category-neutral-subtle text-category-neutral-subtle-foreground">
                  <Lock aria-hidden />
                </Tile>
              }
              label="Privacy"
            />
          </ItemGroup>
        </section>

        <ItemGroup variant="inset">
          {/* gap: Item has no destructive tone, so the sign-out row colours its own text. */}
          <Item render={<button type="button" />} size="sm">
            <ItemContent>
              <ItemTitle className="text-destructive-text">Sign out</ItemTitle>
            </ItemContent>
          </Item>
        </ItemGroup>
      </div>
    </AppView>
  )
}
