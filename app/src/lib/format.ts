// Timecode formatting. All media times are integer milliseconds.

/** 00:01:23.450 — SRT style (comma). */
export function formatSrtTime(ms: number): string {
  const m = Math.max(0, Math.round(ms))
  const h = Math.floor(m / 3_600_000)
  const min = Math.floor((m % 3_600_000) / 60_000)
  const s = Math.floor((m % 60_000) / 1000)
  const rem = m % 1000
  const p = (n: number, w: number) => String(n).padStart(w, '0')
  return `${p(h, 2)}:${p(min, 2)}:${p(s, 2)},${p(rem, 3)}`
}

/** 00:01:23.450 — WebVTT style (dot). */
export function formatVttTime(ms: number): string {
  return formatSrtTime(ms).replace(',', '.')
}

/** 00:01:23 — short display timecode (canvas controls, ruler). */
export function formatClock(ms: number): string {
  const m = Math.max(0, Math.round(ms))
  const h = Math.floor(m / 3_600_000)
  const min = Math.floor((m % 3_600_000) / 60_000)
  const s = Math.floor((m % 60_000) / 1000)
  const p = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${p(h)}:${p(min)}:${p(s)}` : `${p(min)}:${p(s)}`
}

/** "1:23" or "1:02:03" — compact duration for cards. */
export function formatDuration(ms: number): string {
  return formatClock(ms)
}

/** Human file size: "12.4 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}
