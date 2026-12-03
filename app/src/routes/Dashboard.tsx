// Dashboard (S07) — project hub: recent projects, search, folders stub,
// engine status, create/open/rename/delete.
import { useMemo, useState } from 'react'
import { Captions, FolderPlus, MoreVertical, Plus, Search, Trash2 } from 'lucide-react'
import { formatDuration } from '../lib/format.ts'
import { db } from '../lib/data.ts'
import { useStudio } from '../lib/store.ts'
import { Button, Chip, EmptyState, Modal, TextInput } from '../components/ui.tsx'

function timeAgo(iso: string): string {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const h = Math.floor(mins / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export function Dashboard() {
  const { projects, refresh, createProject, deleteProject, pushToast } = useStudio()
  const [query, setQuery] = useState('')
  const [renameTarget, setRenameTarget] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [menuFor, setMenuFor] = useState<string | null>(null)

  const filtered = useMemo(
    () => projects.filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase())),
    [projects, query],
  )

  function create(): void {
    const p = createProject('Untitled project')
    window.location.hash = `#/upload?project=${p.id}`
  }

  return (
    <div className="mx-auto min-h-full max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold text-text">Projects</h1>
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">Local only — no cloud</span>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search projects"
              placeholder="Search projects"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 w-56 rounded-md border border-border-input bg-surface-raised pl-8 pr-3 text-sm text-text placeholder:text-muted focus:border-accent"
            />
          </div>
          <Button onClick={create}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New project
          </Button>
        </div>
      </div>

      <div className="mt-4 rounded-md border border-border bg-surface p-3 text-sm text-muted">
        <strong className="text-text">Local engine: not connected.</strong> This build runs in demo mode — the
        transcript shown is sample data. The backend step connects the local Whisper engine, and nothing here changes
        when it does.
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button type="button" className="inline-flex items-center gap-1.5 rounded-md bg-surface-raised px-3 py-1.5 text-sm font-semibold text-text hover:bg-surface" onClick={() => pushToast({ kind: 'info', message: 'Folders land in the next milestone.' })}>
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          New folder
        </button>
        <span className="text-sm text-muted">All projects</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={query ? `Nothing found for “${query}”` : 'No projects yet'}
          body={query ? 'Try another word.' : 'Create your first project, or open the demo project to see the editor with a sample transcript.'}
          action={
            <Button onClick={create}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create your first project
            </Button>
          }
        />
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article key={p.id} className="relative rounded-lg border border-border bg-surface-raised shadow-card">
              <a href={`#/editor/${p.id}`} className="block" aria-label={`Open project ${p.title}`}>
                <div className="flex h-32 items-center justify-center rounded-t-lg bg-surface-sunken">
                  <Captions className="h-8 w-8 text-muted" aria-hidden="true" />
                </div>
                <div className="p-3">
                  <h2 className="truncate text-sm font-semibold text-text">{p.title}</h2>
                  <p className="mt-1 font-mono text-xs text-muted">
                    {p.duration_ms > 0 ? formatDuration(p.duration_ms) : 'No video yet'} · updated {timeAgo(p.updated_at)}
                  </p>
                  <div className="mt-2 flex gap-1">
                    <Chip tone={p.status === 'ready' ? 'success' : 'default'}>{p.status === 'ready' ? 'Subtitles ready' : 'Draft'}</Chip>
                    {p.track?.source === 'demo' && <Chip>Demo data</Chip>}
                  </div>
                </div>
              </a>
              <div className="absolute right-2 top-2">
                <button
                  type="button"
                  aria-label={`More actions for ${p.title}`}
                  aria-haspopup="menu"
                  aria-expanded={menuFor === p.id}
                  onClick={() => setMenuFor(menuFor === p.id ? null : p.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-surface-raised text-text shadow-card hover:bg-surface"
                >
                  <MoreVertical className="h-4 w-4" aria-hidden="true" />
                </button>
                {menuFor === p.id && (
                  <div role="menu" className="absolute right-0 z-10 mt-1 w-44 rounded-md border border-border bg-surface-raised shadow-pop">
                    <button
                      type="button"
                      role="menuitem"
                      className="block w-full px-3 py-2 text-left text-sm text-text hover:bg-surface"
                      onClick={() => {
                        setRenameTarget(p.id)
                        setRenameDraft(p.title)
                        setMenuFor(null)
                      }}
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-danger hover:bg-danger-surface"
                      onClick={() => {
                        setDeleteTarget(p.id)
                        setMenuFor(null)
                      }}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={renameTarget !== null} onClose={() => setRenameTarget(null)} title="Rename project">
        <TextInput label="Project name" value={renameDraft} onChange={(e) => setRenameDraft(e.target.value)} />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setRenameTarget(null)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (renameTarget) {
                db.renameProject(renameTarget, renameDraft)
                refresh()
              }
              setRenameTarget(null)
            }}
          >
            Save
          </Button>
        </div>
      </Modal>

      <Modal open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} title="Delete project">
        <p className="text-sm text-text">
          Delete “{projects.find((p) => p.id === deleteTarget)?.title}”? The project, its subtitles and its files are
          removed. This cannot be undone.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (deleteTarget) {
                deleteProject(deleteTarget)
                pushToast({ kind: 'success', message: 'Project deleted.' })
              }
              setDeleteTarget(null)
            }}
          >
            Delete project
          </Button>
        </div>
      </Modal>
    </div>
  )
}
