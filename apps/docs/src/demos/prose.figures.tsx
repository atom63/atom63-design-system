import { Prose } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const LOAF = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 160"><path fill="#ead9c2" d="M0 0h480v160H0z"/><path fill="#d6bf9f" d="M0 118h480v42H0z"/><ellipse cx="240" cy="96" rx="132" ry="54" fill="#a9713f"/><path d="M165 74q20 20 14 46M215 62q22 28 14 70M268 62q20 28 12 70M318 76q16 20 8 44" fill="none" stroke="#f0d8b4" stroke-linecap="round" stroke-width="9"/></svg>'
)}`

const BASE = (
  <Prose size="sm">
    <p>
      Wait forty minutes, then add the salt. There is <a href="#kneading">half as much kneading</a>{' '}
      to do.
    </p>
  </Prose>
)

export const figures: ComponentFigures = {
  anatomy: (
    <Prose className="w-full" size="sm">
      <h2>Resting the dough</h2>
      <p>
        Wait <strong>forty minutes</strong>, <del>an hour</del> then{' '}
        <a href="#kneading">fold it once</a>.
      </p>
      <p>
        Set <code>rest</code> in the timer, or press <kbd>R</kbd>.
      </p>
      <pre>
        <code>timer --rest 40m</code>
      </pre>
      <pre>
        <code>timer --rest 40m --fold 2 --every 30m --then &quot;shape, prove and bake&quot;</code>
      </pre>
      <ul>
        <li>500 g strong flour</li>
      </ul>
      <ul>
        <li>
          <input defaultChecked type="checkbox" /> Weigh the salt
        </li>
      </ul>
      <blockquote>
        <p>Time does the work of your hands.</p>
      </blockquote>
      <dl>
        <dt>Autolyse</dt>
        <dd>The rest before the salt goes in.</dd>
      </dl>
      <hr />
      <h6>Timings</h6>
      <table>
        <thead>
          <tr>
            <th>Flour</th>
            <th>First rest</th>
            <th>Cooling</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>White</td>
            <td>40 minutes</td>
            <td>1 hour</td>
          </tr>
        </tbody>
      </table>
      <figure>
        <img alt="A scored loaf" src={LOAF} />
        <figcaption>Scored four times, baked dark.</figcaption>
      </figure>
    </Prose>
  ),
  base: BASE,
}
