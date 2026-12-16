import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from './meter'

function Storage() {
  return (
    <Meter getAriaValueText={() => '38 of 50 GB'} max={50} value={38}>
      <MeterLabel>Storage</MeterLabel>
      <MeterValue>{() => '38 of 50 GB'}</MeterValue>
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  )
}

describe('Meter', () => {
  it('names the quantity and shows the value text', () => {
    const { container } = render(<Storage />)
    expect(container.querySelector('[data-slot="meter-label"]')).toHaveTextContent('Storage')
    expect(container.querySelector('[data-slot="meter-value"]')).toHaveTextContent('38 of 50 GB')
  })

  it('fills the share of the range the value takes', () => {
    const { container } = render(<Storage />)
    const indicator = container.querySelector<HTMLElement>('[data-slot="meter-indicator"]')
    expect(indicator?.style.width).toBe('76%')
  })

  it('exposes the meter role, name, value and range', () => {
    render(<Storage />)
    const meter = screen.getByRole('meter', { name: 'Storage' })
    expect(meter).toHaveAttribute('aria-valuenow', '38')
    expect(meter).toHaveAttribute('aria-valuemin', '0')
    expect(meter).toHaveAttribute('aria-valuemax', '50')
    expect(meter).toHaveAttribute('aria-valuetext', '38 of 50 GB')
  })

  it('draws with the Progress parts and the default tone', () => {
    const { container } = render(<Meter aria-label="Level" value={10} />)
    const root = container.querySelector('[data-slot="meter"]')
    expect(root).toHaveClass('a63-Progress', 'a63-Meter')
    expect(root).toHaveAttribute('data-tone', 'neutral')
    expect(container.querySelector('.a63-Progress-track .a63-Progress-indicator')).not.toBeNull()
  })
})
