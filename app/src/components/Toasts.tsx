// Toasts — transient status messages (components.md: Toast / inline notice).
import { X } from 'lucide-react'
import { useStudio } from '../lib/store.ts'
import { cn } from '../lib/cn.ts'

export function Toasts() {
  const { toasts, dismissToast } = useStudio()
  if (toasts.length === 0) return null
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[360px] max-w-[calc(100vw-32px)] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.kind === 'error' || t.kind === 'warning' ? 'alert' : 'status'}
          className={cn(
            'pointer-events-auto flex items-start gap-2 rounded-md px-3 py-2 text-sm shadow-pop',
            t.kind === 'success' && 'bg-success-surface text-success',
            t.kind === 'warning' && 'bg-warning-surface text-warning',
            t.kind === 'error' && 'bg-danger-surface text-danger',
            t.kind === 'info' && 'bg-accent-soft text-accent',
          )}
        >
          <p className="flex-1">{t.message}</p>
          {t.actionLabel && t.onAction && (
            <button type="button" onClick={() => { t.onAction?.(); dismissToast(t.id) }} className="font-semibold underline">
              {t.actionLabel}
            </button>
          )}
          <button type="button" aria-label="Dismiss" onClick={() => dismissToast(t.id)} className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm hover:opacity-70">
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  )
}
