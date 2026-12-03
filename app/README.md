# AutoCaption Studio — app

Local-first auto-captioning studio. React + Vite + TypeScript + Tailwind v4.
Zero paid services: no accounts, no cloud, no API keys, no network calls at
runtime. Fonts are bundled OFL packages; icons are Lucide (ISC).

## Run it

```bash
npm install
npm run dev      # dev server (http://localhost:5173)
npm run build    # production build (tsc + vite) — must pass with zero errors
npm run preview  # serve the production build (http://localhost:4173)
npm test         # serializer checks (SRT/VTT/TXT)
```

Note: `vite preview` binds IPv6 localhost (`[::1]`); open `http://localhost:4173`
rather than `http://127.0.0.1:4173`.

## What is real vs demo in this build (replica-build, vertical slice)

REAL (works end to end):
- Video upload (drag-drop + file picker, MP4/MOV/AVI/WebM) with in-browser preview
- Subtitle editing: inline text edit, split at playhead, delete, add line, drag-to-retime, keyboard nudge
- Timeline with subtitle blocks, ruler, playhead, zoom, seek
- Caption styling: 6 original presets, font/size/colour/position/animation pickers, live overlay preview with word highlighting (karaoke, box highlight, word-pop, glide)
- SRT / VTT / TXT export — real serialisation from the edited lines, downloaded as files
- Dashboard (create/rename/delete/search), upload screen, settings (theme, data wipe), aspect-ratio switcher

DEMO / FAKE (labelled in the UI, replaced by the backend step):
- Transcription: the "Auto Subtitle" button runs a simulated job and attaches a
  seeded sample transcript. It is labelled "Demo transcript — sample data" in
  the panel. The real engine is the local faster-whisper sidecar (backend step);
  the fake data layer (`src/lib/data.ts`) has the same function signatures as
  the architecture's API, so screens do not change when it lands.
- Burn-in video export: the button is disabled with an honest note until the
  local FFmpeg engine is connected.
- The demo project ships with a generated sample clip (`public/sample-clip.mp4`,
  30s test pattern + tone, 1.5 MB). Regenerate it with:
  `ffmpeg -f lavfi -i testsrc2=duration=30:size=1280x720:rate=30 -f lavfi -i sine=frequency=440:duration=30 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac public/sample-clip.mp4`
  then re-encode to 854x480 CRF 28. The file is regenerable and excluded from
  GitHub pushes (see the repo's snapshot rules).

## Structure

- `src/lib/` — types, timecode formatting, SRT/VTT/TXT serializers, seed data,
  the fake data layer (`data.ts`), the Zustand store (`store.ts`), theme
- `src/components/` — design-system primitives (`ui.tsx`) plus editor pieces
  (VideoPreview, Timeline, TranscriptPanel, SubtitlesPanel, StylesPanel,
  ExportModal, ToolRail, AppHeader, Toasts)
- `src/routes/` — S01 home, S07 dashboard, S08 upload, S09–S14 editor,
  S24 settings, and stubs for the remaining screens in the recon inventory
- `tests/` — serializer checks

## Tokens

All UI styling uses the design tokens (`src/tokens.css`, Tailwind v4 `@theme
inline` bridge in `src/index.css`). No raw hex in components. Caption colours
are user data, not UI tokens.
