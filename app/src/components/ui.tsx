// Primitives — built from replica/design/components.md. Token utilities
// only (bg-surface, text-muted, border-border…), never raw hex.
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { Check, Loader2, X } from 'lucide-react'
import { cn } from '../lib/cn.ts'

// ---------- Button ----------
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
}

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'bg-surface-raised text-text border border-border hover:bg-surface',
  ghost: 'bg-transparent text-text hover:bg-surface',
  danger: 'bg-danger text-on-accent hover:opacity-90',
}

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm font-semibold',
  lg: 'h-12 px-5 text-base font-semibold',
}

export function Button({ variant = 'primary', size = 'md', loading, disabled, className, children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md transition-all duration-200 ease-app',
        'disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]',
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

// ---------- TextInput ----------
interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export function TextInput({ label, error, hint, id, className, ...rest }: TextInputProps) {
  const inputId = id ?? `input-${label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div className={className}>
      <label htmlFor={inputId} className="block text-sm font-semibold text-text">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        className={cn(
          'mt-1 block h-10 w-full rounded-md border border-border-input bg-surface-raised px-3 text-sm text-text',
          'placeholder:text-muted hover:border-text-muted focus:border-accent',
          'disabled:bg-surface disabled:text-muted',
          error && 'border-danger',
        )}
        {...rest}
      />
      {error ? (
        <p id={`${inputId}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

// ---------- Select ----------
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
}

export function Select({ label, id, children, className, ...rest }: SelectProps) {
  const selectId = id ?? `select-${label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div className={className}>
      <label htmlFor={selectId} className="block text-sm font-semibold text-text">
        {label}
      </label>
      <select
        id={selectId}
        className="mt-1 block h-10 w-full rounded-md border border-border-input bg-surface-raised px-3 text-sm text-text focus:border-accent"
        {...rest}
      >
        {children}
      </select>
    </div>
  )
}

// ---------- Toggle ----------
interface ToggleProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  hint?: string
  disabled?: boolean
  disabledReason?: string
}

export function Toggle({ label, checked, onChange, hint, disabled, disabledReason }: ToggleProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label className="text-sm font-semibold text-text">{label}</label>
        {hint && <p className="text-sm text-muted">{hint}</p>}
        {disabled && disabledReason && <p className="text-sm text-muted">{disabledReason}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-[22px] w-10 shrink-0 rounded-full transition-colors duration-200 ease-app',
          checked ? 'bg-accent' : 'bg-border-input',
          'disabled:opacity-50 disabled:pointer-events-none',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-[2px] h-[18px] w-[18px] rounded-full bg-surface-raised shadow-card transition-all duration-200 ease-app',
            checked ? 'left-[20px]' : 'left-[2px]',
          )}
        />
      </button>
    </div>
  )
}

// ---------- Slider ----------
interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  formatValue?: (v: number) => string
}

export function Slider({ label, value, min, max, step = 1, onChange, formatValue }: SliderProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="text-sm font-semibold text-text">{label}</label>
        <span className="font-mono text-xs text-muted">{formatValue ? formatValue(value) : value}</span>
      </div>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={formatValue ? formatValue(value) : String(value)}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-[var(--ds-accent)]"
      />
    </div>
  )
}

// ---------- SegmentedControl ----------
interface SegmentedControlProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

export function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <div>
      <span className="block text-sm font-semibold text-text">{label}</span>
      <div role="radiogroup" aria-label={label} className="mt-1 flex h-9 rounded-md bg-surface-sunken p-0.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={value === opt.value}
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex-1 rounded-sm px-2 text-sm transition-colors duration-200 ease-app',
              value === opt.value ? 'bg-surface-raised text-text shadow-card font-semibold' : 'text-muted hover:text-text',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------- Modal ----------
interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  wide?: boolean
}

export function Modal({ open, onClose, title, children, wide }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open ])
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className={cn(
        'rounded-lg bg-surface-raised p-0 text-text shadow-modal backdrop:bg-[var(--ds-backdrop)]',
        wide ? 'w-[640px] max-w-[calc(100vw-32px)]' : 'w-[480px] max-w-[calc(100vw-32px)]',
      )}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 id="modal-title" className="text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close dialog"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-text"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="px-4 py-4">{children}</div>
    </dialog>
  )
}

// ---------- ProgressBar ----------
interface ProgressBarProps {
  label: string
  value: number // 0–100
  state?: 'running' | 'complete' | 'failed'
}

export function ProgressBar({ label, value, state = 'running' }: ProgressBarProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-text">{label}</span>
        <span className="font-mono text-xs text-muted">{Math.round(value)}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken"
      >
        <div
          className={cn('h-full rounded-full transition-all duration-200 ease-app', state === 'complete' ? 'bg-success' : state === 'failed' ? 'bg-danger' : 'bg-accent')}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  )
}

// ---------- Tabs ----------
interface TabsProps {
  tabs: { id: string; label: string; disabled?: boolean }[]
  active: string
  onChange: (id: string) => void
  label: string
}

export function Tabs({ tabs, active, onChange, label }: TabsProps) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 border-b border-border">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          disabled={tab.disabled}
          onClick={() => onChange(tab.id)}
          className={cn(
            'h-10 px-3 text-sm transition-colors duration-200 ease-app',
            active === tab.id ? 'border-b-2 border-accent font-semibold text-accent' : 'text-muted hover:text-text',
            'disabled:opacity-50 disabled:pointer-events-none',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

// ---------- Dropzone ----------
interface DropzoneProps {
  onFile: (file: File) => void
  accept?: string
  invalidMessage?: string | null
  label?: string
}

export function Dropzone({ onFile, accept = 'video/*', invalidMessage, label = 'Drop a video here, or browse your files' }: DropzoneProps) {
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div
      role="region"
      aria-label="Video upload"
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        const file = e.dataTransfer.files?.[0]
        if (file) onFile(file)
      }}
      className={cn(
        'flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-6 text-center transition-colors duration-200 ease-app',
        dragOver ? 'border-accent bg-accent-soft' : invalidMessage ? 'border-danger' : 'border-border-input',
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        aria-label="Choose a video file"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFile(file)
          e.target.value = ''
        }}
      />
      <p className="text-base font-semibold text-text">{dragOver ? 'Drop to upload' : label}</p>
      <p className="text-sm text-muted">MP4, MOV, AVI or WebM. Files stay on your machine — nothing is uploaded to a server.</p>
      <Button variant="secondary" onClick={() => inputRef.current?.click()}>
        Browse files
      </Button>
      {invalidMessage && (
        <p role="alert" className="text-sm text-danger">
          {invalidMessage}
        </p>
      )}
    </div>
  )
}

// ---------- Skeleton ----------
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-surface-sunken', className)} />
}

// ---------- EmptyState ----------
export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <p className="text-base font-semibold text-text">{title}</p>
      <p className="max-w-md text-sm text-muted">{body}</p>
      {action}
    </div>
  )
}

// ---------- Chip ----------
export function Chip({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'success' | 'warning' | 'danger' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
        tone === 'default' && 'bg-accent-soft text-accent',
        tone === 'success' && 'bg-success-surface text-success',
        tone === 'warning' && 'bg-warning-surface text-warning',
        tone === 'danger' && 'bg-danger-surface text-danger',
      )}
    >
      {tone === 'success' && <Check className="h-3 w-3" aria-hidden="true" />}
      {children}
    </span>
  )
}
