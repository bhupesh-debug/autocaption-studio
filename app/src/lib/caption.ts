// Caption overlay helpers — pure functions, no DOM.
// The live preview (VideoPreview) and the ASS generator (backend step)
// share the same notion of "active line / active word at time T".
import type { SubtitleLine, Word } from './types.ts'

export function activeLineAt(lines: SubtitleLine[], timeMs: number): SubtitleLine | undefined {
  return lines.find((l) => timeMs >= l.start_ms && timeMs < l.end_ms)
}

export function activeWordAt(line: SubtitleLine, timeMs: number): Word | undefined {
  return line.words.find((w) => timeMs >= w.start_ms && timeMs < w.end_ms)
}

/** Words of a line that are low-confidence (flagged for review). */
export function lowConfidenceWords(line: SubtitleLine): Word[] {
  return line.words.filter((w) => w.confidence !== null && w.confidence < 0.7)
}

export function lineHasLowConfidence(line: SubtitleLine): boolean {
  return lowConfidenceWords(line).length > 0
}
