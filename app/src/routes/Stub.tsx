// Stub screens — routing exists for every screen in the recon inventory;
// screens beyond the vertical slice show their purpose and what is planned.
import type { ReactNode } from 'react'
import { Button } from '../components/ui.tsx'

export function Stub({ id, title, purpose, children }: { id: string; title: string; purpose: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="font-mono text-xs text-muted">{id}</p>
      <h1 className="mt-1 text-xl font-bold text-text">{title}</h1>
      <p className="mt-2 text-sm text-muted">{purpose}</p>
      <div className="mt-4 rounded-md border border-border bg-surface p-4 text-sm text-muted">
        This screen is not built yet. The build order is: the caption loop first (dashboard, upload, editor, export),
        then manual entry, import and translation, then the rest.
      </div>
      {children}
      <div className="mt-6 flex gap-2">
        <Button onClick={() => { window.location.hash = '#/dashboard' }}>Go to the dashboard</Button>
        <Button variant="secondary" onClick={() => { window.location.hash = '#/' }}>
          Back to the homepage
        </Button>
      </div>
    </div>
  )
}
