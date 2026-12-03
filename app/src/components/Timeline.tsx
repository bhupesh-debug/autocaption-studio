// Timeline — ruler, video track, subtitle track, playhead.
// Click the ruler to seek; click a block to select it and seek to its start;
// drag a block to retime it; arrow keys nudge the selected block.
import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Scissors } from 'lucide-react'
import type { Project, SubtitleLine } from '../lib/types.ts'
import { db } from '../lib/data.ts'
import { formatClock } from '../lib/format.ts'
import { lineHasLowConfidence } from '../lib/caption.ts'
import { useStudio } from '../lib/store.ts'
import { cn } from '../lib/cn.ts'
import { Slider } from './ui.tsx'

interface TimelineProps {
  project: Project
  height: number
  onHeightChange: (h: number) => void
}

export function Timeline({ project, height, onHeightChange }: TimelineProps) {
  const { currentTimeMs, setCurrentTime, selectedLineId, selectLine, refresh, pushToast } = useStudio()
  const [zoom, setZoom] = useState(100)
  const [dragging, setDragging] = useState<{ lineId: string; startX: number; origStart: number } | null>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const track = project.track
  const durationMs = Math.max(1000, project.asset?.duration_ms ?? project.duration_ms)
  const [trackWidth, setTrackWidth] = useState(800)
  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setTrackWidth(el.clientWidth))
    ro.observe(el)
    setTrackWidth(el.clientWidth)
    return () => ro.disconnect()
  }, [])
  const pxPerMs = (trackWidth / durationMs) * (zoom / 100)

  const desync = track !== null && track !== undefined && track.media_edit_generation !== project.edit_generation

  function seekFromEvent(e: React.MouseEvent): void {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect) return
    const ratio = (e.clientX - rect.left) / rect.width
    setCurrentTime(Math.max(0, Math.min(durationMs, ratio * durationMs)))
  }

  function onBlockPointerDown(e: React.PointerEvent, line: SubtitleLine): void {
    e.stopPropagation()
    selectLine(line.id)
    setCurrentTime(line.start_ms)
    setDragging({ lineId: line.id, startX: e.clientX, origStart: line.start_ms })
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  function onBlockPointerMove(e: React.PointerEvent): void {
    if (!dragging || !track) return
    const deltaMs = (e.clientX - dragging.startX) / pxPerMs
    const line = track.lines.find((l) => l.id === dragging.lineId)
    if (!line) return
    const nextStart = Math.max(0, Math.min(durationMs - (line.end_ms - line.start_ms), dragging.origStart + deltaMs))
    db.shiftLine(track.id, line.id, nextStart - line.start_ms)
    refresh()
  }

  function onBlockPointerUp(): void {
    setDragging(null)
  }

  function nudgeSelected(deltaMs: number): void {
    if (!track || !selectedLineId) return
    db.shiftLine(track.id, selectedLineId, deltaMs)
    refresh()
  }

  function splitAtPlayhead(): void {
    if (!track || !selectedLineId) return
    const line = track.lines.find((l) => l.id === selectedLineId)
    if (!line) return
    if (currentTimeMs <= line.start_ms + 200 || currentTimeMs >= line.end_ms - 200) {
      pushToast({ kind: 'warning', message: 'Move the playhead inside the selected line to split it.' })
      return
    }
    db.splitLineAt(track.id, selectedLineId, currentTimeMs)
    refresh()
    pushToast({ kind: 'success', message: 'Line split at the playhead.' })
  }

  const ticks: number[] = useMemo(() => {
    const step = durationMs > 120_000 ? 30_000 : durationMs > 30_000 ? 10_000 : 5_000
    const out: number[] = []
    for (let t = 0; t <= durationMs; t += step) out.push(t)
    return out
  }, [durationMs])

  return (
    <section aria-label="Timeline" className="flex flex-col border-t border-border bg-surface" style={{ height }}>
      <div className="flex items-center gap-4 border-b border-border px-3 py-1.5">
        <span className="text-sm font-semibold text-text">Timeline</span>
        {desync && (
          <span role="alert" className="inline-flex items-center gap-1 rounded-full bg-warning-surface px-2 py-0.5 text-xs font-semibold text-warning">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            Video edited after subtitling — regenerate subtitles
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={splitAtPlayhead}
            disabled={!selectedLineId}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-sm text-text hover:bg-surface-raised disabled:opacity-50 disabled:pointer-events-none"
          >
            <Scissors className="h-4 w-4" aria-hidden="true" />
            Split at playhead
          </button>
          <div className="w-40">
            <Slider label="Timeline zoom" value={zoom} min={50} max={300} step={10} onChange={setZoom} formatValue={(v) => `${v}%`} />
          </div>
        </div>
      </div>

      <div className="relative flex-1 overflow-x-auto overflow-y-hidden" ref={trackRef}>
        <div className="relative h-full min-w-full" style={{ width: `${Math.max(100, zoom)}%` }}>
          {/* Ruler */}
          <div
            className="relative h-6 cursor-pointer border-b border-border bg-surface-raised"
            onClick={seekFromEvent}
            role="slider"
            aria-label="Seek by time"
            aria-valuemin={0}
            aria-valuemax={Math.round(durationMs)}
            aria-valuenow={Math.round(currentTimeMs)}
            aria-valuetext={formatClock(currentTimeMs)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') setCurrentTime(currentTimeMs - 1000)
              if (e.key === 'ArrowRight') setCurrentTime(currentTimeMs + 1000)
            }}
          >
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute top-0 font-mono text-xs text-muted"
                style={{ left: `${(t / durationMs) * 100}%`, transform: 'translateX(2px)' }}
              >
                {formatClock(t)}
              </span>
            ))}
          </div>

          {/* Video track */}
          <div className="relative mx-0 mt-2 h-12 rounded-md border border-border bg-surface-raised">
            <span className="absolute left-2 top-1 text-xs font-semibold text-muted">Video</span>
            {project.asset && (
              <span className="absolute bottom-1 left-2 truncate font-mono text-xs text-muted">{project.asset.filename}</span>
            )}
            {!project.asset && <span className="absolute inset-0 flex items-center justify-center text-xs text-muted">No video — upload one to start</span>}
          </div>

          {/* Subtitle track */}
          <div
            className="relative mt-2 h-10 rounded-md border border-border bg-surface-raised"
            role="listbox"
            aria-label="Subtitle lines"
            aria-activedescendant={selectedLineId ?? undefined}
          >
            <span className="absolute -top-5 left-2 text-xs font-semibold text-muted">Subtitles</span>
            {!track && (
              <span className="absolute inset-0 flex items-center justify-center text-xs text-muted">
                No subtitles yet — run Auto Subtitle or add lines manually
              </span>
            )}
            {track?.lines.map((line) => {
              const left = (line.start_ms / durationMs) * 100
              const width = Math.max(1.5, ((line.end_ms - line.start_ms) / durationMs) * 100)
              const selected = selectedLineId === line.id
              const low = lineHasLowConfidence(line)
              return (
                <div
                  key={line.id}
                  role="option"
                  aria-selected={selected}
                  aria-label={`Line ${line.index + 1}: ${line.text}`}
                  tabIndex={0}
                  onPointerDown={(e) => onBlockPointerDown(e, line)}
                  onPointerMove={onBlockPointerMove}
                  onPointerUp={onBlockPointerUp}
                  onClick={() => {
                    selectLine(line.id)
                    setCurrentTime(line.start_ms)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      selectLine(line.id)
                      setCurrentTime(line.start_ms)
                    }
                    if (e.key === 'ArrowLeft') {
                      e.preventDefault()
                      if (selected) nudgeSelected(e.shiftKey ? -1000 : -33)
                    }
                    if (e.key === 'ArrowRight') {
                      e.preventDefault()
                      if (selected) nudgeSelected(e.shiftKey ? 1000 : 33)
                    }
                    if (e.key === 'Delete' && selected) {
                      db.deleteLine(track.id, line.id)
                      selectLine(null)
                      refresh()
                    }
                  }}
                  className={cn(
                    'absolute top-1 flex h-8 cursor-grab items-center overflow-hidden rounded-sm border px-1 text-xs',
                    selected ? 'border-accent bg-accent-soft' : 'border-border bg-surface',
                    low && 'border-l-4 border-l-warning bg-warning-surface',
                    dragging?.lineId === line.id && 'cursor-grabbing shadow-pop',
                  )}
                  style={{ left: `${left}%`, width: `${width}%` }}
                  title={line.text}
                >
                  <span className="truncate">{line.text}</span>
                </div>
              )
            })}
          </div>

          {/* Playhead */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-accent"
            style={{ left: `${(currentTimeMs / durationMs) * 100}%` }}
          >
            <span className="absolute -top-0 -left-[5px] block h-3 w-3 rounded-full bg-accent ring-2 ring-on-accent" />
          </div>
        </div>
      </div>

      {/* Resize handle */}
      <div
        role="separator"
        aria-label="Resize timeline"
        aria-orientation="horizontal"
        className="h-2 cursor-ns-resize bg-surface-sunken hover:bg-border"
        onPointerDown={(e) => {
          const startY = e.clientY
          const startH = height
          const move = (ev: PointerEvent) => {
            onHeightChange(Math.max(140, Math.min(320, startH + (startY - ev.clientY))))
          }
          const up = () => {
            window.removeEventListener('pointermove', move)
            window.removeEventListener('pointerup', up)
          }
          window.addEventListener('pointermove', move)
          window.addEventListener('pointerup', up)
        }}
      />
      <span className="sr-only">Timeline height {height}px. Drag the handle above the timeline to resize between 140 and 320 pixels.</span>
    </section>
  )
}
