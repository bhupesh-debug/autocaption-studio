// Subtitles panel (S10) — Auto Subtitle, language picker, manual entry,
// download menu. Translation and SRT import are later milestones.
import { useState } from 'react'
import { Download, FileUp, Languages, Sparkles } from 'lucide-react'
import type { Project } from '../lib/types.ts'
import { LANGUAGES } from '../lib/seed.ts'
import { downloadText, serializeSRT, serializeTXT, serializeVTT } from '../lib/serializers.ts'
import { useStudio } from '../lib/store.ts'
import { Button, ProgressBar, Select, Toggle } from './ui.tsx'
import { TranscriptPanel } from './TranscriptPanel.tsx'

export function SubtitlesPanel({ project }: { project: Project }) {
  const { job, startTranscription, pushToast } = useStudio()
  const [language, setLanguage] = useState('en')
  const [detectSpeakers, setDetectSpeakers] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const track = project.track
  const transcribing = job?.kind === 'transcribe' && job.status === 'running'
  const hasVideo = project.asset !== null

  function runAuto(): void {
    if (!hasVideo) {
      pushToast({ kind: 'warning', message: 'Upload a video first — Auto Subtitle needs media to work on.' })
      return
    }
    startTranscription(project.id, language)
  }

  function download(format: 'srt' | 'vtt' | 'txt'): void {
    if (!track || track.lines.length === 0) {
      pushToast({ kind: 'warning', message: 'Nothing to download yet — generate or add subtitles first.' })
      return
    }
    const base = project.title.replace(/[^\w-]+/g, '-').toLowerCase()
    if (format === 'srt') downloadText(`${base}.srt`, serializeSRT(track.lines), 'text/plain')
    if (format === 'vtt') downloadText(`${base}.vtt`, serializeVTT(track.lines), 'text/vtt')
    if (format === 'txt') downloadText(`${base}.txt`, serializeTXT(track.lines), 'text/plain')
    pushToast({ kind: 'success', message: `Downloaded ${base}.${format}.` })
    setMenuOpen(false)
  }

  return (
    <div className="flex flex-col">
      <div className="space-y-4 border-b border-border p-4">
        <h3 className="text-base font-semibold text-text">Subtitles</h3>

        {track?.source === 'demo' && (
          <p role="note" className="rounded-md bg-warning-surface px-3 py-2 text-sm text-warning">
            Demo transcript — sample data, not a real transcription. Connect the local engine (backend step) for real
            results.
          </p>
        )}

        <Select label="Language" value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name}
            </option>
          ))}
        </Select>
        <p className="-mt-2 text-sm text-muted">
          Region is not a setting here — Whisper detects the language from the audio and takes no region.
        </p>

        <Toggle
          label="Detect speakers"
          checked={detectSpeakers}
          onChange={setDetectSpeakers}
          hint="Adds a speaker label per line. Speaker labels are manual at v1 — the local engine does not diarise yet."
        />

        <Button onClick={runAuto} disabled={transcribing || !hasVideo} loading={transcribing} className="w-full">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {track ? 'Regenerate subtitles' : 'Auto Subtitle'}
        </Button>
        {!hasVideo && <p className="text-sm text-muted">Upload a video to enable Auto Subtitle.</p>}

        {transcribing && job && <ProgressBar label={job.label} value={job.progress} />}

        <div className="relative">
          <Button variant="secondary" className="w-full" onClick={() => setMenuOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menuOpen}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Download subtitles
          </Button>
          {menuOpen && (
            <div role="menu" aria-label="Download formats" className="absolute right-0 z-10 mt-1 w-56 rounded-md border border-border bg-surface-raised shadow-pop">
              {(['srt', 'vtt', 'txt'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="menuitem"
                  onClick={() => download(f)}
                  className="block w-full px-3 py-2 text-left text-sm text-text hover:bg-surface"
                >
                  {f.toUpperCase()} — {f === 'srt' ? 'Subtitle file' : f === 'vtt' ? 'WebVTT for players' : 'Plain transcript'}
                </button>
              ))}
              <p className="border-t border-border px-3 py-2 text-xs text-muted">
                Every format is available here — no paid tier locks downloads in this product.
              </p>
            </div>
          )}
        </div>

        <div className="rounded-md bg-surface p-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-text">
            <FileUp className="h-4 w-4" aria-hidden="true" />
            Upload a subtitle file
          </p>
          <p className="mt-1 text-sm text-muted">
            SRT/VTT import with strict validation lands in the next milestone. For now, paste lines into the transcript
            with “Add line at playhead”.
          </p>
        </div>

        <div className="rounded-md bg-surface p-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-text">
            <Languages className="h-4 w-4" aria-hidden="true" />
            Translate
          </p>
          <p className="mt-1 text-sm text-muted">
            Translation runs offline on the local engine (Argos Translate) in the next milestone — no paid translation
            service is used.
          </p>
        </div>
      </div>

      <TranscriptPanel project={project} />
    </div>
  )
}
