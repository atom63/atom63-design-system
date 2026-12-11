// The package's own CI check: the default motion token and the example's scenes pass the motion rule.
import { verifyMotion } from '../src/verify.ts'
import { DEFAULT_MOTION, EASE_OUT } from '../src/motion.ts'
import { filterFileOption } from '../src/ffmpeg.ts'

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
if (failures.length) {
  console.error(failures.map(f => `✗ ${f}`).join('\n'))
  process.exit(1)
}
console.log(
  `✓ motion: ${DEFAULT_MOTION.ease.id}, ${DEFAULT_MOTION.seconds} s; legs point to point; zoom and pan in step; ffmpeg camera matches`
)
