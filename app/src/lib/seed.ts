// Seed data for the vertical slice.
//
// The demo transcript is SAMPLE data written for this build — it is not the
// output of any transcription engine, and the UI labels it as demo data
// everywhere it appears. The backend step (local faster-whisper) will
// replace the fake transcription path with real results; no screen code
// changes when that happens.
import type { CaptionStyle, Project, SubtitleLine, SubtitleTrack, Word } from './types.ts'
import { uid } from './types.ts'

export const DEMO_VIDEO_DURATION_MS = 30_000

interface SeedLineSpec {
  start: number
  end: number
  text: string
  lowWord?: string
  lowConfidence?: number
}

const SEED_LINES: SeedLineSpec[] = [
  { start: 500, end: 3500, text: 'Welcome back to the channel.' },
  { start: 4000, end: 7500, text: 'Today we are adding captions to this clip.', lowWord: 'captions', lowConfidence: 0.58 },
  { start: 8000, end: 11000, text: 'Captions help more people follow along.' },
  { start: 12000, end: 15500, text: 'Even with the sound off, nothing gets lost.' },
  { start: 16000, end: 19500, text: 'You can edit any line right here.' },
  { start: 20000, end: 23000, text: 'Pick a style, change the colours, done.', lowWord: 'colours', lowConfidence: 0.64 },
  { start: 24000, end: 27000, text: 'Then export the subtitles or the video.' },
  { start: 28000, end: 30000, text: 'That is the whole loop.' },
]

function buildWords(lineId: string, spec: SeedLineSpec): Word[] {
  const parts = spec.text.split(' ')
  const span = spec.end - spec.start
  const per = span / parts.length
  let cursor = spec.start
  return parts.map((text, i) => {
    const start = Math.round(cursor)
    const end = Math.round(Math.min(spec.end, cursor + per * 0.9))
    cursor += per
    const low = spec.lowWord !== undefined && text.replace(/[^a-zA-Z]/g, '').toLowerCase() === spec.lowWord
    return {
      id: uid(),
      line_id: lineId,
      index: i,
      text,
      start_ms: start,
      end_ms: end,
      confidence: low ? (spec.lowConfidence ?? 0.6) : 0.92 + Math.random() * 0.07,
      highlighted: false,
    }
  })
}

export function buildDemoTrack(projectId: string): SubtitleTrack {
  const trackId = uid()
  const lines: SubtitleLine[] = SEED_LINES.map((spec, i) => {
    const lineId = uid()
    return {
      id: lineId,
      track_id: trackId,
      index: i,
      start_ms: spec.start,
      end_ms: spec.end,
      text: spec.text,
      speaker_label: null,
      words: buildWords(lineId, spec),
    }
  })
  return {
    id: trackId,
    project_id: projectId,
    language: 'en',
    source: 'demo',
    style_id: 'preset-clean',
    media_edit_generation: 0,
    model: null,
    lines,
  }
}

export function buildDemoProject(): Project {
  const now = new Date().toISOString()
  const projectId = uid()
  return {
    id: projectId,
    title: 'Demo — Captioning a product clip',
    aspect_ratio: '16:9',
    status: 'ready',
    duration_ms: DEMO_VIDEO_DURATION_MS,
    created_at: now,
    updated_at: now,
    edit_generation: 0,
    // Generated sample clip (public/sample-clip.mp4, made with FFmpeg:
    // 30s test pattern + tone). Regenerable — see README. The transcript
    // is still sample data, labelled as demo data in the UI.
    asset: {
      id: uid(),
      project_id: projectId,
      kind: 'video',
      filename: 'sample-clip.mp4',
      size_bytes: 1465892,
      duration_ms: DEMO_VIDEO_DURATION_MS,
      url: '/sample-clip.mp4',
    },
    track: buildDemoTrack(projectId),
  }
}

/** Original caption presets — written for this product, not Veed's. */
export const STYLE_PRESETS: CaptionStyle[] = [
  {
    id: 'preset-clean',
    name: 'Clean',
    kind: 'basic',
    font: 'Inter',
    font_size: 28,
    text_color: '#FFFFFF',
    background_color: 'rgba(0, 0, 0, 0.65)',
    highlight_color: '#FBBF24',
    animation: 'none',
    position: 'bottom',
  },
  {
    id: 'preset-bold-pop',
    name: 'Bold Pop',
    kind: 'dynamic',
    font: 'Montserrat',
    font_size: 34,
    text_color: '#FFFFFF',
    background_color: 'rgba(0, 0, 0, 0)',
    highlight_color: '#FBBF24',
    animation: 'word-pop',
    position: 'bottom',
  },
  {
    id: 'preset-karaoke',
    name: 'Karaoke',
    kind: 'dynamic',
    font: 'Roboto',
    font_size: 30,
    text_color: '#FFFFFF',
    background_color: 'rgba(0, 0, 0, 0.55)',
    highlight_color: '#4ADE80',
    animation: 'karaoke',
    position: 'bottom',
  },
  {
    id: 'preset-highlight-box',
    name: 'Highlight Box',
    kind: 'dynamic',
    font: 'Open Sans',
    font_size: 30,
    text_color: '#17191D',
    background_color: '#FBBF24',
    highlight_color: '#FFFFFF',
    animation: 'box-highlight',
    position: 'bottom',
  },
  {
    id: 'preset-minimal',
    name: 'Minimal',
    kind: 'basic',
    font: 'Inter',
    font_size: 22,
    text_color: '#FFFFFF',
    background_color: 'rgba(0, 0, 0, 0)',
    highlight_color: '#FBBF24',
    animation: 'none',
    position: 'bottom',
  },
  {
    id: 'preset-lower-third',
    name: 'Lower Third',
    kind: 'basic',
    font: 'Oswald',
    font_size: 26,
    text_color: '#FFFFFF',
    background_color: 'rgba(0, 0, 0, 0.75)',
    highlight_color: '#FBBF24',
    animation: 'none',
    position: 'bottom',
  },
]

/** Caption fonts offered by the font picker — OFL set only (see tokens.json). */
export const CAPTION_FONTS = ['Inter', 'Roboto', 'Open Sans', 'Montserrat', 'Oswald', 'Bebas Neue']

/** Languages for the auto-subtitle picker. Region is a UI hint only —
 *  Whisper takes no region (see architecture.md). */
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'it', name: 'Italian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
]
