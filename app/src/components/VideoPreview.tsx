// Video preview with the live caption overlay.
// The overlay is styled from the caption style (user data), not UI tokens.
import { useEffect, useRef, type CSSProperties } from 'react'
import { Pause, Play, Volume2 } from 'lucide-react'
import type { CaptionStyle, Project } from '../lib/types.ts'
import { activeLineAt, activeWordAt } from '../lib/caption.ts'
import { formatClock } from '../lib/format.ts'
import { useStudio } from '../lib/store.ts'
import { cn } from '../lib/cn.ts'

function captionPositionClass(position: CaptionStyle['position']): string {
  if (position === 'top') return 'top-[8%] items-start'
  if (position === 'middle') return 'top-1/2 -translate-y-1/2 items-center'
  return 'bottom-[8%] items-end'
}

export function CaptionOverlay({
  project,
  style,
  currentTimeMs,
}: {
  project: Project
  style: CaptionStyle
  currentTimeMs: number
}) {
  const line = project.track ? activeLineAt(project.track.lines, currentTimeMs) : undefined
  if (!line) return null
  const activeWord = activeWordAt(line, currentTimeMs)
  const words = line.words.length > 0 ? line.words : null

  const base: CSSProperties = {
    fontFamily: `'${style.font}', sans-serif`,
    fontSize: `${style.font_size}px`,
    lineHeight: 1.25,
    color: style.text_color,
    backgroundColor: style.background_color,
    padding: '4px 10px',
    borderRadius: 6,
    textAlign: 'center',
    maxWidth: '90%',
  }

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-x-0 flex justify-center px-4', captionPositionClass(style.position))}
    >
      <span style={base}>
        {words
          ? words.map((w) => {
              const isActive = activeWord?.id === w.id
              const wordStyle: CSSProperties = {}
              if (style.animation === 'karaoke' && isActive) {
                wordStyle.color = style.highlight_color
              }
              if (style.animation === 'box-highlight' && isActive) {
                wordStyle.backgroundColor = style.highlight_color
                wordStyle.color = style.text_color
                wordStyle.borderRadius = 4
                wordStyle.padding = '0 2px'
              }
              if (style.animation === 'word-pop' && isActive) {
                wordStyle.display = 'inline-block'
                wordStyle.transform = 'scale(1.18)'
                wordStyle.color = style.highlight_color
              }
              if (style.animation === 'glide' && isActive) {
                wordStyle.color = style.highlight_color
              }
              return (
                <span key={w.id} style={wordStyle} className="transition-all duration-100 ease-app">
                  {w.text}{' '}
                </span>
              )
            })
          : line.text}
      </span>
    </div>
  )
}

export function VideoPreview({ project, style }: { project: Project; style: CaptionStyle }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { currentTimeMs, playing, setCurrentTime, setPlaying, setAssetDuration } = useStudio()

  // Keep the <video> element in sync with store playback state.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (playing) {
      void v.play().catch(() => setPlaying(false))
    } else {
      v.pause()
    }
  }, [playing, setPlaying])

  // Seek when the store time jumps (timeline click, transcript click).
  useEffect(() => {
    const v = videoRef.current
    if (!v || !project.asset) return
    if (Math.abs(v.currentTime * 1000 - currentTimeMs) > 350) {
      v.currentTime = currentTimeMs / 1000
    }
  }, [currentTimeMs, project.asset])

  const durationMs = project.asset?.duration_ms ?? project.duration_ms

  if (!project.asset) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-surface-sunken p-6 text-center">
        <p className="text-base font-semibold text-text">No video in this project yet</p>
        <p className="max-w-md text-sm text-muted">
          Upload a video to see it here with live captions. The demo transcript is already loaded, so captions will
          appear as soon as a video plays.
        </p>
      </div>
    )
  }

  const aspect =
    project.aspect_ratio === '9:16' ? 'aspect-[9/16] max-h-full' : project.aspect_ratio === '1:1' ? 'aspect-square max-h-full' : 'aspect-video w-full'

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-sunken p-4">
      <div className={cn('relative overflow-hidden rounded-md bg-black', aspect)} style={{ maxWidth: '100%' }}>
        <video
          ref={videoRef}
          src={project.asset.url}
          className="h-full w-full object-contain"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime * 1000)}
          onLoadedMetadata={(e) => {
            const ms = Math.round(e.currentTarget.duration * 1000)
            if (ms > 0 && project.asset && project.asset.duration_ms !== ms) setAssetDuration(project.id, ms)
          }}
          onEnded={() => setPlaying(false)}
          onClick={() => setPlaying(!playing)}
          aria-label={`Video preview: ${project.asset.filename}`}
        />
        <CaptionOverlay project={project} style={style} currentTimeMs={currentTimeMs} />
      </div>
      <div className="flex w-full max-w-3xl items-center gap-3 rounded-md bg-surface-raised px-3 py-2 shadow-card">
        <button
          type="button"
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => setPlaying(!playing)}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-text hover:bg-surface"
        >
          {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
        </button>
        <input
          type="range"
          aria-label="Seek"
          min={0}
          max={Math.max(0, durationMs)}
          step={100}
          value={Math.min(currentTimeMs, durationMs)}
          onChange={(e) => setCurrentTime(Number(e.target.value))}
          className="w-full accent-[var(--ds-accent)]"
        />
        <span className="shrink-0 font-mono text-xs text-muted">
          {formatClock(currentTimeMs)} / {formatClock(durationMs)}
        </span>
        <Volume2 className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
      </div>
    </div>
  )
}
