// Export modal (S14) — subtitle file downloads (real, client-side) and
// the burn-in render, which needs the local engine (backend step).
import { useState } from 'react'
import { Download, FileVideo } from 'lucide-react'
import type { Project } from '../lib/types.ts'
import { downloadText, serializeSRT, serializeTXT, serializeVTT } from '../lib/serializers.ts'
import { useStudio } from '../lib/store.ts'
import { Button, Modal, SegmentedControl, Toggle } from './ui.tsx'

type Resolution = '720p' | '1080p' | '4K'

export function ExportModal({ project, open, onClose }: { project: Project; open: boolean; onClose: () => void }) {
  const { pushToast } = useStudio()
  const [resolution, setResolution] = useState<Resolution>('1080p')
  const [burn, setBurn] = useState(true)

  const track = project.track
  const hasLines = (track?.lines.length ?? 0) > 0
  const base = project.title.replace(/[^\w-]+/g, '-').toLowerCase()

  function download(format: 'srt' | 'vtt' | 'txt'): void {
    if (!track || !hasLines) {
      pushToast({ kind: 'warning', message: 'Nothing to export yet — generate or add subtitles first.' })
      return
    }
    if (format === 'srt') downloadText(`${base}.srt`, serializeSRT(track.lines), 'text/plain')
    if (format === 'vtt') downloadText(`${base}.vtt`, serializeVTT(track.lines), 'text/vtt')
    if (format === 'txt') downloadText(`${base}.txt`, serializeTXT(track.lines), 'text/plain')
    pushToast({ kind: 'success', message: `Downloaded ${base}.${format}.` })
  }

  return (
    <Modal open={open} onClose={onClose} title="Export">
      <div className="space-y-5">
        <SegmentedControl<Resolution>
          label="Resolution"
          options={[
            { value: '720p', label: '720p' },
            { value: '1080p', label: '1080p' },
            { value: '4K', label: '4K' },
          ]}
          value={resolution}
          onChange={setResolution}
        />
        {resolution === '4K' && (
          <p role="note" className="rounded-md bg-warning-surface px-3 py-2 text-sm text-warning">
            4K burn-in is slow and memory-heavy — 1080p is the default. A disk-space check runs before rendering.
          </p>
        )}

        <Toggle
          label="Burn subtitles into the video"
          checked={burn}
          onChange={setBurn}
          hint="Renders an MP4 with the captions baked in, in the style you picked."
          disabled={!hasLines}
          disabledReason={!hasLines ? 'Needs a subtitle track first.' : undefined}
        />

        <div className="rounded-md border border-border p-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-text">
            <FileVideo className="h-4 w-4" aria-hidden="true" />
            Burned-in video
          </p>
          <p className="mt-1 text-sm text-muted">
            Burn-in rendering runs on the local engine (FFmpeg) — that is the backend step and is not connected yet.
            Subtitle files below are ready now.
          </p>
          <Button
            variant="secondary"
            className="mt-3 w-full"
            disabled
            onClick={() => undefined}
            title="Burn-in needs the local engine"
          >
            Render MP4 ({resolution}) — engine not connected
          </Button>
        </div>

        <div>
          <p className="text-sm font-semibold text-text">Subtitle files</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(['srt', 'vtt', 'txt'] as const).map((f) => (
              <Button key={f} variant="secondary" disabled={!hasLines} onClick={() => download(f)}>
                <Download className="h-4 w-4" aria-hidden="true" />
                {f.toUpperCase()}
              </Button>
            ))}
          </div>
          {!hasLines && <p className="mt-2 text-sm text-muted">Generate or add subtitles to enable downloads.</p>}
        </div>
      </div>
    </Modal>
  )
}
