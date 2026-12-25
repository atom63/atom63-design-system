import { PanelSettingButton } from '@atom63/ui-react'
import { Bluetooth, type LucideIcon, Moon, SunMedium, Wifi } from 'lucide-react'
import { useState } from 'react'

const SETTINGS: { icon: LucideIcon; label: string }[] = [
  { icon: Wifi, label: 'Wi-Fi' },
  { icon: Bluetooth, label: 'Bluetooth' },
  { icon: Moon, label: 'Focus' },
  { icon: SunMedium, label: 'Night light' },
]

export default function PanelSettingButtonDemo() {
  const [on, setOn] = useState(['Wi-Fi'])

  return (
    <div className="grid w-full max-w-xs grid-cols-2 gap-item">
      {SETTINGS.map(({ icon: Icon, label }) => (
        <PanelSettingButton
          active={on.includes(label)}
          icon={<Icon aria-hidden />}
          key={label}
          label={label}
          onClick={() =>
            setOn(current =>
              current.includes(label)
                ? current.filter(setting => setting !== label)
                : [...current, label]
            )
          }
        />
      ))}
    </div>
  )
}
