# Component specs — AutoCaption Studio

Source: `replica/recon.md` component inventory (28 rows) plus six components
the architecture implies (marked ADDED). Every token name below is a role from
`tokens.json`; components use role utilities (`bg-surface text-muted`), never
raw hex. States listed are the ones the recon saw **plus** the ones each
component should have (focus-visible, disabled, loading, error, empty).

Shared rules, all components: real semantic elements (`<button>`, `<input>`,
`<select>`, `<dialog>`); visible 2px accent focus ring on `:focus-visible`
(from `tokens.css`, never removed); hover is pointer-only and never the sole
indicator of state; every icon-only control has an `aria-label` and a tooltip;
loading keeps the label in the DOM for screen readers (`aria-busy`, no label
removal); disabled controls are `disabled` (not `aria-disabled` alone) except
in toolbars where `aria-disabled` + tooltip explains why.

## Button

```
variants  primary, secondary, ghost, danger, icon-only
sizes     sm 32px, md 40px, lg 48px; icon-only is square (32/40px)
states    default, hover (bg-accent-hover / bg-surface-raised), active
          (scale .98, 120ms), focus-visible (2px accent ring), disabled
          (text-muted at 50% opacity, no pointer events), loading (spinner
          16px + label kept, aria-busy)
tokens    primary: bg-accent text-on-accent radius-md font sm-strong
          secondary: bg-surface-raised text-text border-border radius-md
          ghost: transparent text-text, hover bg-surface
          danger: bg-danger text-on-accent
          icon-only: ghost + 16px Lucide icon
a11y      real <button type="button">; loading announces via aria-live="polite"
          on the button's status text; destructive actions (Delete project)
          open a confirm dialog, never delete on one click
used on   S01-S05 (CTAs), S07 (Create Project), S08 (upload actions),
          S09 (Export, undo/redo), S10 (Auto Subtitle, Done), S14
```

## Top nav

```
variants  marketing (logo, links, Sign up), app (project title, undo/redo,
          theme toggle, Export)
sizes     header 56px; marketing links text-sm; app title text-sm-strong
states    default, scrolled (marketing: bg-bg + border-b + shadow-card),
          project title editable on click (becomes a text input, Enter/blur
          saves, Esc reverts)
tokens    bg-bg (app) / bg-bg with border-border on scroll (marketing);
          text-text; muted links text-muted
a11y      <header> + <nav aria-label="Primary">; project title is a <button>
          that opens the rename input, not a bare div; skip link "Skip to
          editor" as the first focusable element
used on   S01-S05, S09
```

## Hero (marketing)

```
variants  single hero only: headline + subhead + primary CTA + demo video
sizes     display 40/44/700 headline; base 16/24 subhead; content max 1200px
states    filled (demo video autoplays muted, loop, with play/pause control);
          reduced-motion: video paused, poster frame shown
tokens    bg-bg; headline text-text; subhead text-muted; CTA primary button
a11y      demo video has aria-label and a pause button; headline is the page
          <h1>; no autoplaying audio ever
used on   S01
```

## Logo / trust row

```
variants  trust row (customer wordmarks as text, never copied logos), G2-style
          rating badge (original copy only — no Veed testimonials, no G2
          badges, which are Veed-owned)
sizes     wordmarks text-sm-strong text-muted; rating text-sm
states    filled; empty state is no row at all (never a placeholder logo)
tokens    text-muted; border-border dividers
a11y      decorative wordmarks aria-hidden; the rating is real text, not an
          image of stars
used on   S01, S02-S04
```

## Pricing table

```
variants  plan cards (Free/Pro-style tiers are the product's own plans — this
          product has no billing, so the table is a feature comparison of
          local capabilities, not prices); monthly/yearly toggle is OUT
          (no billing exists)
sizes     cards min 280px, gap 16; tier name lg/600, price display/700
states    default, selected tier (border-accent + accent-soft wash),
          feature present/absent (check icon vs muted dash)
tokens    bg-surface-raised cards on bg-surface; border-border; selected
          border-accent
a11y      a real <table> on wide screens with <th scope="col"> per tier;
          cards are <article> with headings on narrow screens; the toggle
          is a radiogroup, not two buttons
used on   S05
```

## FAQ accordion

```
variants  single open at a time (marketing pages, help center)
sizes     question text-base/600, answer text-sm, chevron 16px
states    collapsed, expanded (chevron rotates 180deg, 200ms ease);
          hover bg-surface on the question row
tokens    border-border dividers; text-text question; text-muted answer
a11y      <button aria-expanded> + region with aria-controls; arrow keys move
          between questions; the answer is in the DOM only when open
used on   S02-S05, S20
```

## Left tool toolbar (icon rail)

```
variants  Media, Text, Subtitles, Elements, Audio, Filters, Transitions,
          Prompt (local rule-based styling; NOT an LLM)
sizes     rail 64px wide; tab 56px tall; icon 20px + label xs (12px)
states    default, hover bg-surface-raised, active (accent-soft wash +
          text-accent + 2px accent bar on the rail edge), badge dot for
          "subtitles ready"
tokens    bg-surface; active bg-accent-soft text-accent; label text-muted
a11y      role="tablist" with aria-selected per tab; arrow keys move between
          tabs; each tab is a real <button> with aria-label; the active tab
          owns the properties panel via aria-controls
used on   S09, S10-S12
```

## Preview canvas

```
variants  16:9, 9:16, 1:1, custom; letterboxed in the canvas area
sizes     fills remaining editor space; max 100% of the panel; controls bar
          40px below the video
states    empty (dropzone prompt + "Open a video" button), loading (skeleton
          shimmer, no spinner over black), playing, paused, scrubbing
          (frame updates live), error (media failed to load, with retry)
tokens    bg-surface-sunken canvas area; controls text-text on
          bg-surface-raised; scrubber track border-border, fill accent
a11y      <video> with native controls disabled in favour of custom controls
          that are real buttons; play/pause is Space (when the canvas has
          focus) or K; the caption overlay is aria-hidden (the transcript
          panel is the accessible equivalent); time is shown as text
          (mono xs) and announced on seek
used on   S09
```

## Timeline

```
variants  video track, audio track (waveform), subtitle track; zoom slider;
          ruler with timecodes
sizes     default height 200px, resizable 140-320px (drag handle, 8px);
          track height 48px video/audio, 40px subtitle; ruler 24px
states    empty (no media: "Upload a video to start"), filled, trimming
          (edge handles appear on hover/selection), splitting (split point
          preview line), desync warning (accent? no — warning banner above
          the timeline when edit_generation mismatches the track)
tokens    bg-surface-sunken; tracks bg-surface-raised with border-border;
          ruler text-muted mono xs; playhead 2px accent
a11y      timeline is a listbox of clips with arrow-key navigation; trim
          handles are keyboard-adjustable (Shift+arrows = 1s, arrows = 1
          frame); the playhead position is announced as a timecode on seek;
          zoom is a slider (see Slider)
used on   S09, S11
```

## Subtitle block (timeline)

```
variants  line block; low-confidence block (warning tint)
sizes     height 40px; min width 24px; text inside clipped at xs
states    default (bg-surface-raised, border-border), selected
          (border-accent + accent-soft wash), dragging (shadow-pop, ghost
          of original position), low-confidence (warning-surface wash +
          warning left border), overlapping (error: danger border + tooltip)
tokens    default bg-surface-raised; selected border-accent bg-accent-soft;
          low-confidence bg-warning-surface border-warning
a11y      role="option" in the subtitle track listbox; Enter opens the line
          in the transcript editor; Delete removes with confirm; drag has a
          keyboard equivalent (nudge with arrows, see Timeline)
used on   S09, S11
```

## Playhead + scrubber

```
variants  playhead line + handle; scrubber (video progress) in the canvas
          controls
sizes     playhead 2px wide, handle 12px circle; scrubber track 4px
states    idle, playing (playhead advances with video currentTime),
          dragging (timecode tooltip follows the pointer)
tokens    playhead bg-accent; handle bg-accent with on-accent ring;
          scrubber track border-border, played fill accent
a11y      the scrubber is a native <input type="range" aria-label="Seek">
          with arrow-key stepping (1s, Shift = 10s); the playhead position
          is mirrored as text (mono xs) next to the canvas controls
used on   S09
```

## Language picker

```
variants  language dropdown (+ region shown as a UI hint only — Whisper takes
          no region; the UI says so in the helper text, per architecture)
sizes     input md 40px; menu max-height 320px, scrollable
states    default, open (shadow-pop, border-accent), selected (check icon),
          loading (detecting language: "Detecting…" with spinner),
          empty search result ("No language matches")
tokens    bg-surface-raised menu; border-border; selected bg-accent-soft
          text-accent; input border-input
a11y      native <select> where the list is short, otherwise a combobox
          (role="combobox", aria-expanded, listbox of options, type-ahead);
          the detected language is announced, not silently applied
used on   S10
```

## Toggle switch

```
variants  Burn Subtitles, Detect Speakers, Add Translation, theme toggle
sizes     track 40x22px, thumb 18px
states    on (bg-accent, thumb right), off (bg-border-input, thumb left),
          disabled (50% opacity + tooltip explaining why, e.g. "needs a
          subtitle track first"), focus-visible ring
tokens    on bg-accent; off bg-border-input; thumb bg-surface-raised
a11y      real <button role="switch" aria-checked>; label is a <label> tied
          to the switch; Space/Enter toggles; state change is announced
          via aria-live on the setting row
used on   S10, S14
```

## Style preset card

```
variants  basic presets, dynamic presets (karaoke, word-pop, box highlight)
sizes     card 148px wide, preview area 84px tall, name xs/600 below
states    default, hover (border-accent), selected (border-accent 2px +
          accent-soft wash + check badge), locked (never in this product —
          no paywall; listed only because the recon saw it on Veed)
tokens    bg-surface-raised; preview uses the preset's own caption colours
          (user data, not UI tokens); name text-sm
a11y      radiogroup of cards (arrow keys move, Enter selects); each card is
          a <button> with the preset name as its label; the preview is
          aria-hidden, the name carries the meaning
used on   S12
```

## Font picker

```
variants  font list (bundled OFL set only: Inter, Roboto, Open Sans,
          Montserrat, Oswald, Bebas Neue) + size control (slider + number)
sizes     list rows 40px; each row renders its own name in its own font
states    default, selected (check + accent-soft), hover bg-surface
tokens    bg-surface-raised; selected bg-accent-soft text-accent
a11y      listbox with arrow-key navigation; the size control is a Slider
          paired with a number input (both bound to the same value)
used on   S12
```

## Color picker

```
variants  text colour, background colour, highlight colour; swatch grid +
          custom hex input
sizes     swatch 28px, grid gap 8; custom input md 40px
states    default, picked (2px accent ring + check), hover (ring border),
          invalid hex (danger border + "Not a valid colour" message)
tokens    swatches are user data (caption colours); the control chrome is
          bg-surface-raised border-border; error text-danger
a11y      swatches are radio inputs in a radiogroup with the colour name as
          label (never colour alone); the hex input is a text input with a
          label; keyboard users can type a hex value without touching swatches
used on   S12
```

## Animation picker

```
variants  none, karaoke, box highlight, word-pop, glide
sizes     option rows 40px with a 32px animated preview chip
states    default, selected (accent-soft + check), preview plays on hover
          (paused under prefers-reduced-motion)
tokens    bg-surface-raised; selected bg-accent-soft text-accent
a11y      radiogroup; each option's name is the label; the preview chip is
          aria-hidden; reduced-motion shows a static frame, never motion
used on   S12
```

## Transcript line row

```
variants  line row: timecode, text (contentEditable), speaker label chip,
          confidence flag
sizes     row min 40px; timecode mono xs text-muted; text sm
states    default, editing (border-accent on the text field, autosaves on
          blur, 300ms debounce), flagged (low-confidence words in
          text-warning with a dotted underline + tooltip "Low confidence —
          check this word"), selected (accent-soft wash, synced with the
          timeline block), desync (warning banner, not per-row)
tokens    bg-transparent rows on bg-surface; editing border-accent;
          flagged text-warning on warning-surface for the word span
a11y      each row is a listitem with a labelled text input; timecodes are
          text, not controls; speaker label is a <select>; low-confidence
          words are real text with a title, never colour alone (the dotted
          underline is the second cue)
used on   S11
```

## Prompt input (style commands)

```
variants  single-line prompt + submit; version history below it
sizes     input lg 48px; submit button md 40px
states    empty (placeholder: "Describe the caption style…"), typing,
          generating (spinner + "Applying…" + cancel button), done
          (new version appears in history), error (danger text + "Try
          again" — the rule-based parser never calls a network API)
tokens    bg-surface-raised input; border-input; error text-danger
a11y      <label> for the input; generating state uses aria-busy and a
          live region ("Style applied" / "No rule matched — nothing
          changed"); Esc cancels generation; history entries are buttons
used on   S13
```

## Version history list

```
variants  saved style versions, newest first
sizes     row 40px; version name text-sm-strong, time text-muted xs
states    current (accent-soft wash + "Current" chip), previous (hover
          bg-surface), restoring (spinner on that row only)
tokens    bg-surface; current bg-accent-soft; chip bg-accent text-on-accent
a11y      list of buttons ("Restore version from 14:02"); the current one
          is aria-current="true"; restore announces via live region
used on   S13
```

## Export modal

```
variants  resolution picker (720p/1080p/4K), format MP4, Burn Subtitles
          toggle, render progress, download + "open file location" actions
sizes     modal 480px wide, radius-lg, shadow-modal; option rows 48px
states    idle, rendering (progress bar + honest % + cancel), done
          (download button + file size + "Open" action), error (danger
          text naming the failure + "Try 1080p" suggestion), 4K warning
          (disk-space check message before starting)
tokens    bg-surface-raised modal; progress track border-border, fill
          accent; error text-danger
a11y      <dialog> with focus trap and Esc to close (not while rendering —
          close becomes "Cancel render"); the resolution picker is a
          radiogroup; progress is role="progressbar" with aria-valuenow;
          the download is a real link, not a button that fakes one
used on   S14
```

## Progress bar

```
variants  determinate (0-100%), indeterminate (unknown length)
sizes     track 6px, radius-pill; label text-sm above, % mono xs right
states    running, paused (transcription paused), complete (success fill),
          failed (danger fill + retry action)
tokens    track bg-surface-sunken; fill bg-accent; complete bg-success;
          failed bg-danger
a11y      role="progressbar" aria-valuemin/max/now + aria-label naming the
          job ("Transcribing video…"); indeterminate uses aria-valuetext
          ("Working…"); the % is text, not colour alone
used on   S08, S10, S14
```

## Download menu

```
variants  SRT, VTT, TXT, zipped tracks; burn-in MP4 lives in the Export
          modal, not here
sizes     menu 220px wide; rows 36px
states    default, open (shadow-pop), item hover bg-surface, no-paywall
          note: every format is available (no Pro+ lock in this product)
tokens    bg-surface-raised; border-border; hover bg-surface
a11y      menu button with aria-haspopup="menu" aria-expanded; arrow keys
          move, Enter downloads, Esc closes and returns focus to the button;
          each item is a menuitem with its format as the label
used on   S10
```

## Toast / inline notice

```
variants  success, warning (desync), error (import format), info
sizes     toast 360px max, radius-md, shadow-pop; inline notice full-width
          in the panel
states    transient (auto-dismiss 5s for success, persistent for error
          until dismissed), action button optional ("Regenerate", "View")
tokens    success: bg-success-surface text-success; warning:
          bg-warning-surface text-warning; error: bg-danger-surface
          text-danger; info: bg-accent-soft text-accent
a11y      role="status" (success/info) or role="alert" (error/warning);
          dismiss is a real button with aria-label="Dismiss"; toasts never
          steal focus; the desync warning also exists as a persistent
          inline notice in the timeline area, not only as a toast
used on   S09-S11, S14
```

## Search

```
variants  help center search, media/template search (local projects only —
          no stock library)
sizes     input md 40px with 16px search icon; results list rows 44px
states    empty (placeholder + recent searches), typing (debounced 200ms),
          results (grouped by type), no results ("Nothing found for
          '…' — try another word")
tokens    bg-surface-raised input; border-input; result hover bg-surface
a11y      combobox with listbox; results are announced via a live region
          ("6 results"); Esc clears and closes; the icon is decorative
used on   S19, S20
```

## Modal dialog

```
variants  confirm (delete project, discard changes), settings (canvas,
          preferences), generic
sizes     480px standard, 640px wide for settings; radius-lg; shadow-modal
states    open (backdrop bg-text at 40% opacity + blur 0), closed; closing
          animates 200ms, then unmounts
tokens    bg-surface-raised; backdrop var(--ds-backdrop); title text-lg/600
a11y      native <dialog> (or Radix Dialog): focus trap, Esc closes,
          initial focus on the least destructive control, focus returns to
          the trigger on close; aria-labelledby the title; destructive
          confirm requires typing nothing — the confirm button is labelled
          with the action ("Delete project")
used on   S09, S15-S17
```

## Plan usage meter

```
variants  local-resource meter (disk space, model cache size) — this product
          has no credits, so the meter shows disk/model usage, not a plan
sizes     bar 6px; label text-sm; value mono xs
states    normal, near-limit (warning at 80%), over (danger + "Free up
          space" action opening cleanup)
tokens    track bg-surface-sunken; fill bg-accent; near-limit bg-warning;
          over bg-danger
a11y      role="progressbar" with a text value ("2.1 GB of 10 GB"); the
          state is text, never colour alone
used on   S07, S24
```

## Brand kit picker

```
variants  logo upload, brand fonts, brand colours; "no kit" option
sizes     kit card 200px; logo thumb 48px; colour swatches 24px
states    empty ("Create a brand kit"), filled (logo + name + colours),
          applying (kit applied to the current track's style)
tokens    bg-surface-raised card; border-border; selected border-accent
a11y      the picker is a radiogroup; logo upload is a labelled file input
          with a text alternative; colour swatches are radios with names
used on   S12, S16
```

## Text input — ADDED (architecture-implied)

```
variants  text, number, search, textarea; with/without leading icon
sizes     sm 32px, md 40px, lg 48px; textarea min 96px, resizable vertical
states    default (border-input), hover (border-text-muted), focus
          (border-accent + 2px accent ring), disabled (bg-surface,
          text-muted), error (border-danger + danger message below),
          readonly (bg-surface)
tokens    bg-surface-raised; text-text; placeholder text-muted;
          error text-danger
a11y      every input has a visible <label> (never placeholder-only);
          errors use aria-describedby + aria-invalid="true"; number inputs
          have min/max/step and keyboard arrows work
used on   S07 (rename), S08 (project title), S11 (transcript), S13, S15
```

## Slider — ADDED (architecture-implied)

```
variants  timeline zoom, font size, volume, playback speed (select, not
          slider — listed here only to say so)
sizes     track 4px; thumb 16px circle; row height 32px
states    default, hover (thumb grows to 20px), dragging (thumb accent +
          value tooltip), disabled, focus-visible ring on the thumb
tokens    track bg-surface-sunken; fill bg-accent; thumb bg-surface-raised
          border-accent
a11y      native <input type="range"> with aria-label and aria-valuetext
          ("Zoom 120%"); arrow keys step, PageUp/PageDown step 10x; the
          value is also shown as text next to the slider
used on   S09 (timeline zoom), S12 (font size), S15
```

## Segmented control — ADDED (architecture-implied)

```
variants  aspect ratio (16:9 / 9:16 / 1:1 / custom), resolution
          (720p / 1080p / 4K), transcript view (lines / words)
sizes     control height 36px; segments min 64px; radius-md container,
          radius-sm segments
states    default, selected (bg-surface-raised + shadow-card + text-text),
          hover (text-text), disabled segment (text-muted, tooltip)
tokens    container bg-surface-sunken; selected bg-surface-raised
a11y      radiogroup with arrow-key navigation; the selected segment is
          aria-checked="true"; labels are text, never icons alone
used on   S14, S15
```

## Tabs — ADDED (architecture-implied)

```
variants  Subtitles panel tabs (Auto / Manual / Upload / Translate),
          settings tabs
sizes     tab height 40px; underline 2px; gap 4
states    default (text-muted), hover (text-text), active (text-accent +
          2px accent underline), disabled
tokens    active text-accent; underline bg-accent; inactive text-muted
a11y      role="tablist" / tab / tabpanel with aria-selected and
          aria-controls; arrow keys move; the panel is labelled by its tab
used on   S10, S24
```

## Dropzone — ADDED (architecture-implied)

```
variants  full-panel dropzone (S08), canvas empty state, timeline drop
sizes     panel min 320px tall; border 2px dashed border-input; radius-lg
states    idle, drag-over (border-accent + accent-soft wash + "Drop to
          upload" text), uploading (progress bar replaces the prompt),
          invalid file (danger border + "That format isn't supported — try
          MP4, MOV, AVI or WebM"), error (retry button)
tokens    idle border-input; drag-over border-accent bg-accent-soft;
          error border-danger text-danger
a11y      the dropzone is a labelled file input (<input type="file">
          visually hidden, label styled as the zone); keyboard users get
          the same "Browse files" button; drag-over is announced via a
          live region; accepted formats are listed as text under the zone
used on   S08, S09 (empty canvas)
```

## Project card — ADDED (architecture-implied)

```
variants  recent project card (thumbnail, title, duration, updated time,
          status chip)
sizes     card 280px min width; thumbnail 16:9; title text-sm-strong
states    default, hover (shadow-card + title text-accent), selected
          (border-accent), rendering (progress bar on the thumbnail),
          menu open (kebab menu: Rename, Duplicate, Delete)
tokens    bg-surface-raised; border-border; status chip bg-accent-soft
          text-accent (draft) / bg-success-surface text-success (done)
a11y      the card is an <article> with a heading link to open it; the
          kebab menu is a menu button; Delete opens the confirm dialog
used on   S07
```
