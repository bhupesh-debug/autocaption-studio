// Transcript panel (S11) — line list with inline editing, low-confidence
// flagging, split/delete/add, and click-to-seek.
import { useState } from 'react'
import { Plus, Scissors, Trash2 } from 'lucide-react'
import type { Project, SubtitleLine } from '../lib/types.ts'
import { db } from '../lib/data.ts'
import { formatClock } from '../lib/format.ts'
import { lowConfidenceWords } from '../lib/caption.ts'
import { useStudio } from '../lib/store.ts'
import { cn } from '../lib/cn.ts'
import { Button } from './ui.tsx'

function LineRow({ project, line, selected, onSeek }: { project: Project; line: SubtitleLine; selected: boolean; onSeek: (ms: number) => void }) {
  const { refresh, selectLine, pushToast } = useStudio()
  const [text, setText] = useState(line.text)
  const [editing, setEditing] = useState(false)
  const track = project.track
  if (!track) return null

  const lowWords = new Set(lowConfidenceWords(line).map((w) => w.text))

  function commit(): void {
    setEditing(false)
    if (text.trim() !== line.text) {
      db.patchLine(track!.id, line.id, { text: text.trim() || line.text })
      refresh()
    }
  }

  return (
    <li
      className={cn(
        'rounded-md border px-3 py-2',
        selected ? 'border-accent bg-accent-soft' : 'border-transparent hover:bg-surface-raised',
      )}
      onClick={() => {
        selectLine(line.id)
        onSeek(line.start_ms)
      }}
    >
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-xs text-muted">
          {formatClock(line.start_ms)} – {formatClock(line.end_ms)}
        </span>
        {line.speaker_label && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">{line.speaker_label}</span>}
        <span className="ml-auto flex gap-1">
          <button
            type="button"
            aria-label={`Split line ${line.index + 1} at the playhead`}
            title="Split at playhead"
            onClick={(e) => {
              e.stopPropagation()
              const { currentTimeMs } = useStudio.getState()
              if (currentTimeMs <= line.start_ms + 200 || currentTimeMs >= line.end_ms - 200) {
                pushToast({ kind: 'warning', message: 'Move the playhead inside the line to split it.' })
                return
              }
              db.splitLineAt(track.id, line.id, currentTimeMs)
              refresh()
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-muted hover:bg-surface hover:text-text"
          >
            <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Delete line ${line.index + 1}`}
            title="Delete line"
            onClick={(e) => {
              e.stopPropagation()
              db.deleteLine(track.id, line.id)
              selectLine(null)
              refresh()
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-sm text-muted hover:bg-danger-surface hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </span>
      </div>
      {editing ? (
        <input
          aria-label={`Edit line ${line.index + 1} text`}
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
            if (e.key === 'Escape') {
              setText(line.text)
              setEditing(false)
            }
          }}
          onClick={(e) => e.stopPropagation()}
          className="mt-1 w-full rounded-sm border border-accent bg-surface-raised px-2 py-1 text-sm text-text"
        />
      ) : (
        <p
          className="mt-1 cursor-text text-sm text-text"
          onClick={(e) => {
            e.stopPropagation()
            setText(line.text)
            setEditing(true)
          }}
          title="Click to edit"
        >
          {line.words.length > 0
            ? line.words.map((w) => {
                const low = lowWords.has(w.text)
                return (
                  <span
                    key={w.id}
                    className={low ? 'text-warning underline decoration-warning decoration-dotted underline-offset-2' : undefined}
                    title={low ? 'Low confidence — check this word' : undefined}
                  >
                    {w.text}{' '}
                  </span>
                )
              })
            : line.text}
        </p>
      )}
      {lowWords.size > 0 && (
        <p className="mt-1 text-xs text-warning">
          {lowWords.size} low-confidence word{lowWords.size > 1 ? 's' : ''} — check {[...lowWords].join(', ')}.
        </p>
      )}
    </li>
  )
}

export function TranscriptPanel({ project }: { project: Project }) {
  const { selectedLineId, setCurrentTime, refresh } = useStudio()
  const track = project.track

  if (!track) {
    return (
      <div className="p-4 text-sm text-muted">
        No subtitles yet. Run Auto Subtitle from the Subtitles tab, or add a line manually below.
      </div>
    )
  }

  return (
    <div>
      <ul className="space-y-1 p-2">
        {track.lines.map((line) => (
          <LineRow key={line.id} project={project} line={line} selected={selectedLineId === line.id} onSeek={setCurrentTime} />
        ))}
      </ul>
      <div className="border-t border-border p-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            const at = useStudio.getState().currentTimeMs
            const end = Math.min(project.duration_ms, at + 3000)
            db.addLine(track.id, at, Math.max(at + 500, end), 'New line')
            refresh()
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add line at playhead
        </Button>
      </div>
    </div>
  )
}
