// Homepage (S01) — marketing landing, all copy written fresh for this
// product. No copied testimonials, badges, or logos.
import { useState } from 'react'
import { Captions, Check, ChevronDown, Download, Upload } from 'lucide-react'
import { Button } from '../components/ui.tsx'
import { cn } from '../lib/cn.ts'

const STEPS = [
  { icon: Upload, title: 'Drop in a video', body: 'MP4, MOV, AVI or WebM. The file never leaves your machine.' },
  { icon: Captions, title: 'Get timed captions', body: 'Speech becomes timestamped subtitle lines you can edit word by word.' },
  { icon: Download, title: 'Style and export', body: 'Pick a look, then download SRT/VTT or a video with captions baked in.' },
]

const FEATURES = [
  { title: 'Word-level timing', body: 'Every word carries its own timestamp, so karaoke and word-pop styles land exactly on the spoken word.' },
  { title: 'Edit like a document', body: 'Fix a typo in the transcript and the timeline follows. Split, delete and retime lines without leaving the page.' },
  { title: 'Styles that travel', body: 'Fonts, colours, position and animation live in a style you can reuse across projects.' },
  { title: 'Exports that just work', body: 'Standard SRT and WebVTT files, plus burned-in MP4 when the local engine is connected.' },
  { title: 'Private by design', body: 'No accounts, no uploads, no tracking. Your videos and transcripts stay on your computer.' },
  { title: 'Free, no catches', body: 'Local transcription and FFmpeg rendering cost nothing to run. There is no plan to upgrade from.' },
]

const FAQS = [
  { q: 'Where does my video go?', a: 'Nowhere. Uploads are read from your disk and previewed in your browser. Transcription and rendering run on your own machine.' },
  { q: 'Do I need an account?', a: 'No. There is no sign-up, no sign-in and no cloud sync. Open the studio and start.' },
  { q: 'What languages work?', a: 'The local engine detects the spoken language automatically, and you can pick one by hand. Translation is text-only and runs offline in a later milestone.' },
  { q: 'Can I burn captions into the video?', a: 'Yes, once the local engine is connected — it renders with FFmpeg in 720p, 1080p or 4K. Subtitle files (SRT/VTT/TXT) are available right now.' },
]

function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="divide-y divide-border border-y border-border">
      {FAQS.map((f, i) => (
        <div key={f.q}>
          <button
            type="button"
            aria-expanded={open === i}
            aria-controls={`faq-${i}`}
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between py-4 text-left"
          >
            <span className="text-base font-semibold text-text">{f.q}</span>
            <ChevronDown className={cn('h-4 w-4 text-muted transition-transform duration-200 ease-app', open === i && 'rotate-180')} aria-hidden="true" />
          </button>
          {open === i && (
            <p id={`faq-${i}`} className="pb-4 text-sm text-muted">
              {f.a}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

export function Home() {
  return (
    <div className="bg-bg">
      <header className="sticky top-0 z-10 border-b border-border bg-bg">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
          <a href="#/" className="flex items-center gap-2 text-base font-bold text-text">
            <Captions className="h-5 w-5 text-accent" aria-hidden="true" />
            AutoCaption Studio
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-5 md:flex">
            <a href="#/tools/add-subtitles" className="text-sm text-muted hover:text-text">Add subtitles</a>
            <a href="#/pricing" className="text-sm text-muted hover:text-text">Pricing</a>
            <a href="#/help" className="text-sm text-muted hover:text-text">Help</a>
          </nav>
          <div className="ml-auto">
            <Button size="sm" onClick={() => { window.location.hash = '#/dashboard' }}>
              Open the studio
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4">
        <section className="py-16 text-center">
          <h1 className="mx-auto max-w-3xl text-[40px] font-bold leading-[44px] text-text">
            Captions for every video, made on your own machine
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted">
            Upload a video, get timed subtitles, style them your way, and export — with no account, no upload and no
            subscription.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button size="lg" onClick={() => { window.location.hash = '#/upload' }}>
              Caption a video
            </Button>
            <Button size="lg" variant="secondary" onClick={() => { window.location.hash = '#/dashboard' }}>
              See the demo project
            </Button>
          </div>
          <div className="mx-auto mt-10 max-w-2xl rounded-lg border border-border bg-surface p-4 text-left shadow-card">
            <p className="font-mono text-xs text-muted">00:00:04 — 00:00:07</p>
            <p className="mt-1 text-lg font-semibold text-text">
              “Today we are adding <span className="text-warning">captions</span> to this clip.”
            </p>
            <p className="mt-2 text-sm text-muted">A line from the demo transcript, styled with the Karaoke preset.</p>
          </div>
        </section>

        <section aria-labelledby="how-heading" className="py-10">
          <h2 id="how-heading" className="text-center text-xl font-bold text-text">How it works</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <article key={s.title} className="rounded-lg border border-border bg-surface-raised p-5">
                <s.icon className="h-6 w-6 text-accent" aria-hidden="true" />
                <p className="mt-3 font-mono text-xs text-muted">Step {i + 1}</p>
                <h3 className="mt-1 text-base font-semibold text-text">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="features-heading" className="py-10">
          <h2 id="features-heading" className="text-center text-xl font-bold text-text">What you get</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className="rounded-lg border border-border bg-surface-raised p-5">
                <Check className="h-5 w-5 text-success" aria-hidden="true" />
                <h3 className="mt-2 text-base font-semibold text-text">{f.title}</h3>
                <p className="mt-1 text-sm text-muted">{f.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl py-10">
          <h2 id="faq-heading" className="text-center text-xl font-bold text-text">Questions</h2>
          <div className="mt-6">
            <Faq />
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 text-sm text-muted">
          <span className="font-semibold text-text">AutoCaption Studio</span>
          <a href="#/help" className="hover:text-text">Help</a>
          <a href="#/api" className="hover:text-text">Local API</a>
          <a href="#/settings" className="hover:text-text">Settings</a>
          <span className="ml-auto">Free forever. No accounts, no uploads, no tracking.</span>
        </div>
      </footer>
    </div>
  )
}
