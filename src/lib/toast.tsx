'use client'

import { useSyncExternalStore } from 'react'
import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react'

interface Toast { id: number; kind: 'success' | 'error'; text: string }

let toasts: Toast[] = []
let lastId = 0
const listeners = new Set<() => void>()
const NONE: Toast[] = []

function set(next: Toast[]) {
  toasts = next
  listeners.forEach(notify => notify())
}

const show = (kind: Toast['kind']) => (text: string, milliseconds = kind === 'error' ? 6000 : 3500) => {
  const id = ++lastId
  set([...toasts.slice(-3), { id, kind, text }])
  setTimeout(() => set(toasts.filter(t => t.id !== id)), milliseconds)
}

export const toast = { success: show('success'), error: show('error') }

const subscribe = (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify) } }

export function Toaster() {
  const current = useSyncExternalStore(subscribe, () => toasts, () => NONE)
  return (
    <div role="status" className="fixed z-[9999] top-[calc(var(--nav-h)+12px)] inset-x-4 sm:left-auto sm:right-4 sm:w-80 space-y-2 pointer-events-none">
      {current.map(({ id, kind, text }) => (
        <p key={id} className="rise flex items-start gap-2.5 p-3.5 rounded-2xl text-sm font-medium bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] shadow-lg break-words">
          {kind === 'error'
            ? <WarningCircleIcon size={20} weight="fill" className="flex-shrink-0 text-[var(--danger)]" />
            : <CheckCircleIcon size={20} weight="fill" className="flex-shrink-0 text-[var(--success)]" />}
          <span className="min-w-0">{text}</span>
        </p>
      ))}
    </div>
  )
}
