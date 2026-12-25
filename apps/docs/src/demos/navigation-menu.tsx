import {
  Button,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@atom63/ui-react'
import type { ComponentProps } from 'react'

const PRODUCTS = [
  { href: '#invoices', name: 'Invoices', text: 'Send one in under a minute' },
  { href: '#schedule', name: 'Schedule', text: 'Bookings, breaks and time off' },
  { href: '#payments', name: 'Payments', text: 'Cards, transfers and tips' },
  { href: '#reports', name: 'Reports', text: 'What you earned, and where' },
]

const COMPANY = [
  { href: '#about', name: 'About', text: 'The five of us in Lisbon' },
  { href: '#journal', name: 'Journal', text: 'Notes on running a studio' },
]

function Panel({ links }: { links: typeof PRODUCTS }) {
  return (
    <ul className="grid w-72 grid-cols-1 gap-tight sm:w-md sm:grid-cols-2">
      {links.map(({ href, name, text }) => (
        <li key={name}>
          <NavigationMenuLink className="block" href={href}>
            <span className="block font-medium">{name}</span>
            <span className="hidden text-sm text-muted-foreground sm:block">{text}</span>
          </NavigationMenuLink>
        </li>
      ))}
    </ul>
  )
}

export default function NavigationMenuDemo(props: ComponentProps<typeof NavigationMenu>) {
  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-section">
      <header className="flex flex-wrap items-center gap-group">
        <span className="font-medium">Tidewell</span>
        <NavigationMenu aria-label="Main" {...props}>
          <NavigationMenuList>
            <NavigationMenuItem value="products">
              <NavigationMenuTrigger>Products</NavigationMenuTrigger>
              <NavigationMenuContent>
                <Panel links={PRODUCTS} />
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem value="company">
              <NavigationMenuTrigger>Company</NavigationMenuTrigger>
              <NavigationMenuContent>
                <Panel links={COMPANY} />
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem className="max-sm:hidden">
              <NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </header>
      <div className="grid h-60 grid-cols-1 content-end justify-items-start gap-group">
        <p className="text-lg font-medium text-balance sm:text-3xl">
          Less admin, more time in the studio
        </p>
        <Button>Start free</Button>
      </div>
    </div>
  )
}
