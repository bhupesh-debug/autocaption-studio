# Recon map: Veed (web) — AutoCaption Studio reference

Scope: the auto-captioning slice of Veed plus the surrounding product shell it lives in (dashboard, editor, export, pricing, accounts). The clone, AutoCaption Studio, is the caption loop only: upload video → auto-transcribe → edit subtitles → style captions → export (SRT/VTT + burned-in video).
For: the user's own product, zero-paid-cost (local Whisper, FFmpeg, free hosting).
Date: 2026-12-02

Method note: public sources only. No account was created, no login was used, no paywall was bypassed. The editor itself is login-gated, so editor screens below are reconstructed from Veed's help center, its own learn guides, and independent walkthroughs — marked as such. No screenshots were taken (reference-only by method); no source code, JS bundles, or private APIs were read.

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | Help center (home) | https://help.veed.io/ | Thin render; notes a redesigned dashboard and links a dashboard guide |
| 2 | Support article: VEED Subtitles API | https://support.veed.io/en/articles/15230204-veed-subtitles-api | fal.ai-hosted endpoint, pricing, limits |
| 3 | API docs (self-serve VEED API) | https://api.veed.io/docs | Referenced from newsroom; not read in full (docs index) |
| 4 | Pricing page | https://www.veed.io/pricing | Plan tiers, AI credits, subtitle limits, Stripe billing, FAQ |
| 5 | Subtitles API launch | https://landing.veed.io/learn/veed-subtitles-api-launch | 28 presets, pipeline, $0.10/min |
| 6 | API self-serve announcement | https://www.veed.io/newsroom/veed-is-now-api-self-serve | api.veed.io, prepaid credits, model rates |
| 7 | Subtitle API launch (landing) | https://landing.veed.io/learn/veed-launches-subtitle-api | End-to-end styled burned-in subtitles |
| 8 | App Store: VEED (full app) | https://apps.apple.com/us/app/veed-ai-video-creation/id6776691383 | iOS 18+, v1.1, in-app plan prices |
| 9 | App Store: VEED Lite | https://apps.apple.com/in/app/veed-lite-quick-video-edits/id1634439688 | iPhone only, iOS 16+, v8.15.2, 10-min clips |
| 10 | iPhone app announcement | https://www.veed.io/newsroom/veed-is-now-on-iphone | Web/mobile project sync, App Store billing |
| 11 | Homepage | https://www.veed.io/ | Hero, demo videos, customer logos, testimonials, G2 4.6/5 (2139 ratings) |
| 12 | Add Subtitles tool page | https://www.veed.io/tools/add-subtitles | 3-step flow, FAQ, related tools |
| 13 | Auto Subtitle Generator page | https://www.veed.io/tools/auto-subtitle-generator-online/video-caption-generator | 125+ languages, FAQ, style/animation notes |
| 14 | AI Caption Generator page | https://www.veed.io/tools/auto-subtitle-generator-online/video-caption-generator | Same page family; dynamic subtitles, translate tab |
| 15 | Learn: auto subtitle generator guide | https://www.veed.io/learn/auto-subtitle-generator-the-easiest-one-youll-ever-need | Step-by-step, API mention, translation steps |
| 16 | Learn: add subtitles + translate in 60s | https://landing.veed.io/learn/how-to-automatically-add-subtitles-to-mp4-and-translate-them-in-60-seconds | Upload sources, Translate tab, download options |
| 17 | Independent subtitle deep-dive | https://professionalstoolkit.com/articles/veed-subtitles | Plan gating, workflow order, orange low-confidence words |
| 18 | Independent how-to | https://animatecaptions.com/blog/how-to-add-subtitles-in-veed | Step-by-step with plan limits, SRT import rules |
| 19 | Independent generator guide | https://blog.tribute.co/veed-subtitle-generator/ | Detect Speakers toggle, export routes |
| 20 | Independent editor walkthrough | https://www.pickveo.com/news/get-started-veed-beginner | Dashboard, canvas, timeline, export/share |
| 21 | Independent beginner guide | https://godofprompt.ai/blog/how-to-make-videos-with-veed/ | Dashboard, editor layout, export settings |
| 22 | Independent review | https://www.freelancevideocollective.com/reviews/veed/ | Dashboard, timeline, export, social sharing |
| 23 | Independent review (pricing) | https://www.revoyant.com/product/veed-io | Plan comparison, credits, team limits |
| 24 | Independent pricing review | https://realtest.org/tools/veed.io/ | Plan/limits table, free-tier rules |

Changelog: no public changelog page was found in the sources above (searched; none surfaced). Walkthrough videos: Veed's own product-demo clips are embedded on the homepage; its YouTube channel ("VEED STUDIO") is referenced by reviewers but no video was watched directly.

## Core loop

Upload a video, auto-transcribe its speech into timestamped subtitles, edit and style the captions on a timeline, and export the video with captions burned in or as an SRT/VTT file.

## Screens

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Homepage | https://www.veed.io/ | Position the product, start signup | Hero headline, demo videos, customer logos, testimonials, G2 badges, CTAs | Filled (desktop). Mobile not directly observed |
| S02 | Add Subtitles tool page | https://www.veed.io/tools/add-subtitles | SEO landing for the caption tool; 3-step explainer + FAQ | Step cards, FAQ accordion, related-tools links, rating block | Filled |
| S03 | Auto Subtitle Generator page | https://www.veed.io/tools/auto-subtitle-generator-online/… | Same tool, alternate landing; language breadth | Step cards, language index links, FAQ | Filled |
| S04 | AI Caption Generator page | https://www.veed.io/tools/auto-subtitle-generator-online/video-caption-generator | Dynamic-caption angle of the same tool | Step cards, FAQ, related tools | Filled |
| S05 | Pricing | https://www.veed.io/pricing | Plan comparison and billing FAQ | Plan cards, monthly/yearly toggle, FAQ accordion | Filled (plan grid itself renders client-side; tiers confirmed via FAQ + independent reviews) |
| S06 | Signup / login | Top-right CTA from marketing pages (gated, not observed) | Create account (email-only signup per guides) | Email form (per guides) | Not observed — gated |
| S07 | Dashboard | After login (gated, reconstructed) | Project hub | Create Project button, recent projects, templates, stock library, folders, brand kits, workspaces, Team Billing | Reconstructed from help + walkthroughs; empty/filled states inferred |
| S08 | New project / upload | Create Project from S07 | Get media into a project | Drag-drop zone, device file picker, Dropbox, camera/record, YouTube link import | Empty, uploading/progress (per guides) |
| S09 | Editor shell | Opens after upload | The working surface | Left tool toolbar, center preview canvas, bottom multi-track timeline, top bar (undo/redo, settings), right properties panel | Reconstructed; filled state described in walkthroughs |
| S10 | Subtitles panel | Subtitles tab in left toolbar of S09 | All subtitle sources and controls | Auto Subtitle button, language + region picker, Detect Speakers toggle, Manual entry, Upload Subtitle File, Translate tab, Options download menu | Reconstructed; loading (transcribing) + filled states per guides |
| S11 | Subtitle editor / transcript | Inside S10 after generation | Fix the transcript | Line list with timestamps, inline text editing, orange low-confidence words, split line, drag blocks on timeline to retime | Reconstructed; filled state per guides |
| S12 | Caption styles panel | Styles section of S10 | Look of the captions | Font picker, size, text/background colors, preset style cards, animation picker (box highlight, karaoke, dynamic word-pop), speaker styles | Reconstructed; filled state per guides |
| S13 | VEED AI prompt panel | VEED AI entry in editor | Plain-language caption edits | Prompt input, version history list, apply/regenerate | Reconstructed from marketing + tool page copy |
| S14 | Export modal | Export button, top right of S09; Done first | Render and download | Resolution picker (720p/1080p/4K), format (MP4), Burn Subtitles toggle, render progress, download + share links | Reconstructed; rendering + done states per guides |
| S15 | Canvas / project settings | Canvas dropdown + top bar in S09 | Output geometry | Aspect-ratio picker (per platform), resolution, frame rate, background color/image | Reconstructed |
| S16 | Brand kit settings | Dashboard sidebar / editor | Reusable brand styling | Logo upload, brand fonts, brand colors, templates; limited kit on Creator, multiple on Pro | Reconstructed |
| S17 | Team billing / workspace settings | Dashboard dropdown → Team Billing | Seats and billing | Per-seat plan list, invite editors, auto-renewal toggle, SSO (Enterprise) | Described in pricing FAQ; not observed |
| S18 | Templates gallery | Dashboard | Start from a preset | Template cards by use case, preview, use-template action | Reconstructed from walkthroughs |
| S19 | Stock media library | Media tab in S09 / dashboard | Licensed filler media | Search, video/image/audio grids, add-to-timeline | Reconstructed |
| S20 | Help center + articles | https://help.veed.io/ | Docs and how-tos | Search, category lists, article pages | Home seen (thin render); articles referenced, not individually opened |
| S21 | API docs / Subtitles API | https://api.veed.io/docs; https://support.veed.io/en/articles/15230204-veed-subtitles-api | Programmatic captioning | Endpoint reference, preset list, fal.ai playground, pricing table | Docs index referenced; support article read |
| S22 | iOS apps | App Store listings (VEED + VEED Lite) | Mobile editing + sync | App description, screenshots, ratings, in-app purchases, version history | Filled (store pages) |
| S23 | Learn / blog articles | https://landing.veed.io/learn/… | SEO guides for each tool | Step-by-step guides, internal links | Filled (two read) |
| S24 | Account settings | Dashboard sidebar | Profile, preferences, storage | Plan usage meters (credits, subtitle minutes, storage), export preferences | Reconstructed; not observed |

## Flows

```
F01 Auto-caption a video (core loop)
    S07 -> S08 -> S09 -> S10 -> S11 -> S12 -> S14
    happy path clicks: ~10 (Create Project, upload, Subtitles tab, Auto Subtitle,
    pick language, Start, Done, Burn Subtitles on, Export, Download)
    edge: no speech detected (empty transcript); wrong language/region picked
    (accuracy drops); editing the video after subtitles exist desyncs timestamps
    (help center: cut first, caption last, regenerate after edits); low-confidence
    words flagged orange need manual review; free plan caps at 10 min/month
    and watermarked 720p export; long videos render for minutes

F02 Manual subtitles
    S07 -> S08 -> S09 -> S10 -> S11 -> S14
    happy path clicks: ~8 (Create, upload, Subtitles, Transcribe Manually,
    type lines with Enter for new lines, Done, Export, Download)
    edge: no auto-transcript, so Edit with Script is not unlocked; timing set
    by dragging blocks on the timeline

F03 Import SRT / VTT file
    S07 -> S08 -> S09 -> S10 -> S11 -> S14
    happy path clicks: ~8 (Create, upload, Subtitles, Upload Subtitle File,
    pick file, review, Done, Export)
    edge: strict SRT format required (number, start/end times not identical,
    text, blank line); empty boxes and stray spaces are common import errors;
    TXT can be downloaded but not uploaded

F04 Translate captions
    S10 (after F01) -> Translate tab -> Add Subtitle Track -> pick target
    language -> Create -> Edit to activate -> S14
    happy path clicks: ~7
    edge: translation minutes are metered (30-min video = 30 min per language);
    translated track must be activated before export; download of translated
    SRT is a paid-tier feature

F05 Style and animate captions
    S11 -> S12 -> preview in S09 -> S14
    happy path clicks: ~5 (open Styles, pick preset/font, set colors, pick
    animation, Done)
    edge: advanced styles and speaker styles are plan-gated; mixing two
    styles in one project is not supported (workaround: export, re-upload)

F06 Edit with Script (text-based editing)
    S11 (auto subtitles only) -> delete words in transcript -> timeline
    trims to match -> regenerate subtitles after the cut
    happy path clicks: ~4
    edge: only available when subtitles were auto-generated, not typed or
    uploaded; deleting words cuts the corresponding video

F07 Download subtitle file (SRT / VTT / TXT)
    S10 -> Options -> pick format -> download
    happy path clicks: ~3
    edge: download is Pro+; free/Creator can only burn captions into video

F08 Resize / repurpose for a platform
    S09 -> S15 (aspect ratio) -> S14 (export preset)
    happy path clicks: ~4
    edge: caption position must be re-checked after resize (mobile safe areas)

F09 Sign up and first project
    S01 -> S06 -> S07 -> S08
    happy path clicks: ~4 (sign up with email, Create Project, upload)
    edge: no credit card required on free; email-only signup per guides

F10 Caption via VEED AI prompt
    S09 -> S13 -> type prompt ("add subtitles, bold white text, highlight
    key words in yellow") -> review version -> fine-tune in S10/S12
    happy path clicks: ~4
    edge: AI output still needs a manual accuracy pass; versions are saved
    and can be reverted

F11 Subtitles API pipeline (developer)
    S21 -> POST video_url + preset -> poll request_id -> receive MP4
    happy path clicks: 0 (programmatic)
    edge: max 2h at ≤1080p, 1h above; 1-min minimum charge; no translation;
    bring-your-own SRT supported; billed via fal.ai, not VEED seats

F12 Mobile edit and sync
    S22 (install) -> record/upload -> auto captions -> project syncs to web
    happy path clicks: ~6
    edge: VEED Lite caps clips at 10 min; full app needs iOS 18+; AI credit
    top-ups not available in-app
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Top nav | marketing (logo, links, Sign up), app (project name, undo/redo, Export) | default, scrolled | S01–S05, S09 |
| CTA button | primary, secondary, ghost | default, hover, disabled, loading | S01–S05, S08, S10, S14 |
| Hero | headline + demo video + trust row | filled | S01 |
| Logo / trust row | customer logos, G2 badges, star rating | filled | S01, S02–S04 |
| Pricing table | Free / Creator / Pro / Studio / Enterprise, monthly-yearly toggle | default, selected tier | S05 |
| FAQ accordion | question/answer | collapsed, expanded | S02–S05 |
| Left tool toolbar | Media, Text, Subtitles, Elements, Audio, Filters, Transitions, AI | active tab, badge | S09, S10–S12 |
| Preview canvas | 16:9, 9:16, 1:1, custom; play/pause, scrub | empty, playing, paused | S09 |
| Timeline | video track, audio track, text/subtitle track; zoom slider | empty, filled, trimming, splitting | S09, S11 |
| Subtitle block | line block on timeline | default, selected, dragging, low-confidence | S09, S11 |
| Playhead + scrubber | — | idle, playing | S09 |
| Language picker | language + region dropdowns | default, open, selected | S10 |
| Toggle switch | Burn Subtitles, Detect Speakers, Add Translation | on, off, disabled (plan-gated) | S10, S14 |
| Style preset card | basic presets, dynamic presets | default, selected, locked (plan) | S12 |
| Font picker | font list + size control | default, selected | S12 |
| Color picker | text color, background color, highlight color | default, picked | S12 |
| Animation picker | box highlight, karaoke, word-pop, glide | default, selected | S12 |
| Transcript line row | text + timestamps + confidence flag | default, editing, flagged-orange | S11 |
| Prompt input | VEED AI text field + submit | empty, typing, generating, done | S13 |
| Version history list | saved AI versions | current, previous | S13 |
| Export modal | resolution, format, burn toggle, progress | idle, rendering, done, error | S14 |
| Progress bar | upload, transcribe, render | 0–100%, indeterminate | S08, S10, S14 |
| Download menu | SRT, VTT, TXT, zipped tracks | default, locked (plan) | S10 |
| Toast / inline notice | success, warning (desync), error (import format) | transient | S09–S11, S14 |
| Search | help center, stock library, templates | empty, results | S19, S20 |
| Modal dialog | confirm, settings | open, closed | S09, S15–S17 |
| Plan usage meter | AI credits, subtitle minutes, storage | normal, near-limit, over | S07, S24 |
| Brand kit picker | logo, fonts, colors | empty, filled | S12, S16 |

## Inferred data model

```
User  id, email, plan (free/creator/pro/studio/enterprise), seats, ai_credits_balance,
      subtitle_minutes_used, storage_used_gb, created_at
      evidence: S05 pricing FAQ, S17 billing, S24 usage meters
      confidence: high

Workspace  id, owner_id, name, editors[], reviewers[] (enterprise), brand_kits[]
      evidence: S07 dashboard sidebar, S17 team billing
      confidence: medium

Project  id, workspace_id, title, aspect_ratio, resolution, fps, duration_sec,
      status (draft/rendering/exported), created_at, updated_at
      evidence: S07 recent projects, S09 editor, S15 canvas settings
      confidence: high

MediaAsset  id, project_id, kind (video/audio/image), source (device/dropbox/camera/youtube),
      filename, size_bytes, duration_sec, storage_url
      evidence: S08 upload sources, S19 stock library
      confidence: high

Clip  id, project_id, asset_id, track (video/audio), timeline_start_ms,
      timeline_end_ms, trim_in_ms, trim_out_ms
      evidence: S09 timeline trim/split behavior in walkthroughs
      confidence: medium

SubtitleTrack  id, project_id, language, region, source (auto/manual/upload),
      is_translation, translated_from_track_id
      evidence: S10 panel (three sources, Translate tab)
      confidence: high

SubtitleLine  id, track_id, index, start_ms, end_ms, text, speaker_label,
      confidence (low-confidence words flagged)
      evidence: S11 transcript rows, S10 orange flags
      confidence: high

Word  id, line_id, text, start_ms, end_ms, confidence, highlighted
      evidence: word-level dynamic highlighting + karaoke animation + low-confidence
      word flags imply word timestamps exist
      confidence: medium

CaptionStyle  id, name, kind (basic/dynamic), font, font_size, text_color,
      background_color, highlight_color, animation, position
      evidence: S12 styles panel, S21 API presets (7 dynamic + 21 basic)
      confidence: high

BrandKit  id, workspace_id, name, logo_url, fonts[], colors[]
      evidence: S16 brand kit settings, S05 plan gating
      confidence: high

Export  id, project_id, resolution (720p/1080p/4K), format (mp4), burn_subtitles,
      status (queued/rendering/done/failed), output_url, watermark
      evidence: S14 export modal, S05 resolution limits
      confidence: high

Translation  id, track_id, source_lang, target_lang, minutes_used
      evidence: S10 Translate tab, S05 minute-based metering
      confidence: medium

ApiJob  id, video_url, preset, request_id, status, output_url, minutes_billed
      evidence: S21 Subtitles API (fal.ai), three-step flow
      confidence: high

Subscription  id, user_id, plan, billing_cycle (monthly/yearly), seats,
      auto_renew, credits_allowance
      evidence: S05 pricing, S17 Team Billing
      confidence: high
```

Relationships: User 1-n Workspace, Workspace 1-n Project, Project 1-n MediaAsset, Project 1-n Clip, Project 1-n SubtitleTrack, SubtitleTrack 1-n SubtitleLine, SubtitleLine 1-n Word, SubtitleTrack 1-1 CaptionStyle, Workspace 1-n BrandKit, Project 1-n Export, SubtitleTrack 1-n Translation, User 1-1 Subscription.

## Feature matrix

See `features.csv`. Must: 11, should: 13, could: 14, skip: 9.

## Out of scope (cannot or should not be cloned)

- Veed's stock video/image/audio library (licensed content; clone uses user uploads only)
- Fabric AI talking-video model and AI actors (proprietary model)
- AI dubbing / voice cloning / lip-sync models (proprietary; paid inference)
- Eye Contact Correction, Magic Cut, Clean Audio proprietary models (replace with FFmpeg filters where possible, not the same models)
- Veed's own transcription model (clone uses local Whisper — same capability, different engine)
- 125-language machine translation service (needs a paid MT API; clone ships a free-tier subset or none at v1)
- Veed brand, logos, trademarks, marketing copy, testimonials, G2 badges
- Veed's hosted render farm / C++ render node and fal.ai-hosted Subtitles API (clone renders locally with FFmpeg)
- App Store listings, in-app purchase billing, Apple/Google pay walls
- Team features that depend on Veed's network: SSO, reviewers, private workspaces, shared workspaces, review mode
- Hosted video sharing pages, embeds, branded video hosting, comments

## Size

Screens 24, flows 12, entities 13. Hard parts: (1) word-level timestamp alignment and karaoke/dynamic animations synced to speech; (2) burned-in export rendering — styled subtitles (ASS) through FFmpeg with fonts and animations, at up to 4K, without a render farm; (3) timeline editing where cuts after subtitling desync timestamps, and keeping subtitle timing correct through trims/splits; (4) local Whisper transcription that is fast enough in-browser/local and accurate across accents/languages. Size: L.
