// Real client-side serialisation of subtitle lines.
// These are the same formats the backend will write server-side; the
// functions are pure, so the backend step can reuse them unchanged.
import type { SubtitleLine } from './types.ts'
import { formatSrtTime, formatVttTime } from './format.ts'

function sorted(lines: SubtitleLine[]): SubtitleLine[] {
  return [...lines].sort((a, b) => a.start_ms - b.start_ms || a.index - b.index)
}

/** Standard SRT: number, start --> end, text, blank line. */
export function serializeSRT(lines: SubtitleLine[]): string {
  return sorted(lines)
    .map(
      (l, i) =>
        `${i + 1}\n${formatSrtTime(l.start_ms)} --> ${formatSrtTime(l.end_ms)}\n${l.text.trim()}\n`,
    )
    .join('\n')
}

/** WebVTT for HTML5 players. */
export function serializeVTT(lines: SubtitleLine[]): string {
  const body = sorted(lines)
    .map(
      (l) => `${formatVttTime(l.start_ms)} --> ${formatVttTime(l.end_ms)}\n${l.text.trim()}\n`,
    )
    .join('\n')
  return `WEBVTT\n\n${body}`
}

/** Plain-text transcript, one line per subtitle line, with timecodes. */
export function serializeTXT(lines: SubtitleLine[]): string {
  return sorted(lines)
    .map((l) => `[${formatSrtTime(l.start_ms).slice(0, 8)}] ${l.text.trim()}`)
    .join('\n')
}

/** Trigger a browser download of generated text. */
export function downloadText(filename: string, text: string, mime: string): void {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
