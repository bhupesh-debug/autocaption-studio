# Architecture: AutoCaption Studio (a rebuild of Veed's auto-captioning core)

Date: 2026-12-02. Inputs: `replica/recon.md` (24 screens S01–S24, 12 flows F01–F12, 13 entities), `replica/features.csv` (11 must / 13 should / 14 could / 9 skip).

## Stack

The user's zero-paid-cost policy overrides the skill's default stack table. No Supabase, Neon, Stripe, Resend, Clerk, PlanetScale, or any paid/managed service appears anywhere in this plan. There is no cloud backend, no account system, no billing, and no email. The product is local-first: the user installs a small local engine once, and everything after that runs on their own machine.

| layer | choice | why |
| --- | --- | --- |
| web app | React + Vite + TypeScript + Tailwind CSS (SPA) | The user's chosen stack; fast dev loop, static output hosts free |
| local engine (sidecar) | Python 3.11+ with FastAPI + uvicorn, bound to `127.0.0.1:8765` only | Whisper and FFmpeg are native binaries — the browser cannot run them at full speed; a ~200-line Python service is the thinnest way to reach them, and the user already works in Python |
| transcription | faster-whisper (CTranslate2) | Native Python integration with FastAPI; ~4x faster than vanilla Whisper on CPU; word-level timestamps and VAD built in; model sizes from tiny (39 MB) to large-v3, user-selectable; whisper.cpp is the documented fallback if a fully in-browser mode is ever wanted |
| video processing | System FFmpeg (user installs via apt / brew / choco — free, open source) | The only realistic local renderer for styled ASS burn-in up to 4K; invoked as a subprocess by the sidecar; startup health check reports it missing with per-OS install instructions instead of failing silently |
| database (system of record) | SQLite, via Python `sqlite3` stdlib, file `~/.autocaption-studio/studio.db` | Zero-config, single file, no server; raw SQL with a thin data layer — no ORM needed at this size |
| browser cache | IndexedDB (via the `idb` wrapper) mirroring the SQLite tables the editor needs | Lets the editor open and edit from cache when the sidecar is down; the video bytes themselves are never stored here (see "parts that bite") |
| state (frontend) | Zustand + React Query (read-through cache of sidecar data) | Small, free, MIT; keeps timeline/editor state out of component props |
| files | Local disk: `~/AutoCaption Studio/` project folder (videos, audio extracts, renders) | No object storage, no uploads to anyone; the sidecar reads by path, the browser previews via object URL from the File handle |
| hosting | Local-first: the sidecar serves the built SPA at `http://127.0.0.1:8765`; optional static mirror on GitHub Pages free tier (1 GB repo, 100 GB bandwidth/month, no server-side code) | No hosting is required to use the product; GitHub Pages is only a public landing/demo host, and it shows a "download the local engine" note because transcription/render need the sidecar |
| auth | None | Single local user; sidecar binds localhost only, so there is nothing to log into |
| payments | None | No plans, no credits, no metering; the "free plan caps" in Veed's model do not exist here |
| email | None | No accounts, no notifications to send |
| jobs | In-process worker in the sidecar, queue persisted in SQLite (`jobs` table) | No Vercel Cron / Inngest / Trigger.dev; the queue survives restarts because it is a table, not memory |
| packaging (later) | Tauri is the documented future step, not this build | Same React frontend in a desktop shell with bundled sidecar binaries; deferred because it adds a Rust toolchain and code-signing overhead before the core loop is proven |

## Data flow

```
video file (disk)
   │
   ├─► upload (multipart) ──► media_assets row + ffprobe (duration, fps, size, codec)
   │                              │
   │                              ├─► preview: browser object URL from the File handle (no server round-trip)
   │                              └─► thumbnail + waveform peaks (FFmpeg, background job)
   │
   └─► transcribe job ──► FFmpeg: extract 16 kHz mono WAV ──► faster-whisper
                              (word_timestamps=true, VAD on, language detect or user pick)
                                │
                                └─► segments + words ──► subtitle_tracks / subtitle_lines / words (SQLite)
                                                                      │
Editor state (React + Zustand, IndexedDB mirror) ◄── tracks / lines / words
   │
   ├─► user edits (text, timing, split/merge, speaker labels) ──► PATCH line/track ──► SQLite
   │
   ├─► style: caption_styles (built-in preset or custom) ──► live canvas preview
   │        (HTML/CSS overlay timed to video currentTime; ASS preview is render-time only)
   │
   ├─► SRT / VTT / TXT export: serialize from lines ──► download
   │
   └─► burn-in export: lines + style ──► .ass generator (karaoke {\k} tags,
           word-pop via \t transforms, {\an} positioning) ──► FFmpeg
           (libass subtitles filter, system/OFL fonts) ──► MP4 720p/1080p/4K
           ──► exports row ──► download
```

Notes on the flow: transcription is the only step that needs the sidecar; editing, styling and SRT/VTT export work from the IndexedDB mirror. The sidecar is the system of record — on reconnect, the mirror is refreshed from SQLite and any queued local edits are pushed.

## Schema

Tables: 14. Access rules: none needed — single local user, sidecar binds `127.0.0.1` only, CORS restricted to the local frontend origin. Never bind `0.0.0.0`.

Mapping from the recon's 13 inferred entities: `User` and `Subscription` are dropped (no accounts, no billing); `Workspace` becomes `folders` (dashboard folders only); everything else maps 1:1, plus `jobs` (background queue) and `app_settings` (single-row preferences, model choice, default style). Full SQL: `replica/schema.sql`.

- `folders` — dashboard folders. Self-referencing parent, `ON DELETE SET NULL`.
- `projects` — title, canvas geometry (aspect ratio, width, height, fps), status, optional brand kit, `edit_generation` counter (see "timeline-cut desync").
- `media_assets` — one row per uploaded file: kind (video/audio/image), source (`device` at v1), local `original_path`, size, duration, probe data, thumbnail/waveform paths. Video bytes live on disk, never in the database.
- `clips` — timeline trims/splits: asset, track (video/audio), timeline range, trim in/out.
- `subtitle_tracks` — one per language/source: language (BCP-47), region (UI hint only — Whisper does not take regions), source (auto/manual/upload/translation), style reference, `media_edit_generation` snapshot for the desync guard, model name.
- `subtitle_lines` — track's lines: index (unique per track), start/end ms, text, speaker label.
- `words` — word-level timestamps: line, word index, text, start/end ms, confidence (0–1, nullable), highlighted flag. Populated only when the model returns word timestamps.
- `caption_styles` — named styles, built-in presets (`project_id` NULL) or per-project: kind (basic/dynamic), font, size, colours, animation (none/karaoke/box-highlight/word-pop/glide), position.
- `brand_kits` — name, logo path, fonts/colours as JSON.
- `exports` — render jobs' output: resolution, burn flag, status, output path, file size, error, progress.
- `translations` — per-track translation jobs: engine (`argos` at v1 — offline, free; see below), status, error.
- `api_jobs` — local programmatic Subtitles API jobs (F11, could-have): input, preset, status, output.
- `jobs` — generic background queue: kind (transcribe/render/translate/audio-extract/thumbnail/waveform/model-download), status, progress, payload/result JSON, attempts, error.
- `app_settings` — key/value JSON: default Whisper model, default style, render defaults, data folder path.

Conventions (per the method, adapted to SQLite): `id TEXT PRIMARY KEY` (uuid4 from the app); `created_at` / `updated_at` as `TEXT` ISO-8601 UTC (`strftime('%Y-%m-%dT%H:%M:%fZ','now')`); times inside media as `INTEGER` milliseconds; foreign keys with an explicit `ON DELETE` rule (cascade for owned children, `SET NULL` for optional references); indexes on every foreign key and every filtered/sorted column; `CHECK` constraints on all status/kind/resolution/animation enums and on `end_ms > start_ms`; no money columns anywhere (no billing).

The hard constraint the recon found, as a database problem: a subtitle track is only valid for the edit generation it was made against. `subtitle_tracks.media_edit_generation` records the project's `edit_generation` at transcription time; any trim/split/cut bumps `projects.edit_generation`, and the UI must warn "video edited after subtitling — regenerate" instead of silently showing drifted captions. This is a data rule, not a UI hint.

### IndexedDB mirror (browser cache, not a second source of truth)

Object stores (keyPath `id`): `projects`, `media_assets`, `subtitle_tracks`, `subtitle_lines`, `words`, `caption_styles`, `exports`. Indexes: `subtitle_lines` by `track_id`, `words` by `line_id`, `exports` by `project_id`. Rule: writes go to the sidecar first, then the mirror; reads prefer the sidecar and fall back to the mirror with an "offline edit" banner; on reconnect, the mirror is refreshed and queued local edits are pushed. Video/audio bytes are never stored in IndexedDB.

## API

Base: `http://127.0.0.1:8765/api`. Every route is local-only (caller: the local user via the SPA; no other callers, no keys). "Local function" rows are frontend-only and never touch the network.

| method path | does | who | input | output | flow |
| --- | --- | --- | --- | --- | --- |
| GET /api/health | sidecar status: FFmpeg present, Whisper models available, disk space | local | — | `{status, ffmpeg, models[], disk_free_mb}` | startup |
| GET /api/projects | list projects (folder filter, sort) | local | `?folder_id&sort` | `[project]` | F09, S07 |
| POST /api/projects | create project | local | `{title, aspect_ratio?}` | project | F01/F09, S07 |
| GET /api/projects/{id} | project + assets + track summary | local | — | project detail | F01 |
| PATCH /api/projects/{id} | rename, aspect ratio, fps, brand kit, folder | local | `{...}` | project | F08, S15 |
| DELETE /api/projects/{id} | delete project, DB rows and files | local | — | 204 | S07 |
| GET /api/folders | list folders | local | — | `[folder]` | S07 |
| POST /api/folders | create folder | local | `{name, parent_id?}` | folder | S07 |
| POST /api/projects/{id}/assets | upload video/audio (multipart) + ffprobe | local | file | asset | F01, S08 |
| GET /api/projects/{id}/assets/{asset_id}/stream | stream media bytes (Range) for preview fallback | local | — | media bytes | S09 |
| POST /api/projects/{id}/assets/{asset_id}/waveform | thumbnail + waveform peaks (background job) | local | — | `{thumbnail_path, waveform_path}` | S09 |
| POST /api/projects/{id}/transcribe | start transcription job | local | `{asset_id, language?, model?, detect_speakers?, word_timestamps?}` | job | F01, S10 |
| GET /api/jobs/{id} | job status / progress (poll; SSE later) | local | — | job | F01 |
| GET /api/projects/{id}/tracks | list tracks of a project | local | — | `[track]` | F01, S10 |
| GET /api/tracks/{id} | track + lines + words | local | — | track detail | S11 |
| POST /api/projects/{id}/tracks | create manual track | local | `{language, source=manual}` | track | F02 |
| POST /api/projects/{id}/tracks/import | import SRT/VTT, strict validation | local | file (.srt/.vtt) | track + warnings/errors | F03 |
| POST /api/tracks/{id}/translate | translate track (Argos Translate, local) | local | `{target_lang}` | translation job | F04 |
| GET /api/translations/{id} | translation status | local | — | translation | F04 |
| POST /api/tracks/{id}/lines | add a line (manual) | local | `{start_ms, end_ms, text}` | line | F02 |
| PATCH /api/tracks/{id}/lines/{line_id} | edit line text / timing | local | `{text?, start_ms?, end_ms?}` | line | F01/F02, S11 |
| DELETE /api/tracks/{id}/lines/{line_id} | delete a line | local | — | 204 | F02/F06 |
| POST /api/tracks/{id}/lines/{line_id}/split | split line at a timestamp | local | `{at_ms}` | `[line, line]` | S11 |
| POST /api/tracks/{id}/merge | merge lines | local | `{line_ids}` | line | S11 |
| POST /api/tracks/{id}/shift | shift all lines ±ms | local | `{offset_ms}` | track | could-have |
| POST /api/tracks/{id}/script-edit | delete words → trim video + regenerate track | local | `{deleted_word_ids}` | `{clips, new_track}` | F06 |
| GET /api/styles/presets | built-in caption style presets (original, not Veed's) | local | — | `[style]` | F05, S12 |
| POST /api/projects/{id}/styles | create custom style | local | style fields | style | F05 |
| PATCH /api/tracks/{id}/style | attach a style to a track | local | `{style_id}` | track | F05 |
| POST /api/tracks/{id}/style-from-prompt | rule-based prompt → style (no LLM API) | local | `{prompt}` | style + applied | F10, S13 |
| GET /api/brand-kits | list brand kits | local | — | `[brand_kit]` | S16 |
| POST /api/brand-kits | create brand kit | local | `{name, logo?, fonts?, colors?}` | brand_kit | S16 |
| GET /api/tracks/{id}/download?format=srt\|vtt\|txt | download subtitle/transcript file | local | `format` | file | F07 |
| POST /api/projects/{id}/exports | start burn-in render | local | `{track_id, resolution, format=mp4}` | export | F01, S14 |
| GET /api/exports/{id} | export status / progress | local | — | export | S14 |
| GET /api/exports/{id}/download | download rendered MP4 | local | — | file | S14 |
| POST /api/v1/subtitles | programmatic: video in, captioned MP4 out (local) | local | `{video_url\|upload, preset, language}` | api_job | F11 |
| GET /api/v1/jobs/{id} | programmatic job status | local | — | api_job | F11 |
| POST /api/models/download | download a Whisper model (one-time, from Hugging Face) | local | `{model}` | job | first run |
| POST /api/maintenance/cleanup | delete temp audio, orphaned files, old job payloads | local | — | `{deleted}` | startup/manual |

Route/function count: 43 (40 sidecar routes + 3 frontend-local functions below). Webhooks in: none. Webhooks out: none. No external service is called at runtime except the one-time Hugging Face model download.

Frontend-local functions (no server involved): `renderCaptionOverlay(videoEl, track, style, currentTime)` — live HTML/CSS caption preview on the canvas; `serializeSRT/VTT(lines)` — instant client-side subtitle download from the IndexedDB mirror; `timelineOps` (select/split/drag blocks, playhead sync) — pure editor state in Zustand.

Background jobs (all in-process, queue in the `jobs` table, one transcribe + one render at a time by default — both are CPU-heavy and serial is the safe default on consumer hardware; the rest queue):

| job | trigger | does |
| --- | --- | --- |
| audio-extract + thumbnail + waveform | upload completes | FFmpeg extracts 16 kHz mono WAV for Whisper, poster frame, waveform peaks JSON |
| transcribe | POST /transcribe | faster-whisper with word timestamps + VAD; writes track/lines/words; progress per segment |
| render (burn-in) | POST /exports | generate .ass from lines + style, FFmpeg libass burn-in at chosen resolution |
| translate | POST /tracks/{id}/translate | Argos Translate locally (offline models, free); writes a translated track |
| model-download | first run / POST /models/download | fetch Whisper weights from Hugging Face with progress; models are cached in `~/.cache` |
| cleanup | sidecar startup + every 24 h while running + manual POST | delete temp WAVs, orphaned assets, completed job payloads older than 7 days |

## The parts that bite

- **Word-level timestamp alignment:** faster-whisper returns word timestamps, but alignment drifts on long lines and mumbled speech; the editor must let users re-split lines, and karaoke animation must degrade gracefully to line-level highlighting when word times are missing or untrusted.
- **FFmpeg render reliability:** filter-graph quoting, fontconfig differences per OS, and ASS escaping are the classic failure modes — the .ass generator must escape `{`, `}` and `\`, and renders must run through a fixed, tested filter chain (`subtitles` with `fontsdir` pointed at bundled OFL fonts) rather than string-built commands.
- **4K export performance:** a 4K libass burn-in can exceed RAM on 8 GB machines and runs near real-time at best; default render is 1080p, 4K is opt-in with a disk-space check (temp space ≈ 2x output size) and a progress bar that reports honestly.
- **Timeline-cut desync:** any trim/split after subtitling invalidates timings — enforced by the `edit_generation` rule in the schema section; the UI warns and offers one-click regenerate instead of silently drifting.
- **Long-video transcription time/memory:** base model runs ~4x real-time on a modern CPU; large-v3 needs ~10 GB RAM and is much slower without a GPU; long audio is chunked with VAD and progress is reported per segment, with a cancel that actually stops the job.
- **Browser file handling limits:** multi-GB videos must never be copied into IndexedDB or held as base64; the browser keeps a File handle / object URL for preview, the sidecar works from the disk path.
- **IndexedDB quotas:** per-origin quota is large but eviction is possible; only metadata and small thumbnails live there — video bytes never do, and the sidecar's SQLite is the durable copy.
- **Language and region:** Whisper detects language or takes a language code; it does not take regions, so the recon's "language + region" picker is a UI hint only (region affects nothing in the engine) — say so in the UI rather than pretending otherwise.
- **Offline behaviour:** everything works offline except the first-run model download; if no model is cached, transcription is disabled with a clear message, not a spinner.
- **Data deletion (local GDPR-style wipe):** deleting a project removes its DB rows and its files; a "Delete all my data" action wipes the SQLite file, the IndexedDB stores, and the project folder — no server copy exists to chase.
- **Subtitle format strictness:** SRT import follows the recon's rules (number, non-identical start/end, text, blank line); import errors must name the offending line number instead of failing silently.
- **Font licensing:** only OFL-licensed fonts are bundled (e.g. Inter, Roboto); system fonts are used by name only and never redistributed.

## Build order

1. **M0 — Foundation.** Screens: S07 (dashboard shell), S08 (upload UI). Tables: `folders`, `projects`, `media_assets`, `app_settings`. Routes: health, projects CRUD, folders, upload, stream. Sidecar skeleton + SQLite init + FFmpeg check. Proves the stack.
2. **M1 — Vertical slice: the core loop, ugly.** Upload → transcribe (base model) → line list → SRT export. Screens: S09 (bare preview), S10, S11, S14 (SRT only, no render yet). Tables add: `subtitle_tracks`, `subtitle_lines`, `words`, `jobs`. Routes add: transcribe, job status, tracks get, lines CRUD, SRT download. No styling panel, no burn-in yet.
3. **M2 — Must-haves.** Screens: S12 (styles), S09 (timeline + preview polish), S14 (full render). Tables add: `caption_styles`, `exports`. Routes add: styles CRUD + presets, exports + render job, VTT download, waveform/thumbnail. Word highlight + karaoke ASS generation; burn-in export at 720p/1080p/4K.
4. **M3 — Should-haves.** Manual entry (F02), SRT/VTT import (F03), translation via Argos (F04), speaker labels, Edit with Script (F06), low-confidence flagging, TXT export, brand kits (S16), templates, aspect ratio/resize (S15), prompt-based styling (F10, rule-based), trim/split with the desync guard. Tables add: `brand_kits`, `translations`, `clips`. Routes add: import, translate, script-edit, split/merge, brand kits, PATCH project canvas.
5. **M4 — Could-haves.** Multiple subtitle tracks, local Subtitles API (F11, `api_jobs`), responsive/mobile polish, open-licensed stock media only, FFmpeg audio cleanup, text overlays, transitions/filters, MediaRecorder screen/webcam recording, keyboard shortcuts, social export presets, timing shift, batch captioning queue.
6. **M5 — Fixes from replica-entrepreneur**, once it has run.

## How the 9 skip rows stay out

| skip row | how it stays out |
| --- | --- |
| Veed stock video/image/audio library | Uploads only; no stock tab in the media panel. A later stock feature may use only free/open-licensed sources (e.g. Pexels/Coverr free API) and is a could-have, never Veed's catalogue. |
| Fabric AI talking videos / avatars | No avatar feature, no model, no placeholder UI for it. |
| AI dubbing / voice cloning | No voice features; translation is text-only (Argos). |
| Proprietary AI models (Magic Cut, Eye Contact, Clean Audio) | No equivalent models; FFmpeg filters (loudnorm, afftdn) are offered as "audio cleanup", labelled as filters, not AI. |
| Veed's transcription model | Replaced by local faster-whisper; the engine name is shown in the UI as the honest source. |
| 125-language paid machine translation | v1 ships Argos Translate offline models (free) for a subset of languages; languages without a local model are shown as unavailable, not silently routed to a paid API. |
| Veed brand, logos, trademarks, copy, testimonials | Original AutoCaption Studio branding only; replica-brand will sweep the codebase for Veed strings before launch. |
| Hosted render farm / fal.ai Subtitles API | Rendering is local FFmpeg; the local `/api/v1/subtitles` endpoint is the API, not a hosted service. |
| App Store billing / in-app purchases | No billing exists anywhere in the product. |
| SSO / reviewers / enterprise team controls | No accounts, no teams, no sharing backend. |
| Hosted video pages / embeds / branded hosting | Export produces files the user hosts themselves; no share links, no embeds. |
