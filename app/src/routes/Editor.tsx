// Editor shell (S09) — header, tool rail, preview canvas, timeline, and
// the right properties panel (S10 subtitles, S11 transcript, S12 styles,
// S14 export). Below 1024px the panel becomes an overlay drawer.
import { useEffect, useState } from 'react'
import { PanelRight, Upload } from 'lucide-react'
import type { AspectRatio } from '../lib/types.ts'
import { db, isAcceptedVideo } from '../lib/data.ts'
import { getActiveStyle, useCurrentProject, useStudio } from '../lib/store.ts'
import { AppHeader } from '../components/AppHeader.tsx'
import { ToolRail } from '../components/ToolRail.tsx'
import { VideoPreview } from '../components/VideoPreview.tsx'
import { Timeline } from '../components/Timeline.tsx'
import { SubtitlesPanel } from '../components/SubtitlesPanel.tsx'
import { StylesPanel } from '../components/StylesPanel.tsx'
import { ExportModal } from '../components/ExportModal.tsx'
import { Button, SegmentedControl } from '../components/ui.tsx'

function PanelStub({ title, body }: { title: string; body: string }) {
  return (
    <div className="p-4">
      <h3 className="text-base font-semibold text-text">{title}</h3>
      <p className="mt-2 text-sm text-muted">{body}</p>
    </div>
  )
}

export function Editor({ projectId }: { projectId: string }) {
  const project = useCurrentProject()
  const { openProject, panel, uploadFile, pushToast, refresh, setLoading, loading } = useStudio()
  const activeStyleId = useStudio((s) => s.activeStyleId)
  const styleOverrides = useStudio((s) => s.styleOverrides)
  const [exportOpen, setExportOpen] = useState(false)
  const [timelineHeight, setTimelineHeight] = useState(200)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    openProject(projectId)
    const t = window.setTimeout(() => setLoading(false), 350)
    return () => window.clearTimeout(t)
  }, [projectId, openProject, setLoading])

  if (loading || !project) {
    return (
      <div className="flex h-full flex-col bg-bg" aria-busy="true">
        <div className="h-14 border-b border-border bg-bg" />
        <div className="flex flex-1 gap-4 p-4">
          <div className="w-16 animate-pulse rounded-md bg-surface-sunken" />
          <div className="flex-1 animate-pulse rounded-md bg-surface-sunken" />
          <div className="hidden w-80 animate-pulse rounded-md bg-surface-sunken lg:block" />
        </div>
        <p className="sr-only">Loading project…</p>
      </div>
    )
  }

  const style = getActiveStyle(activeStyleId, styleOverrides)

  function handleFile(file: File): void {
    if (!isAcceptedVideo(file)) {
      setUploadError('That format is not supported — try MP4, MOV, AVI or WebM.')
      return
    }
    setUploadError(null)
    uploadFile(project!.id, file)
    pushToast({ kind: 'success', message: `Added ${file.name}. Pick Auto Subtitle to generate captions.` })
  }

  const panelContent = (
    <>
      {panel === 'subtitles' && <SubtitlesPanel project={project} />}
      {panel === 'styles' && <StylesPanel />}
      {panel === 'media' && (
        <PanelStub
          title="Media"
          body="Your uploaded video lives here. More media slots (images, audio, extra clips) land in a later milestone — this build keeps one video per project."
        />
      )}
      {panel === 'text' && (
        <PanelStub title="Text" body="Text overlays (titles, lower thirds, stickers) are a later milestone. Captions are styled in the Styles tab." />
      )}
      {panel === 'elements' && (
        <PanelStub title="Elements" body="Shapes and stickers on the timeline are a later milestone." />
      )}
      {panel === 'audio' && (
        <PanelStub
          title="Audio"
          body="Audio cleanup (noise reduction, volume normalisation) runs as FFmpeg filters on the local engine — a later milestone. No proprietary audio model is used."
        />
      )}
      {panel === 'filters' && (
        <PanelStub title="Filters" body="Colour filters and clip transitions are a later milestone." />
      )}
      {panel === 'transitions' && (
        <PanelStub title="Transitions" body="Clip transitions are a later milestone." />
      )}
      {panel === 'prompt' && (
        <PanelStub
          title="Style by prompt"
          body="Plain-language style commands (“bold white text, highlight key words in yellow”) are parsed by a local rule-based engine in the next milestone — no language-model API is called."
        />
      )}
    </>
  )

  return (
    <div className="flex h-full flex-col bg-bg">
      <a href="#editor-main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-on-accent">
        Skip to editor
      </a>
      <AppHeader projectId={project.id} title={project.title} onExport={() => setExportOpen(true)} />

      <div className="flex min-h-0 flex-1">
        <ToolRail />

        <main id="editor-main" className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 border-b border-border px-3 py-2">
            <span className="text-sm font-semibold text-text">Canvas</span>
            <div className="w-56">
              <SegmentedControl<AspectRatio>
                label="Aspect ratio"
                options={[
                  { value: '16:9', label: '16:9' },
                  { value: '9:16', label: '9:16' },
                  { value: '1:1', label: '1:1' },
                ]}
                value={project.aspect_ratio}
                onChange={(v) => {
                  db.setAspectRatio(project.id, v)
                  refresh()
                }}
              />
            </div>
            <span className="hidden text-sm text-muted md:inline">
              {project.asset ? project.asset.filename : 'No video yet'}
            </span>
            <label className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-md bg-surface-raised px-3 py-1.5 text-sm font-semibold text-text hover:bg-surface">
              <Upload className="h-4 w-4" aria-hidden="true" />
              {project.asset ? 'Replace video' : 'Upload video'}
              <input
                type="file"
                accept="video/*,.mkv"
                className="sr-only"
                aria-label="Upload a video file"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleFile(file)
                  e.target.value = ''
                }}
              />
            </label>
            <button
              type="button"
              aria-label="Toggle properties panel"
              onClick={() => setDrawerOpen((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-text lg:hidden"
            >
              <PanelRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {uploadError && (
            <p role="alert" className="border-b border-border bg-danger-surface px-3 py-2 text-sm text-danger">
              {uploadError}
            </p>
          )}

          <div className="min-h-0 flex-1">
            <VideoPreview project={project} style={style} />
          </div>

          <Timeline project={project} height={timelineHeight} onHeightChange={setTimelineHeight} />
        </main>

        {/* Right panel — fixed on desktop, overlay drawer below 1024px */}
        <aside
          aria-label="Properties panel"
          className="hidden w-80 shrink-0 overflow-y-auto border-l border-border bg-surface lg:block"
        >
          {panelContent}
        </aside>
        {drawerOpen && (
          <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-label="Properties panel">
            <div className="absolute inset-0 bg-[var(--ds-backdrop)]" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
            <aside className="absolute right-0 top-0 h-full w-80 max-w-[85vw] overflow-y-auto border-l border-border bg-surface shadow-modal">
              <div className="flex justify-end border-b border-border p-2">
                <Button variant="ghost" size="sm" onClick={() => setDrawerOpen(false)}>
                  Close panel
                </Button>
              </div>
              {panelContent}
            </aside>
          </div>
        )}
      </div>

      <ExportModal project={project} open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  )
}
