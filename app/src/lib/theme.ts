// Theme preference only — never project data. Per tailwind-mapping.md.
export type Theme = 'light' | 'dark'

export function setTheme(t: Theme): void {
  document.documentElement.dataset.theme = t
  try {
    localStorage.setItem('acs-theme', t)
  } catch {
    // Private mode: theme still applies for the session.
  }
}

export function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem('acs-theme') as Theme | null
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}
