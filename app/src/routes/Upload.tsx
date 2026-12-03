// Upload screen (S08) — dropzone, file picker, project title, demo link.
import { useState } from 'react'
import { isAcceptedVideo } from '../lib/data.ts'
import { useStudio } from '../lib/store.ts'
import { Dropzone, ProgressBar } from '../components/ui.tsx'

export function Upload({ projectId }: { projectId?: string }) {
  const { projects, createProject, uploadFile, pushToast } = useStudio()
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const demo = projects.find((p) => p.track?.source === 'demo')

  function handleFile(file: File): void {
    if (!isAcceptedVideo(file)) {
      setError('That format is not supported — try MP4, MOV, AVI or WebM.')
      return
    }
    setError(null)
    setUploading(true)
    const target = projectId ? projects.find((p) => p.id === projectId) : undefined
    const project = target ?? createProject(file.name.replace(/\.[^.]+$/, ''))
    // Object URLs are created synchronously; the brief progress state is
    // feedback while the editor opens, not a real upload.
    window.setTimeout(() => {
      uploadFile(project.id, file)
      setUploading(false)
      window.location.hash = `#/editor/${project.id}`
    }, 450)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-xl font-bold text-text">Start a new project</h1>
      <p className="mt-1 text-sm text-muted">
        Drop a video in. It stays on your machine — nothing is uploaded to a server, and transcription runs locally
        once the engine is connected.
      </p>
      <div className="mt-6">
        {uploading ? (
          <div className="rounded-lg border border-border bg-surface-raised p-6">
            <ProgressBar label="Preparing your video…" value={72} />
            <p className="mt-2 text-sm text-muted">Creating a local preview — this takes a moment for large files.</p>
          </div>
        ) : (
          <Dropzone onFile={handleFile} invalidMessage={error} />
        )}
      </div>
      {demo && (
        <p className="mt-4 text-sm text-muted">
          No video handy?{' '}
          <a href={`#/editor/${demo.id}`} className="font-semibold text-accent underline">
            Open the demo project
          </a>{' '}
          — it comes with a sample transcript so you can try editing, styling and exporting right away.
        </p>
      )}
      <p className="mt-2 text-sm text-muted">
        <button
          type="button"
          className="font-semibold text-accent underline"
          onClick={() => pushToast({ kind: 'info', message: 'Camera recording and YouTube link import land in a later milestone.' })}
        >
          Record or import from a link
        </button>{' '}
        — coming in a later milestone.
      </p>
    </div>
  )
}
