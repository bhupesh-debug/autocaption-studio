// Left tool toolbar (icon rail) — S09. Only Subtitles and Styles are built
// in this run; the rest open a panel that says so honestly.
import { AudioLines, Captions, Clapperboard, Image, Layers, Sparkles, Type, Wand2 } from 'lucide-react'
import type { PanelTab } from '../lib/store.ts'
import { useStudio } from '../lib/store.ts'
import { cn } from '../lib/cn.ts'

const TABS: { id: PanelTab; label: string; icon: typeof Captions; badge?: boolean }[] = [
  { id: 'media', label: 'Media', icon: Image },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'subtitles', label: 'Subtitles', icon: Captions, badge: true },
  { id: 'styles', label: 'Styles', icon: Wand2 },
  { id: 'elements', label: 'Elements', icon: Layers },
  { id: 'audio', label: 'Audio', icon: AudioLines },
  { id: 'filters', label: 'Filters', icon: Clapperboard },
  { id: 'transitions', label: 'Transitions', icon: Sparkles },
  { id: 'prompt', label: 'Prompt', icon: Wand2 },
]

export function ToolRail() {
  const { panel, setPanel } = useStudio()
  return (
    <nav aria-label="Editor tools" className="flex w-16 shrink-0 flex-col items-center gap-1 overflow-y-auto border-r border-border bg-surface py-2">
      <div role="tablist" aria-label="Editor panels" aria-orientation="vertical" className="flex flex-col items-center gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const active = panel === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={tab.label}
              onClick={() => setPanel(tab.id)}
              className={cn(
                'relative flex h-14 w-14 flex-col items-center justify-center gap-0.5 rounded-md text-xs transition-colors duration-200 ease-app',
                active ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-surface-raised hover:text-text',
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {tab.label}
              {tab.badge && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-success" aria-label="Subtitles ready" />}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
