// Serializer smoke test — run with: npx tsx tests/serializers.test.ts
// Verifies SRT/VTT/TXT output against hand-computed expectations.
import { serializeSRT, serializeVTT, serializeTXT } from '../src/lib/serializers.ts'
import type { SubtitleLine } from '../src/lib/types.ts'

const lines: SubtitleLine[] = [
  {
    id: 'l1', track_id: 't1', index: 0, start_ms: 500, end_ms: 3500,
    text: 'Welcome back to the channel.', speaker_label: null,
    words: [],
  },
  {
    id: 'l2', track_id: 't1', index: 1, start_ms: 4000, end_ms: 7500,
    text: 'Today we are adding captions.', speaker_label: null,
    words: [],
  },
]

let failures = 0
function check(name: string, actual: string, expected: string): void {
  if (actual === expected) {
    console.log(`ok - ${name}`)
  } else {
    failures++
    console.log(`FAIL - ${name}\n--- actual ---\n${actual}\n--- expected ---\n${expected}`)
  }
}

check(
  'SRT',
  serializeSRT(lines),
  '1\n00:00:00,500 --> 00:00:03,500\nWelcome back to the channel.\n\n2\n00:00:04,000 --> 00:00:07,500\nToday we are adding captions.\n',
)

check(
  'VTT',
  serializeVTT(lines),
  'WEBVTT\n\n00:00:00.500 --> 00:00:03.500\nWelcome back to the channel.\n\n00:00:04.000 --> 00:00:07.500\nToday we are adding captions.\n',
)

check(
  'TXT',
  serializeTXT(lines),
  '[00:00:00] Welcome back to the channel.\n[00:00:04] Today we are adding captions.',
)

check('SRT empty', serializeSRT([]), '')
check('VTT empty', serializeVTT([]), 'WEBVTT\n\n')

// Out-of-order input must be sorted by start time.
const shuffled = [lines[1], lines[0]]
check('SRT sorts by start', serializeSRT(shuffled), serializeSRT(lines))

if (failures > 0) {
  console.log(`${failures} check(s) failed`)
  process.exit(1)
}
console.log('all serializer checks passed')
