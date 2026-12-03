# Tailwind mapping — AutoCaption Studio

Stack per `replica/architecture.md`: React + Vite + TypeScript + Tailwind CSS.
This project uses **Tailwind v4** (CSS-first config, `@tailwindcss/vite` plugin).
There is no `tailwind.config.js` to edit; the theme lives in CSS.

## Wiring

`src/index.css` (entry stylesheet) is, in order:

```css
@import "tailwindcss";
@import "./tokens.css";          /* replica/design/tokens.css, copied into src/ */

/* Bridge: Tailwind v4 @theme inline reads the --ds-* custom properties at
   runtime, so switching data-theme="dark" re-themes every utility. */
@theme inline {
  --color-bg: var(--ds-bg);
  --color-surface: var(--ds-surface);
  --color-surface-raised: var(--ds-surface-raised);
  --color-surface-sunken: var(--ds-surface-sunken);
  --color-border: var(--ds-border);
  --color-border-input: var(--ds-border-input);
  --color-text: var(--ds-text);
  --color-text-muted: var(--ds-text-muted);
  --color-accent: var(--ds-accent);
  --color-accent-hover: var(--ds-accent-hover);
  --color-accent-soft: var(--ds-accent-soft);
  --color-on-accent: var(--ds-on-accent);
  --color-danger: var(--ds-danger);
  --color-danger-surface: var(--ds-danger-surface);
  --color-success: var(--ds-success);
  --color-success-surface: var(--ds-success-surface);
  --color-warning: var(--ds-warning);
  --color-warning-surface: var(--ds-warning-surface);

  --font-sans: var(--ds-font-sans);
  --font-mono: var(--ds-font-mono);

  --radius-sm: var(--ds-radius-sm);
  --radius-md: var(--ds-radius-md);
  --radius-lg: var(--ds-radius-lg);

  --shadow-card: var(--ds-shadow-card);
  --shadow-pop: var(--ds-shadow-pop);
  --shadow-modal: var(--ds-shadow-modal);

  --ease-app: var(--ds-motion-ease);
}
```

Why `@theme inline`: plain `@theme` inlines the *value* of the custom property
at build time, which would freeze the light theme. `inline` keeps the `var()`
reference, so the theme switch works. Do not drop the `inline` keyword.

## Theme switching

```ts
// lib/theme.ts — the only place that touches the theme attribute.
export type Theme = "light" | "dark";
export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  localStorage.setItem("acs-theme", t); // preference only, never project data
}
export function initialTheme(): Theme {
  return (localStorage.getItem("acs-theme") as Theme | null)
    ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}
```

Default is light; the toggle lives in the app header (S09) and in Settings (S24).
`app_settings` in SQLite may store the preference for the sidecar-served SPA;
the browser copy is a cache, not the source of truth.

## Utility classes the components use

Colours (every utility exists for both themes via the bridge above):

| role | background | text | border |
| --- | --- | --- | --- |
| bg | `bg-bg` | `text-text` on it | — |
| surface | `bg-surface` | `text-text` / `text-muted` | `border-border` |
| surface-raised | `bg-surface-raised` | `text-text` | `border-border` |
| surface-sunken | `bg-surface-sunken` | `text-text` / `text-muted` | — |
| accent | `bg-accent` | `text-on-accent` | `border-accent` |
| accent-soft | `bg-accent-soft` | `text-accent` / `text-muted` | — |
| danger | `bg-danger` | `text-on-accent` | `border-danger` |
| danger-surface | `bg-danger-surface` | `text-danger` / `text-text` | — |
| success | `bg-success` | `text-on-accent` | — |
| success-surface | `bg-success-surface` | `text-success` / `text-text` | — |
| warning | `bg-warning` | `text-on-accent` | — |
| warning-surface | `bg-warning-surface` | `text-warning` / `text-text` | — |
| border-input | — | — | `border-border-input` |

Type: `text-xs` (12/16/500), `text-sm` (14/20/400), `text-sm font-semibold`
(14/20/600), `text-base` (16/24), `text-lg` (20/28/600), `text-xl` (28/34/700),
`text-display` is not a Tailwind size — use `text-[40px] leading-[44px] font-bold`
or add `--text-display` to the `@theme` block. Mono: `font-mono text-xs` for
timecodes, `font-mono text-sm` for SRT/VTT previews.

Spacing: Tailwind's default scale already is 4px-based (`p-4` = 16px, `gap-2` =
8px, `gap-6` = 24px), so the token scale `[0,4,8,12,16,24,32,48,64]` maps
1:1 to `0,1,2,3,4,6,8,12,16`. No custom spacing tokens needed.

Radius: `rounded-sm` (6), `rounded-md` (10), `rounded-lg` (16), `rounded-full`
(999). Shadows: `shadow-card`, `shadow-pop`, `shadow-modal`. Motion:
`transition-[...] duration-200 ease-app` (base), `duration-100` (fast),
`duration-300` (slow, modals/drawers).

## Rules for replica-build

1. **Never a raw hex in a component.** If a colour is needed that has no role,
   add a role to `tokens.json` and re-run the contrast check — do not inline
   a hex value "just this once".
2. **Never `dark:` variants for theme colours.** The theme switch is
   `data-theme`, not the `dark` class, so `dark:bg-...` utilities do not
   exist in this setup. The role utilities already resolve per theme.
3. **Focus rings come from tokens.css** (`:focus-visible`). Do not add
   per-component `focus:ring-*` classes unless a component genuinely needs
   a different ring (timeline blocks use `ring-2 ring-accent` on selection,
   which is a selection state, not focus).
4. **Caption preview is not Tailwind.** The live caption overlay on the
   preview canvas is styled from the *caption style* (user data in
   `caption_styles`), not from UI tokens — font, size, colours and animation
   come from the style record. Do not style captions with UI utilities.

## If the build lands on Tailwind v3 instead

Keep `tokens.css` as-is and add a `tailwind.config.js` that maps the same
roles to `var()` references:

```js
// tailwind.config.js (v3 fallback only)
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--ds-bg)",
        surface: "var(--ds-surface)",
        "surface-raised": "var(--ds-surface-raised)",
        "surface-sunken": "var(--ds-surface-sunken)",
        border: "var(--ds-border)",
        "border-input": "var(--ds-border-input)",
        text: "var(--ds-text)",
        "text-muted": "var(--ds-text-muted)",
        accent: { DEFAULT: "var(--ds-accent)", hover: "var(--ds-accent-hover)", soft: "var(--ds-accent-soft)" },
        "on-accent": "var(--ds-on-accent)",
        danger: { DEFAULT: "var(--ds-danger)", surface: "var(--ds-danger-surface)" },
        success: { DEFAULT: "var(--ds-success)", surface: "var(--ds-success-surface)" },
        warning: { DEFAULT: "var(--ds-warning)", surface: "var(--ds-warning-surface)" },
      },
      fontFamily: { sans: "var(--ds-font-sans)", mono: "var(--ds-font-mono)" },
      boxShadow: { card: "var(--ds-shadow-card)", pop: "var(--ds-shadow-pop)", modal: "var(--ds-shadow-modal)" },
    },
  },
};
```

The utility names stay the same in both versions, so components do not change
if the Tailwind major changes. Prefer v4; v3 is a fallback only.
