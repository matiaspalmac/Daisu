/** Tabs that the arrow keys move through, as WAI-ARIA asks. `name` ties each one to its panel. */
export function Tabs({ label, className = '', children }: { label: string; className?: string; children: React.ReactNode }) {
  const move = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    const tabs = [...e.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')]
    const next = tabs.at((tabs.indexOf(e.target as HTMLElement) + step) % tabs.length)
    next?.focus()
    next?.click()
  }
  return <div role="tablist" aria-label={label} onKeyDown={move} className={`flex overflow-x-auto overflow-y-hidden pt-1 px-1 border-b border-[var(--border)] ${className}`}>{children}</div>
}

export function Tab({ name, selected, onSelect, children }: { name: string; selected: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="tab" id={`tab-${name}`} aria-selected={selected} aria-controls={selected ? `panel-${name}` : undefined} tabIndex={selected ? 0 : -1} onClick={onSelect} className="tab !outline-offset-[-3px]">
      {children}
    </button>
  )
}

export function TabPanel({ name, className, children }: { name: string; className?: string; children: React.ReactNode }) {
  return <div role="tabpanel" id={`panel-${name}`} aria-labelledby={`tab-${name}`} className={className}>{children}</div>
}
