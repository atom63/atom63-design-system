import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { defineConfig, type Director } from '../../src/index.ts'

/** The smallest useful scene: type, drag a structural slider end to end, pick an option, end on motion. */
export default defineConfig({
  async server() {
    const html = readFileSync(new URL('./index.html', import.meta.url))
    const server = createServer((_, res) =>
      res.writeHead(200, { 'content-type': 'text/html' }).end(html)
    )
    await new Promise<void>(done => server.listen(0, '127.0.0.1', done))
    const { port } = server.address() as AddressInfo
    return { url: `http://127.0.0.1:${port}/`, close: () => void server.close() }
  },
  sceneFiles: ['demo.config.ts'],
  scenes: [
    {
      id: 'rings',
      title: 'Rings',
      async setup(page, baseUrl) {
        await page.goto(baseUrl)
        await page.waitForSelector('canvas')
        await page.mouse.move(0, 0)
      },
      async run(d: Director) {
        await d.hold(500)
        const word = d.page.locator('#word')
        await d.focus(word, 1.8) // cause: push in on the field
        await d.type(word, 'loop', 140)
        await d.frame(['canvas', { at: 'aside', axis: 'x' }]) // effect: control and picture in one shot
        await d.hold(600)
        await d.drag(d.slider('Rings'), [1, 0.15, 0.8], { msPerStop: 900 }) // the structural axis, end to end
        await d.hold(500)
        await d.click(d.page.getByRole('button', { name: 'Play' }))
        d.wide()
        await d.hold(2500) // end on motion
      },
      styles: {
        async spec(d: Director) {
          d.caption('Rings', 'one word · drawn round and round')
          await d.hold(900)
          d.caption('More rings', 'rings  6 → 20')
          const rings = d.slider('Rings')
          await d.focus(rings, 2.2)
          await d.mark(rings, 'rings  6 → 20')
          await d.drag(rings, [0.85], { msPerStop: 1000 })
          await d.unmark()
          await d.frame(['canvas', { at: 'aside', axis: 'x' }])
          await d.hold(700)
          d.caption('Play', 'phase  0 → 2π')
          await d.click(d.page.getByRole('button', { name: 'Play' }))
          await d.hold(2200)
        },
      },
    },
  ],
})
