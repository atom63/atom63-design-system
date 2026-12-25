import { Prose } from '@atom63/ui-react'

export default function ProseDemo() {
  return (
    <Prose className="w-full" render={<article />}>
      <h2>Letting the dough rest</h2>
      <p>
        Most bread is spoiled by hurry. Mix the flour and water first, wait{' '}
        <strong>forty minutes</strong>, and only then add the salt. The gluten forms by itself, and
        there is <a href="https://en.wikipedia.org/wiki/Autolyse_(baking)">half as much kneading</a>{' '}
        to do.
      </p>
      <blockquote>
        <p>Time does the work your hands would have to do.</p>
      </blockquote>
      <h3>What you need</h3>
      <ul>
        <li>500 g strong white flour</li>
        <li>350 g water, at 24 °C</li>
        <li>10 g fine salt, kept aside</li>
      </ul>
    </Prose>
  )
}
