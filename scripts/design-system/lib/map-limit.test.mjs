import assert from 'node:assert/strict'
import { it } from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'

import { mapLimit } from './map-limit.mjs'

it('runs every item and never more than the limit at once', async () => {
  let running = 0
  let most = 0
  const done = []
  await mapLimit([1, 2, 3, 4, 5], 2, async item => {
    most = Math.max(most, (running += 1))
    await sleep(2)
    running -= 1
    done.push(item)
  })
  assert.deepEqual(done.sort(), [1, 2, 3, 4, 5])
  assert.equal(most, 2)
})

it('keeps the order with a limit of one', async () => {
  const done = []
  await mapLimit([3, 1, 2], 1, async item => {
    await sleep(item)
    done.push(item)
  })
  assert.deepEqual(done, [3, 1, 2])
})

it('starts nothing after a failure, but lets running tasks finish before it throws', async () => {
  const started = []
  const finished = []
  await assert.rejects(
    mapLimit(['bad', 'slow', 'never'], 2, async item => {
      started.push(item)
      if (item === 'bad') throw new Error('refused')
      await sleep(5)
      finished.push(item)
    }),
    /refused/
  )
  assert.deepEqual(started, ['bad', 'slow'])
  assert.deepEqual(finished, ['slow'])
})
