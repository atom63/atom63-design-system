import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardTitle,
  Progress,
  SegmentedControl,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  Stat,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@atom63/ui-react'
import { Chart } from '@atom63/ui-react/chart'
import {
  BarChart3,
  CreditCard,
  FileText,
  LayoutDashboard,
  Plus,
  Settings,
  Users,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'

const nav = [
  { icon: <LayoutDashboard aria-hidden />, label: 'Overview' },
  { icon: <BarChart3 aria-hidden />, label: 'Reports' },
  { icon: <CreditCard aria-hidden />, label: 'Transactions' },
  { icon: <Users aria-hidden />, label: 'Customers' },
  { icon: <FileText aria-hidden />, label: 'Invoices' },
  { icon: <Settings aria-hidden />, label: 'Settings' },
]

const kpis = [
  { delta: '+12.4%', label: 'Revenue', up: true, value: '$84,320' },
  { delta: '+3.1%', label: 'Active customers', up: true, value: '2,418' },
  { delta: '−0.6%', label: 'Conversion', up: false, value: '4.82%' },
  { delta: '+8.9%', label: 'Avg. order', up: true, value: '$34.87' },
]

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const revenue = [52, 55, 58, 54, 61, 66, 64, 70, 73, 71, 78, 84].map(value => value * 1000)
const lastYear = [41, 44, 47, 46, 49, 51, 53, 55, 57, 60, 62, 66].map(value => value * 1000)

const channels = [
  { label: 'Direct', value: 46 },
  { label: 'Search', value: 28 },
  { label: 'Social', value: 17 },
  { label: 'Referral', value: 9 },
]

type Status = 'Paid' | 'Pending' | 'Failed'
const statusVariant = { Failed: 'error', Paid: 'success', Pending: 'warning' } as const

const transactions: { amount: string; customer: string; date: string; status: Status }[] = [
  { amount: '$1,240.00', customer: 'Northwind Studio', date: 'Nov 28', status: 'Paid' },
  { amount: '$310.50', customer: 'Lumen Labs', date: 'Nov 28', status: 'Pending' },
  { amount: '$89.00', customer: 'Okafor & Sons', date: 'Nov 27', status: 'Paid' },
  { amount: '$2,980.00', customer: 'Brightline Co.', date: 'Nov 27', status: 'Failed' },
  { amount: '$450.00', customer: 'Harbor Coffee', date: 'Nov 26', status: 'Paid' },
  { amount: '$1,075.25', customer: 'Velo Works', date: 'Nov 26', status: 'Paid' },
  { amount: '$64.99', customer: 'Mira Chen', date: 'Nov 25', status: 'Pending' },
]

const currency = new Intl.NumberFormat('en-US', {
  currency: 'USD',
  maximumFractionDigits: 0,
  style: 'currency',
})
const compact = new Intl.NumberFormat('en-US', {
  currency: 'USD',
  notation: 'compact',
  style: 'currency',
})

function Kpi({ delta, label, up, value }: (typeof kpis)[number]) {
  return (
    <Card data-replication="kpi" padding="none" variant="elevated">
      <CardContent padding="md">
        <Stat
          change={{
            direction: up ? 'up' : 'down',
            text: delta,
            tone: up ? 'positive' : 'negative',
          }}
          comparison="vs last month"
          label={label}
          value={value}
        />
      </CardContent>
    </Card>
  )
}

export function DesktopDashboard() {
  const [period, setPeriod] = useState('12m')
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" role="none">
        <nav aria-label="Main" className="contents">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={
                    <a href="#overview">
                      <Avatar hue="blue" shape="square" size="sm">
                        <AvatarFallback>
                          <Wallet aria-hidden />
                        </AvatarFallback>
                      </Avatar>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-semibold">Ledgerly</span>
                        <span className="text-muted-foreground truncate text-xs">Finance</span>
                      </span>
                    </a>
                  }
                  size="lg"
                  tooltip="Ledgerly"
                />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {nav.map(item => (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton
                        isActive={item.label === 'Overview'}
                        render={
                          <a
                            aria-current={item.label === 'Overview' ? 'page' : undefined}
                            href={`#${item.label.toLowerCase()}`}
                          >
                            {item.icon}
                            <span>{item.label}</span>
                          </a>
                        }
                        tooltip={item.label}
                      />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </nav>
        <SidebarFooter aria-label="Account" role="region">
          <div className="flex items-center gap-2 px-2 py-1">
            <Avatar size="sm">
              <AvatarFallback>AO</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">Ada Okafor</span>
              <span className="text-muted-foreground truncate text-xs">Finance lead</span>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col gap-6 px-8 py-8">
          <header className="flex flex-wrap items-center gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-title-1-strong">Overview</h1>
              <p className="text-muted-foreground text-sm">Your business at a glance.</p>
            </div>
            <div className="ms-auto flex items-center gap-3">
              <SegmentedControl
                aria-label="Period"
                items={[
                  { label: '30 days', value: '30d' },
                  { label: 'Quarter', value: 'q' },
                  { label: '12 months', value: '12m' },
                ]}
                onValueChange={setPeriod}
                size="sm"
                value={period}
              />
              <Button type="button" variant="primary">
                <Plus aria-hidden />
                New report
              </Button>
            </div>
          </header>

          <section aria-label="Key metrics" className="grid grid-cols-4 gap-4">
            {kpis.map(kpi => (
              <Kpi key={kpi.label} {...kpi} />
            ))}
          </section>

          <div className="grid grid-cols-3 gap-4">
            <Card className="col-span-2" padding="none" variant="elevated">
              <CardContent className="flex flex-col gap-4" padding="md">
                <div className="flex flex-col gap-1">
                  <CardTitle render={<h2 />}>Revenue</CardTitle>
                  <CardDescription>Monthly revenue compared with last year.</CardDescription>
                </div>
                <Chart
                  categories={months}
                  categoryLabel="Month"
                  formatTick={compact.format}
                  formatValue={currency.format}
                  label="Revenue by month"
                  series={[
                    { label: 'This year', values: revenue },
                    { color: 3, label: 'Last year', values: lastYear },
                  ]}
                  type="area"
                />
              </CardContent>
            </Card>
            <Card padding="none" variant="elevated">
              <CardContent className="flex flex-col gap-4" padding="md">
                <div className="flex flex-col gap-1">
                  <CardTitle render={<h2 />}>Revenue by channel</CardTitle>
                  <CardDescription>Share of this month’s revenue.</CardDescription>
                </div>
                <ul className="flex flex-col gap-4">
                  {channels.map(channel => (
                    <li className="flex flex-col gap-1.5" key={channel.label}>
                      <div className="flex justify-between text-sm">
                        <span id={`channel-${channel.label}`}>{channel.label}</span>
                        <span className="text-muted-foreground tabular-nums">{channel.value}%</span>
                      </div>
                      <Progress
                        aria-labelledby={`channel-${channel.label}`}
                        value={channel.value}
                      />
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card padding="none" variant="elevated">
            <CardContent className="flex flex-col gap-2" padding="md">
              <CardTitle render={<h2 />}>Recent transactions</CardTitle>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead align="end">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map(row => (
                    <TableRow key={`${row.customer}-${row.date}`}>
                      <TableCell emphasis="strong">{row.customer}</TableCell>
                      <TableCell emphasis="muted">{row.date}</TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[row.status]}>{row.status}</Badge>
                      </TableCell>
                      <TableCell align="end">{row.amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
