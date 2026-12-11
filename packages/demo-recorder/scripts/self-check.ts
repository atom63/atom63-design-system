// The package's own CI check: the default motion token and the example's scenes pass the motion rule.
import { verifyMotion } from '../src/verify.ts'
import { DEFAULT_MOTION, EASE_OUT } from '../src/motion.ts'
import { filterFileOption } from '../src/ffmpeg.ts'
import { revealDelta, revealMargin, wheelMoved } from '../src/reveal.ts'

const failures = verifyMotion({
  motion: DEFAULT_MOTION,
  sceneFiles: ['examples/basic/demo.config.ts', 'templates/scenes.ts'],
})
// A curve that is not in-out must be caught.
if (!verifyMotion({ motion: { ease: EASE_OUT, seconds: 0.8 } }).some(f => f.includes('symmetric')))
  failures.push('verifyMotion missed an ease-out camera curve')
// The filtergraph file option follows the ffmpeg build: the old option where it exists, `-/filter_complex` where not.
if (filterFileOption('-filter_complex_script <filename>  deprecated') !== '-filter_complex_script')
  failures.push('filterFileOption dropped -filter_complex_script on an ffmpeg that has it')
if (
  filterFileOption('-filter_complex <graph>  create a complex filtergraph') !== '-/filter_complex'
)
  failures.push('filterFileOption kept -filter_complex_script on an ffmpeg without it')
// reveal: the edge margin follows the viewport, so a control near the bottom of a short panel needs no scroll.
if (revealMargin(900) !== 150)
  failures.push('revealMargin changed the 150px margin of a full-size page')
if (revealDelta({ y: 360, height: 36 }, 480) !== 0)
  failures.push('reveal scrolls a button 84px above the bottom of a 480px panel')
if (revealDelta({ y: 760, height: 36 }, 900) <= 0)
  failures.push('reveal no longer scrolls a target inside the bottom margin of a full-size page')
if (revealDelta({ y: -300, height: 36 }, 900) !== -240)
  failures.push('reveal no longer scrolls up, 240px at most, to a target above the viewport')
// reveal stops when a wheel moved nothing (a page or panel that cannot scroll).
if (wheelMoved({ y: 430 }, { y: 430.4 }))
  failures.push('wheelMoved read sub-pixel noise as a scroll')
if (!wheelMoved({ y: 430 }, { y: 390 })) failures.push('wheelMoved missed a 40px scroll')
if (failures.length) {
  console.error(failures.map(f => `✗ ${f}`).join('\n'))
  process.exit(1)
}
console.log(
  `✓ motion: ${DEFAULT_MOTION.ease.id}, ${DEFAULT_MOTION.seconds} s; legs point to point; zoom and pan in step; ffmpeg camera matches; reveal margin and stop`
)
