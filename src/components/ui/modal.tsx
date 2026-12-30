'use client'

import { XIcon } from '@phosphor-icons/react'

interface ModalProps {
  title: React.ReactNode
  closeLabel: string
  onClose: () => void
  className?: string
  children: React.ReactNode
}

/** A native dialog: the browser keeps the focus inside, closes it with Escape and puts it above everything. */
export default function Modal({ title, closeLabel, onClose, className = 'max-w-sm', children }: ModalProps) {
  return (
    <dialog
      ref={dialog => { if (dialog && !dialog.open) dialog.showModal() }}
      onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      className={`m-auto w-[calc(100%-2rem)] max-h-[85dvh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] backdrop:bg-black/70 ${className}`}
    >
      <div className="p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-extrabold flex items-center gap-2 min-w-0">{title}</h2>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="p-1 rounded-full flex-shrink-0 text-[var(--text3)] hover:bg-[var(--surface2)]">
            <XIcon size={18} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
