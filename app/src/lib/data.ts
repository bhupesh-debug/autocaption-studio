// Fake data layer — same function signatures as the architecture's API
// (replica/architecture.md), backed by in-memory state + seed data.
//
// The backend step replaces this module with calls to the local FastAPI
// sidecar (POST /api/projects/{id}/transcribe etc.). No screen code calls
// anything in here directly — screens go through the zustand store
// (store.ts), which is the seam the real sidecar plugs into.
import type { CaptionStyle, Job, MediaAsset, Project, SubtitleLine, SubtitleTrack } from './types.ts'
import { uid } from './types.ts'
import { buildDemoProject, buildDemoTrack, STYLE_PRESETS } from './seed.ts'

export const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm', 'video/x-matroska']
export const ACCEPTED_EXTENSIONS = ['mp4', 'mov', 'avi', 'webm', 'mkv']

export function isAcceptedVideo(file: File): boolean {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  return ACCEPTED_VIDEO_TYPES.includes(file.type) || ACCEPTED_EXTENSIONS.includes(ext)
}

class FakeDataLayer {
  private projects: Project[] = [buildDemoProject()]
  private jobs: Job[] = []
  private listeners = new Set<() => void>()

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn())
  }

  // — projects (GET /api/projects, POST /api/projects, GET /api/projects/{id}) —
  listProjects(): Project[] {
    return [...this.projects].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))
  }

  getProject(id: string): Project | undefined {
    return this.projects.find((p) => p.id === id)
  }

  createProject(title: string): Project {
    const now = new Date().toISOString()
    const project: Project = {
      id: uid(),
      title: title.trim() || 'Untitled project',
      aspect_ratio: '16:9',
      status: 'draft',
      duration_ms: 0,
      created_at: now,
      updated_at: now,
      edit_generation: 0,
      asset: null,
      track: null,
    }
    this.projects.unshift(project)
    this.emit()
    return project
  }

  renameProject(id: string, title: string): void {
    const p = this.getProject(id)
    if (p && title.trim()) {
      p.title = title.trim()
      p.updated_at = new Date().toISOString()
      this.emit()
    }
  }

  deleteProject(id: string): void {
    const p = this.getProject(id)
    if (p?.asset?.url) URL.revokeObjectURL(p.asset.url)
    this.projects = this.projects.filter((x) => x.id !== id)
    this.emit()
  }

  setAspectRatio(id: string, ratio: Project['aspect_ratio']): void {
    const p = this.getProject(id)
    if (p) {
      p.aspect_ratio = ratio
      p.updated_at = new Date().toISOString()
      this.emit()
    }
  }

  // — assets (POST /api/projects/{id}/assets) —
  uploadAsset(projectId: string, file: File): MediaAsset {
    const p = this.getProject(projectId)
    if (!p) throw new Error('Project not found')
    if (p.asset?.url) URL.revokeObjectURL(p.asset.url)
    const asset: MediaAsset = {
      id: uid(),
      project_id: projectId,
      kind: 'video',
      filename: file.name,
      size_bytes: file.size,
      duration_ms: 0,
      url: URL.createObjectURL(file),
    }
    p.asset = asset
    p.status = 'draft'
    p.updated_at = new Date().toISOString()
    this.emit()
    return asset
  }

  setAssetDuration(projectId: string, durationMs: number): void {
    const p = this.getProject(projectId)
    if (p?.asset) {
      p.asset.duration_ms = durationMs
      p.duration_ms = durationMs
      this.emit()
    }
  }

  // — transcription (POST /api/projects/{id}/transcribe, GET /api/jobs/{id}) —
  // FAKE: simulates a job with per-segment progress, then attaches the demo
  // transcript, honestly labelled as demo data. The real sidecar returns
  // real segments; the job shape is identical.
  startTranscription(
    projectId: string,
    opts: { language: string },
    onProgress: (job: Job) => void,
  ): Job {
    const job: Job = {
      id: uid(),
      kind: 'transcribe',
      status: 'running',
      progress: 0,
      label: `Transcribing (${opts.language}) — demo engine`,
    }
    this.jobs.push(job)
    const total = 4200
    const started = Date.now()
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - started
      job.progress = Math.min(96, Math.round((elapsed / total) * 100))
      job.label = `Transcribing (${opts.language}) — demo engine · ${job.progress}%`
      onProgress({ ...job })
      if (elapsed >= total) {
        window.clearInterval(timer)
        const p = this.getProject(projectId)
        if (p) {
          const track = buildDemoTrack(projectId)
          track.language = opts.language
          track.model = 'demo-seed'
          p.track = track
          p.status = 'ready'
          p.updated_at = new Date().toISOString()
          this.emit()
        }
        job.status = 'done'
        job.progress = 100
        job.label = 'Transcription complete — demo data'
        onProgress({ ...job })
      }
    }, 120)
    return job
  }

  // — tracks (GET /api/tracks/{id}, PATCH lines, split, delete, add) —
  getTrack(projectId: string): SubtitleTrack | undefined {
    return this.getProject(projectId)?.track ?? undefined
  }

  patchLine(trackId: string, lineId: string, patch: Partial<Pick<SubtitleLine, 'text' | 'start_ms' | 'end_ms'>>): void {
    const line = this.findLine(trackId, lineId)
    if (!line) return
    if (patch.text !== undefined) line.text = patch.text
    if (patch.start_ms !== undefined) line.start_ms = Math.max(0, Math.round(patch.start_ms))
    if (patch.end_ms !== undefined) line.end_ms = Math.max(line.start_ms + 100, Math.round(patch.end_ms))
    // Keep words in sync for the edited text: re-split naively across the
    // line's span when the text changes (word times are estimates here).
    if (patch.text !== undefined) this.retimeWords(line)
    this.touchProject(trackId)
  }

  splitLineAt(trackId: string, lineId: string, atMs: number): void {
    const track = this.findTrack(trackId)
    const line = track?.lines.find((l) => l.id === lineId)
    if (!track || !line) return
    if (atMs <= line.start_ms + 200 || atMs >= line.end_ms - 200) return
    const words = line.words
    const firstWords = words.filter((w) => w.start_ms < atMs)
    const secondWords = words.filter((w) => w.start_ms >= atMs)
    const firstText = firstWords.map((w) => w.text).join(' ') || line.text.slice(0, Math.floor(line.text.length / 2))
    const secondText = secondWords.map((w) => w.text).join(' ') || line.text.slice(Math.floor(line.text.length / 2))
    const first: SubtitleLine = { ...line, id: uid(), end_ms: atMs, text: firstText, words: firstWords }
    const second: SubtitleLine = { ...line, id: uid(), start_ms: atMs, text: secondText, words: secondWords }
    const idx = track.lines.indexOf(line)
    track.lines.splice(idx, 1, first, second)
    track.lines.forEach((l, i) => {
      l.index = i
    })
    this.touchProject(trackId)
  }

  deleteLine(trackId: string, lineId: string): void {
    const track = this.findTrack(trackId)
    if (!track) return
    track.lines = track.lines.filter((l) => l.id !== lineId)
    track.lines.forEach((l, i) => {
      l.index = i
    })
    this.touchProject(trackId)
  }

  addLine(trackId: string, startMs: number, endMs: number, text: string): SubtitleLine | undefined {
    const track = this.findTrack(trackId)
    if (!track) return undefined
    const line: SubtitleLine = {
      id: uid(),
      track_id: trackId,
      index: track.lines.length,
      start_ms: Math.round(startMs),
      end_ms: Math.round(endMs),
      text: text.trim() || 'New line',
      speaker_label: null,
      words: [],
    }
    track.lines.push(line)
    track.lines.sort((a, b) => a.start_ms - b.start_ms)
    track.lines.forEach((l, i) => {
      l.index = i
    })
    this.touchProject(trackId)
    return line
  }

  shiftLine(trackId: string, lineId: string, deltaMs: number): void {
    const line = this.findLine(trackId, lineId)
    if (!line) return
    const nextStart = Math.max(0, line.start_ms + deltaMs)
    const nextEnd = Math.max(nextStart + 100, line.end_ms + deltaMs)
    const shift = nextStart - line.start_ms
    line.start_ms = nextStart
    line.end_ms = nextEnd
    line.words.forEach((w) => {
      w.start_ms = Math.max(0, w.start_ms + shift)
      w.end_ms = Math.max(w.start_ms + 40, w.end_ms + shift)
    })
    this.touchProject(trackId)
  }

  // — styles (GET /api/styles/presets, PATCH /api/tracks/{id}/style) —
  listStylePresets(): CaptionStyle[] {
    return STYLE_PRESETS
  }

  attachStyle(trackId: string, styleId: string): void {
    const track = this.findTrack(trackId)
    if (track) {
      track.style_id = styleId
      this.touchProject(trackId)
    }
  }

  private findTrack(trackId: string): SubtitleTrack | undefined {
    for (const p of this.projects) {
      if (p.track?.id === trackId) return p.track
    }
    return undefined
  }

  private findLine(trackId: string, lineId: string): SubtitleLine | undefined {
    return this.findTrack(trackId)?.lines.find((l) => l.id === lineId)
  }

  private retimeWords(line: SubtitleLine): void {
    const parts = line.text.split(' ').filter(Boolean)
    if (parts.length === 0) {
      line.words = []
      return
    }
    const span = line.end_ms - line.start_ms
    const per = span / parts.length
    let cursor = line.start_ms
    line.words = parts.map((text, i) => {
      const start = Math.round(cursor)
      const end = Math.round(Math.min(line.end_ms, cursor + per * 0.9))
      cursor += per
      return { id: uid(), line_id: line.id, index: i, text, start_ms: start, end_ms: end, confidence: null, highlighted: false }
    })
  }

  private touchProject(trackId: string): void {
    for (const p of this.projects) {
      if (p.track?.id === trackId) {
        p.updated_at = new Date().toISOString()
        break
      }
    }
    this.emit()
  }
}

export const db = new FakeDataLayer()
