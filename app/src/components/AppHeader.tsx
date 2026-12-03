// App header (S09 top bar) — project title (editable), undo/redo (not yet
// built), theme toggle, Export.
import { useState } from 'react'
import { ArrowLeft, Download, Moon, Redo2, Sun, Undo2 } from 'lucide-react'
import { currentTheme, setTheme } from '../lib/theme.ts'
import { useStudio } from '../lib/store.ts'
import { Button } from './ui.tsx'

export function AppHeader({ projectId, title, onExport }: { projectId: string; title: string; onExport: () => void }) {
  const { renameProject, refresh } = useStudio()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)
  const [theme, setThemeState] = useState(currentTheme())

  function commit(): void {
    setEditing(false)
    if (draft.trim() && draft.trim() !== title) {
      renameProject(projectId, draft.trim())
      refresh()
    } else {
      setDraft(title)
    }
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-bg px-3">
      <a href="#/dashboard" className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-text" aria-label="Back to dashboard">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </a>
      {editing ? (
        <input
          aria-label="Project title"
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
            if (e.key === 'Escape') {
              setDraft(title)
              setEditing(false)
            }
          }}
          className="h-8 w-64 max-w-[50vw] rounded-md border border-accent bg-surface-raised px-2 text-sm font-semibold text-text"
        />
      ) : (
        <button type="button" onClick={() => { setDraft(title); setEditing(true) }} className="truncate rounded-md px-2 py-1 text-sm font-semibold text-text hover:bg-surface" title="Click to rename">
          {title}
        </button>
      )}
      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          aria-label="Undo (not available yet)"
          title="Undo history lands with the backend step"
          disabled
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted opacity-50"
        >
          <Undo2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Redo (not available yet)"
          title="Undo history lands with the backend step"
          disabled
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted opacity-50"
        >
          <Redo2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={() => {
            const next = theme === 'dark' ? 'light' : 'dark'
            setTheme(next)
            setThemeState(next)
          }}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-text"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
        </button>
        <Button size="sm" onClick={onExport}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Export
        </Button>
      </div>
    </header>
  )
}
