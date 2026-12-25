import { Card, CardContent, Stat } from '@atom63/ui-react'

export default function StatDemo() {
  return (
    <div className="@container w-full max-w-xl">
      <div className="grid grid-cols-1 gap-item @md:grid-cols-3">
        <Card>
          <CardContent>
            <Stat
              change={{ direction: 'up', text: '+12.4%', tone: 'positive' }}
              label="Revenue"
              value="$48,210"
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Stat
              change={{ direction: 'up', text: '+38', tone: 'positive' }}
              label="Orders"
              value="1,204"
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Stat
              change={{ direction: 'up', text: '+0.6 pts', tone: 'negative' }}
              label="Returns"
              value="3.1%"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
