// Settings (S24) — theme, local engine status, and the local data wipe.
// No accounts exist in this product, so there is no profile section.
import { useState } from 'react'
import { currentTheme, setTheme, type Theme } from '../lib/theme.ts'
import { useStudio } from '../lib/store.ts'
import { Button, Modal, SegmentedControl } from '../components/ui.tsx'

export function Settings() {
  const [theme, setThemeState] = useState<Theme>(currentTheme())
  const [confirmWipe, setConfirmWipe] = useState(false)
  const { pushToast } = useStudio()

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-xl font-bold text-text">Settings</h1>

      <section aria-labelledby="appearance-heading" className="mt-6 rounded-lg border border-border bg-surface-raised p-4">
        <h2 id="appearance-heading" className="text-base font-semibold text-text">Appearance</h2>
        <div className="mt-3 w-64">
          <SegmentedControl<Theme>
            label="Theme"
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            value={theme}
            onChange={(t) => {
              setTheme(t)
              setThemeState(t)
            }}
          />
        </div>
      </section>

      <section aria-labelledby="engine-heading" className="mt-4 rounded-lg border border-border bg-surface-raised p-4">
        <h2 id="engine-heading" className="text-base font-semibold text-text">Local engine</h2>
        <p className="mt-2 text-sm text-muted">
          Status: <strong className="text-text">not connected</strong>. The local engine (Whisper transcription +
          FFmpeg rendering) is the backend step. Until it lands, the studio runs in demo mode with sample data.
        </p>
        <p className="mt-2 text-sm text-muted">
          Storage: projects and subtitles live in your browser for now; the backend stores them in SQLite on your
          machine. Video bytes are never stored in the browser.
        </p>
      </section>

      <section aria-labelledby="data-heading" className="mt-4 rounded-lg border border-border bg-surface-raised p-4">
        <h2 id="data-heading" className="text-base font-semibold text-text">Your data</h2>
        <p className="mt-2 text-sm text-muted">
          Everything is local. Deleting your data removes the browser copy — there is no server copy to chase.
        </p>
        <Button variant="danger" className="mt-3" onClick={() => setConfirmWipe(true)}>
          Delete all local data
        </Button>
      </section>

      <Modal open={confirmWipe} onClose={() => setConfirmWipe(false)} title="Delete all local data">
        <p className="text-sm text-text">
          This clears the theme preference and any data stored in the browser. Projects in this demo build live in
          memory and are already gone when you close the tab.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmWipe(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              try {
                localStorage.clear()
              } catch {
                // ignore
              }
              setConfirmWipe(false)
              pushToast({ kind: 'success', message: 'Local browser data cleared.' })
            }}
          >
            Delete all local data
          </Button>
        </div>
      </Modal>
    </div>
  )
}
