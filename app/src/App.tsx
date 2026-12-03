// App shell — hash router covering every screen in the recon inventory
// (S01–S24). The editor and dashboard are real; the rest are stubs until
// their milestone, except Settings (S24), which is functional.
import { useEffect, useState } from 'react'
import { Home } from './routes/Home.tsx'
import { Dashboard } from './routes/Dashboard.tsx'
import { Upload } from './routes/Upload.tsx'
import { Editor } from './routes/Editor.tsx'
import { Settings } from './routes/Settings.tsx'
import { Stub } from './routes/Stub.tsx'
import { Toasts } from './components/Toasts.tsx'

function useHash(): string {
  const [hash, setHash] = useState(() => window.location.hash.slice(1) || '/')
  useEffect(() => {
    const onChange = () => {
      setHash(window.location.hash.slice(1) || '/')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

function TopNav() {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b border-border bg-bg px-4">
      <a href="#/" className="text-base font-bold text-text">
        AutoCaption Studio
      </a>
      <nav aria-label="Primary" className="flex items-center gap-4">
        <a href="#/dashboard" className="text-sm text-muted hover:text-text">
          Projects
        </a>
        <a href="#/templates" className="text-sm text-muted hover:text-text">
          Templates
        </a>
        <a href="#/help" className="text-sm text-muted hover:text-text">
          Help
        </a>
        <a href="#/settings" className="text-sm text-muted hover:text-text">
          Settings
        </a>
      </nav>
    </header>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col bg-bg text-text">
      <TopNav />
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  )
}

export default function App() {
  const hash = useHash()
  const [path, query] = hash.split('?')
  const params = new URLSearchParams(query ?? '')
  const editorMatch = path.match(/^\/editor\/([\w-]+)$/)

  let page: React.ReactNode
  if (path === '/' || path === '') {
    page = <Home />
  } else if (path === '/dashboard') {
    page = (
      <Shell>
        <Dashboard />
      </Shell>
    )
  } else if (path === '/upload') {
    page = (
      <Shell>
        <Upload projectId={params.get('project') ?? undefined} />
      </Shell>
    )
  } else if (editorMatch) {
    page = <Editor projectId={editorMatch[1]} />
  } else if (path === '/settings') {
    page = (
      <Shell>
        <Settings />
      </Shell>
    )
  } else if (path === '/tools/add-subtitles') {
    page = (
      <Shell>
        <Stub id="S02" title="Add subtitles" purpose="Add subtitles to any video: upload, auto-generate, style, export. This is the caption tool's landing page — the studio itself lives on the dashboard." />
      </Shell>
    )
  } else if (path === '/tools/auto-subtitle-generator') {
    page = (
      <Shell>
        <Stub id="S03" title="Auto Subtitle Generator" purpose="Generate subtitles automatically in the languages the local engine supports, offline. The generator itself is the editor's Subtitles tab." />
      </Shell>
    )
  } else if (path === '/tools/caption-generator') {
    page = (
      <Shell>
        <Stub id="S04" title="Caption Generator" purpose="Dynamic, word-by-word captions with animations. The styles live in the editor's Styles tab." />
      </Shell>
    )
  } else if (path === '/pricing') {
    page = (
      <Shell>
        <Stub id="S05" title="Pricing" purpose="There is no pricing. AutoCaption Studio is free and local — no plans, no credits, no metering. Everything the product does is available to every user.">
          <table className="mt-4 w-full border-collapse text-sm">
            <caption className="sr-only">What is included</caption>
            <thead>
              <tr className="border-b border-border text-left">
                <th scope="col" className="py-2 pr-2 text-text">Capability</th>
                <th scope="col" className="py-2 text-text">Included</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Auto subtitles (local Whisper)', 'Yes'],
                ['SRT / VTT / TXT export', 'Yes'],
                ['Burned-in video export', 'Yes, with the local engine'],
                ['Caption styles and animations', 'Yes'],
                ['Translation (offline)', 'Subset, in a later milestone'],
                ['Accounts or billing', 'None — the product has none'],
              ].map(([cap, inc]) => (
                <tr key={cap} className="border-b border-border">
                  <td className="py-2 pr-2 text-text">{cap}</td>
                  <td className="py-2 text-muted">{inc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Stub>
      </Shell>
    )
  } else if (path === '/signin') {
    page = (
      <Shell>
        <Stub id="S06" title="Sign in" purpose="AutoCaption Studio has no accounts. There is nothing to sign into — everything runs on your machine, and your projects live in your browser and on your disk." />
      </Shell>
    )
  } else if (path === '/templates') {
    page = (
      <Shell>
        <Stub id="S18" title="Templates" purpose="Preset projects by use case — social clip, tutorial, ad. Templates land after the core loop is proven." />
      </Shell>
    )
  } else if (path === '/brand-kits') {
    page = (
      <Shell>
        <Stub id="S16" title="Brand kits" purpose="Reusable logo, fonts and colours across projects. Brand kits land in the should-have milestone." />
      </Shell>
    )
  } else if (path === '/team') {
    page = (
      <Shell>
        <Stub id="S17" title="Team settings" purpose="This product has no teams, seats or billing. Workspaces here are local folders on your machine." />
      </Shell>
    )
  } else if (path === '/help') {
    page = (
      <Shell>
        <Stub id="S20" title="Help centre" purpose="Guides for the caption loop: upload, auto subtitles, editing, styles, export. The full help centre lands after the core loop ships.">
          <div className="mt-4 space-y-2 text-sm text-muted">
            <p><strong className="text-text">How do I add subtitles?</strong> Open a project, upload a video, open the Subtitles tab and choose Auto Subtitle.</p>
            <p><strong className="text-text">Where is my video stored?</strong> On your machine. Nothing is uploaded anywhere.</p>
            <p><strong className="text-text">How do I export?</strong> The Export button in the editor downloads SRT, VTT or TXT. Burned-in MP4 needs the local engine.</p>
          </div>
        </Stub>
      </Shell>
    )
  } else if (path === '/api') {
    page = (
      <Shell>
        <Stub id="S21" title="Local API" purpose="The local engine exposes POST /api/v1/subtitles on your own machine: video in, captioned MP4 out. No hosted API, no keys, no billing. Full reference lands with the backend step.">
          <pre className="mt-4 overflow-x-auto rounded-md bg-surface-sunken p-3 font-mono text-xs text-text">
{`POST http://127.0.0.1:8765/api/v1/subtitles
{ "video_url": "...", "preset": "clean", "language": "en" }

→ { "job_id": "...", "status": "queued" }`}
          </pre>
        </Stub>
      </Shell>
    )
  } else if (path === '/mobile') {
    page = (
      <Shell>
        <Stub id="S22" title="Mobile" purpose="The web studio is responsive first; a native app only makes sense if the web core proves out. There is no app store listing for this product." />
      </Shell>
    )
  } else if (path === '/learn') {
    page = (
      <Shell>
        <Stub id="S23" title="Learn" purpose="Guides for captioning workflows. The help centre (S20) carries the same material in the product." />
      </Shell>
    )
  } else {
    page = <Home />
  }

  return (
    <>
      {page}
      <Toasts />
    </>
  )
}
