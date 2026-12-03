// Types mirror the architecture's SQLite schema (replica/schema.sql).
// IDs are uuid-style strings; times inside media are integer milliseconds.

export type TrackSource = 'auto' | 'manual' | 'upload' | 'demo'
export type LineStatus = 'ok' | 'low-confidence'
export type AnimationKind = 'none' | 'karaoke' | 'box-highlight' | 'word-pop' | 'glide'
export type CaptionPosition = 'bottom' | 'middle' | 'top'
export type AspectRatio = '16:9' | '9:16' | '1:1'

export interface Word {
  id: string
  line_id: string
  index: number
  text: string
  start_ms: number
  end_ms: number
  confidence: number | null
  highlighted: boolean
}

export interface SubtitleLine {
  id: string
  track_id: string
  index: number
  start_ms: number
  end_ms: number
  text: string
  speaker_label: string | null
  words: Word[]
}

export interface SubtitleTrack {
  id: string
  project_id: string
  language: string
  source: TrackSource
  style_id: string | null
  media_edit_generation: number
  model: string | null
  lines: SubtitleLine[]
}

export interface CaptionStyle {
  id: string
  name: string
  kind: 'basic' | 'dynamic'
  font: string
  font_size: number
  text_color: string
  background_color: string
  highlight_color: string
  animation: AnimationKind
  position: CaptionPosition
}

export interface MediaAsset {
  id: string
  project_id: string
  kind: 'video'
  filename: string
  size_bytes: number
  duration_ms: number
  /** Object URL from the File handle. Session-only; never persisted. */
  url: string
}

export interface Project {
  id: string
  title: string
  aspect_ratio: AspectRatio
  status: 'draft' | 'ready'
  duration_ms: number
  created_at: string
  updated_at: string
  edit_generation: number
  asset: MediaAsset | null
  track: SubtitleTrack | null
}

export type JobStatus = 'queued' | 'running' | 'done' | 'failed' | 'cancelled'

export interface Job {
  id: string
  kind: 'transcribe' | 'render' | 'upload'
  status: JobStatus
  progress: number // 0–100
  label: string
  error?: string
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}
