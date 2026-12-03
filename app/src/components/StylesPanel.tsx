// Caption styles panel (S12) — preset cards, font/size pickers, colour
// pickers, position, animation. Colours here are caption data, not UI tokens.
import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import type { AnimationKind, CaptionPosition, CaptionStyle } from '../lib/types.ts'
import { CAPTION_FONTS, STYLE_PRESETS } from '../lib/seed.ts'
import { getActiveStyle, useStudio } from '../lib/store.ts'
import { cn } from '../lib/cn.ts'
import { SegmentedControl, Select, Slider } from './ui.tsx'

const SWATCHES = [
  { name: 'White', value: '#FFFFFF' },
  { name: 'Black', value: '#000000' },
  { name: 'Yellow', value: '#FBBF24' },
  { name: 'Green', value: '#4ADE80' },
  { name: 'Red', value: '#F27A7A' },
  { name: 'Blue', value: '#60A5FA' },
  { name: 'Transparent', value: 'rgba(0, 0, 0, 0)' },
  { name: 'Dark box', value: 'rgba(0, 0, 0, 0.65)' },
]

const ANIMATIONS: { value: AnimationKind; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'karaoke', label: 'Karaoke' },
  { value: 'box-highlight', label: 'Box highlight' },
  { value: 'word-pop', label: 'Word pop' },
  { value: 'glide', label: 'Glide' },
]

function ColourField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [hex, setHex] = useStateSafe(value)
  const valid = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(hex) || hex.startsWith('rgba')
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-text">{label}</legend>
      <div role="radiogroup" aria-label={label} className="mt-1 flex flex-wrap gap-2">
        {SWATCHES.map((s) => (
          <label key={s.name} className="relative inline-block" title={s.name}>
            <input
              type="radio"
              name={label}
              value={s.value}
              checked={value === s.value}
              onChange={() => onChange(s.value)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                'block h-7 w-7 rounded-md border border-border peer-checked:ring-2 peer-checked:ring-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent',
              )}
              style={{ backgroundColor: s.value }}
            />
            <span className="sr-only">{s.name}</span>
          </label>
        ))}
      </div>
      <label className="mt-2 block text-sm text-muted">
        Custom colour
        <input
          type="text"
          value={hex}
          aria-invalid={!valid}
          onChange={(e) => {
            setHex(e.target.value)
            const v = e.target.value.trim()
            if (/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(v)) onChange(v)
          }}
          className={cn(
            'mt-1 block h-10 w-full rounded-md border bg-surface-raised px-3 text-sm text-text',
            valid ? 'border-border-input' : 'border-danger',
          )}
          placeholder="#FFFFFF"
        />
      </label>
      {!valid && <p className="mt-1 text-sm text-danger">Not a valid colour — use a hex value like #FFFFFF.</p>}
    </fieldset>
  )
}

// Local hex-input state that re-syncs when the swatch selection changes
// externally. The effect sync is intentional: a key-based remount would
// steal focus mid-typing, and the input must keep intermediate (invalid)
// text while the user types. (oxlint flags this pattern; it is deliberate.)
// oxlint-disable-next-line react/set-state-in-effect
function useStateSafe(initial: string): [string, (v: string) => void] {
  const [v, setV] = useState(initial)
  useEffect(() => setV(initial), [initial])
  return [v, setV]
}

export function StylesPanel() {
  const { activeStyleId, styleOverrides, applyStyle, updateStyle } = useStudio()
  const style: CaptionStyle = getActiveStyle(activeStyleId, styleOverrides)

  return (
    <div className="space-y-5 p-4">
      <h3 className="text-base font-semibold text-text">Caption style</h3>

      <fieldset>
        <legend className="text-sm font-semibold text-text">Presets</legend>
        <div role="radiogroup" aria-label="Caption presets" className="mt-2 grid grid-cols-3 gap-2">
          {STYLE_PRESETS.map((preset) => {
            const selected = preset.id === activeStyleId
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => applyStyle(preset.id)}
                className={cn(
                  'overflow-hidden rounded-md border bg-surface-raised text-left transition-colors duration-200 ease-app',
                  selected ? 'border-accent ring-2 ring-accent' : 'border-border hover:border-accent',
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex h-[84px] items-center justify-center px-2 text-center"
                  style={{
                    fontFamily: `'${preset.font}', sans-serif`,
                    fontSize: 15,
                    color: preset.text_color,
                    backgroundColor: preset.background_color === 'rgba(0, 0, 0, 0)' ? '#171A1F' : preset.background_color,
                  }}
                >
                  Caption text
                </span>
                <span className="flex items-center gap-1 px-2 py-1.5 text-sm font-semibold text-text">
                  {selected && <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />}
                  {preset.name}
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-1 text-xs text-muted">Original presets written for this product.</p>
      </fieldset>

      <Select label="Font" value={style.font} onChange={(e) => updateStyle({ font: e.target.value })}>
        {CAPTION_FONTS.map((f) => (
          <option key={f} value={f} style={{ fontFamily: `'${f}', sans-serif` }}>
            {f}
          </option>
        ))}
      </Select>

      <Slider
        label="Font size"
        value={style.font_size}
        min={16}
        max={48}
        onChange={(v) => updateStyle({ font_size: v })}
        formatValue={(v) => `${v}px`}
      />

      <ColourField label="Text colour" value={style.text_color} onChange={(v) => updateStyle({ text_color: v })} />
      <ColourField label="Background colour" value={style.background_color} onChange={(v) => updateStyle({ background_color: v })} />
      <ColourField label="Highlight colour" value={style.highlight_color} onChange={(v) => updateStyle({ highlight_color: v })} />

      <SegmentedControl<CaptionPosition>
        label="Position"
        options={[
          { value: 'top', label: 'Top' },
          { value: 'middle', label: 'Middle' },
          { value: 'bottom', label: 'Bottom' },
        ]}
        value={style.position}
        onChange={(v) => updateStyle({ position: v })}
      />

      <fieldset>
        <legend className="text-sm font-semibold text-text">Animation</legend>
        <div role="radiogroup" aria-label="Caption animation" className="mt-1 space-y-1">
          {ANIMATIONS.map((a) => (
            <label key={a.value} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm text-text hover:bg-surface">
              <input
                type="radio"
                name="animation"
                value={a.value}
                checked={style.animation === a.value}
                onChange={() => updateStyle({ animation: a.value })}
                className="accent-[var(--ds-accent)]"
              />
              {a.label}
            </label>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted">
          Karaoke and word-pop highlight the spoken word as the video plays. If word timings are missing, the
          highlight falls back to the whole line.
        </p>
      </fieldset>
    </div>
  )
}
