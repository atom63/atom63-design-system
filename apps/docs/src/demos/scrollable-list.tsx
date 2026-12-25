import { ScrollableList } from '@atom63/ui-react'
import { Bike, Mountain, Palette, Sailboat, Tent, Utensils } from 'lucide-react'

const WEEKENDS = [
  {
    fill: 'bg-category-blue-subtle text-category-blue-subtle-foreground',
    Icon: Sailboat,
    name: 'Learn to sail',
    price: '€140',
  },
  {
    fill: 'bg-category-green-subtle text-category-green-subtle-foreground',
    Icon: Tent,
    name: 'Forest camp',
    price: '€65',
  },
  {
    fill: 'bg-category-orange-subtle text-category-orange-subtle-foreground',
    Icon: Utensils,
    name: 'Market lunch',
    price: '€48',
  },
  {
    fill: 'bg-category-violet-subtle text-category-violet-subtle-foreground',
    Icon: Palette,
    name: 'Tile painting',
    price: '€35',
  },
  {
    fill: 'bg-category-teal-subtle text-category-teal-subtle-foreground',
    Icon: Mountain,
    name: 'Ridge walk',
    price: '€20',
  },
  {
    fill: 'bg-category-pink-subtle text-category-pink-subtle-foreground',
    Icon: Bike,
    name: 'Coast by bike',
    price: '€30',
  },
]

export default function ScrollableListDemo() {
  return (
    <ScrollableList aria-label="Weekends near Lisbon" className="w-full max-w-lg">
      {WEEKENDS.map(({ fill, Icon, name, price }) => (
        <a className="grid w-36 grid-cols-1 gap-item text-sm" href="#weekend" key={name}>
          <span className={['grid h-24 place-items-center rounded-xl', fill].join(' ')}>
            <Icon aria-hidden className="size-8" strokeWidth={1.5} />
          </span>
          <span className="grid grid-cols-1">
            <span className="font-medium">{name}</span>
            <span className="text-muted-foreground">{price}</span>
          </span>
        </a>
      ))}
    </ScrollableList>
  )
}
