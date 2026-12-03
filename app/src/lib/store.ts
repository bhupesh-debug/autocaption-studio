// Editor + app state (Zustand). Screens never call the data layer
// directly — they use this store, so swapping the fake layer for the real
// sidecar (backend step) changes no screen code.
import { create } from 'zustand'
import type { CaptionStyle, Job, Project } from './types.ts'
import { db } from './data.ts'
import { STYLE_PRESETS } from './seed.ts'

export type PanelTab = 'subtitles' | 'styles' | 'media' | 'text' | 'prompt' | 'audio' | 'filters' | 'transitions' | 'elements'

export interface Toast {
  id: string
  kind: 'success' | 'warning' | 'error' | 'info'
  message: string
  actionLabel?: string
  onAction?: () => void
}

interface StudioState {
  projects: Project[]
  currentProjectId: string | null
  currentTimeMs: number
  playing: boolean
  selectedLineId: string | null
  activeStyleId: string
  /** Runtime edits to a preset, keyed by style id. The backend persists
   *  these as caption_styles rows; here they live in memory. */
  styleOverrides: Record<string, CaptionStyle>
  panel: PanelTab
  job: Job | null
  toasts: Toast[]
  loading: boolean

  refresh: () => void
  openProject: (id: string) => void
  createProject: (title: string) => Project
  renameProject: (id: string, title: string) => void
  deleteProject: (id: string) => void
  setAspectRatio: (id: string, ratio: Project['aspect_ratio']) => void
  uploadFile: (projectId: string, file: File) => void
  setAssetDuration: (projectId: string, ms: number) => void
  startTranscription: (projectId: string, language: string) => void
  setCurrentTime: (ms: number) => void
  setPlaying: (playing: boolean) => void
  selectLine: (id: string | null) => void
  setPanel: (tab: PanelTab) => void
  applyStyle: (styleId: string) => void
  updateStyle: (patch: Partial<CaptionStyle>) => void
  pushToast: (toast: Omit<Toast, 'id'>) => void
  dismissToast: (id: string) => void
  setLoading: (loading: boolean) => void
}

let toastSeq = 0

export const useStudio = create<StudioState>()((set, get) => ({
  projects: db.listProjects(),
  currentProjectId: null,
  currentTimeMs: 0,
  playing: false,
  selectedLineId: null,
  activeStyleId: 'preset-clean',
  styleOverrides: {},
  panel: 'subtitles',
  job: null,
  toasts: [],
  loading: false,

  refresh: () => set({ projects: db.listProjects() }),

  openProject: (id) => {
    const p = db.getProject(id)
    set({
      currentProjectId: id,
      currentTimeMs: 0,
      playing: false,
      selectedLineId: null,
      activeStyleId: p?.track?.style_id ?? 'preset-clean',
      panel: 'subtitles',
    })
  },

  createProject: (title) => {
    const p = db.createProject(title)
    set({ projects: db.listProjects(), currentProjectId: p.id, currentTimeMs: 0, selectedLineId: null, panel: 'subtitles' })
    return p
  },

  renameProject: (id, title) => {
    db.renameProject(id, title)
    set({ projects: db.listProjects() })
  },

  deleteProject: (id) => {
    db.deleteProject(id)
    set((s) => ({
      projects: db.listProjects(),
      currentProjectId: s.currentProjectId === id ? null : s.currentProjectId,
    }))
  },

  setAspectRatio: (id, ratio) => {
    db.setAspectRatio(id, ratio)
    set({ projects: db.listProjects() })
  },

  uploadFile: (projectId, file) => {
    db.uploadAsset(projectId, file)
    set({ projects: db.listProjects(), currentTimeMs: 0, selectedLineId: null })
  },

  setAssetDuration: (projectId, ms) => {
    db.setAssetDuration(projectId, ms)
    set({ projects: db.listProjects() })
  },

  startTranscription: (projectId, language) => {
    const job = db.startTranscription(projectId, { language }, (j) => {
      set({ job: { ...j }, projects: db.listProjects() })
      if (j.status === 'done') {
        get().pushToast({
          kind: 'info',
          message: 'Demo transcript attached. Connect the local engine for real transcription.',
        })
      }
    })
    set({ job })
  },

  setCurrentTime: (ms) => set({ currentTimeMs: Math.max(0, ms) }),
  setPlaying: (playing) => set({ playing }),
  selectLine: (id) => set({ selectedLineId: id }),
  setPanel: (panel) => set({ panel }),

  applyStyle: (styleId) => {
    const { currentProjectId, projects } = get()
    const p = projects.find((x) => x.id === currentProjectId)
    if (p?.track) db.attachStyle(p.track.id, styleId)
    set({ activeStyleId: styleId, projects: db.listProjects() })
  },

  updateStyle: (patch) => {
    // Custom styles are per-project overrides of the active preset.
    // They apply to the live preview immediately and are reflected in
    // exports; the backend persists them as caption_styles rows.
    set((s) => {
      const current = s.styleOverrides[s.activeStyleId] ?? STYLE_PRESETS.find((x) => x.id === s.activeStyleId) ?? STYLE_PRESETS[0]
      const next: CaptionStyle = { ...current, ...patch }
      return { styleOverrides: { ...s.styleOverrides, [s.activeStyleId]: next } }
    })
  },

  pushToast: (toast) => {
    const id = `toast-${++toastSeq}`
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }))
    window.setTimeout(() => get().dismissToast(id), toast.kind === 'error' ? 9000 : 5000)
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  setLoading: (loading) => set({ loading }),
}))

/** The effective style for a style id, including live edits. */
export function getActiveStyle(styleId: string, overrides: Record<string, CaptionStyle> = {}): CaptionStyle {
  return overrides[styleId] ?? STYLE_PRESETS.find((s) => s.id === styleId) ?? STYLE_PRESETS[0]
}

/** The project currently open in the editor (or undefined). */
export function useCurrentProject(): Project | undefined {
  const { projects, currentProjectId } = useStudio()
  return projects.find((p) => p.id === currentProjectId)
}
