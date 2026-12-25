import { Chart } from '@atom63/ui-react/chart'

const MONTHS = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']

export default function ChartDemo() {
  return (
    <Chart
      categories={MONTHS}
      categoryLabel="Month"
      className="w-full max-w-lg"
      description="The panels made more than the house used from April to August."
      formatTick={value => `${value}`}
      formatValue={value => `${value} kWh`}
      label="Solar energy made and used, March to September"
      series={[
        { label: 'Made', values: [268, 374, 486, 548, 562, 471, 322] },
        { label: 'Used', values: [341, 312, 284, 266, 298, 305, 327] },
      ]}
      type="area"
    />
  )
}
