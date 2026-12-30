'use client'

import { useId, useState, useSyncExternalStore } from 'react'
import { useTranslations } from 'next-intl'
import Modal from './modal'

interface Question {
  title: string
  text?: string
  /** The name of the action, for the button */
  action: string
  danger?: boolean
  /** Asks for something to write */
  input?: { label: string; value: string; type?: 'text' | 'number'; max?: number }
}

let current: { id: number; question: Question; answer: (value: string | null) => void } | null = null
const listeners = new Set<() => void>()
const subscribe = (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify) } }
const set = (next: typeof current) => { current = next; listeners.forEach(notify => notify()) }

/** Like window.prompt, with the look of the app: what was written, or null when the person backs out. */
export function askText(question: Question): Promise<string | null> {
  current?.answer(null)
  return new Promise(resolve => set({ id: (current?.id ?? 0) + 1, question, answer: resolve }))
}

/** Like window.confirm. */
export const ask = async (question: Omit<Question, 'input'>) => (await askText(question)) !== null

export function Asker() {
  const shown = useSyncExternalStore(subscribe, () => current, () => null)
  return shown && <QuestionDialog key={shown.id} {...shown} />
}

function QuestionDialog({ question: { title, text, action, danger, input }, answer }: NonNullable<typeof current>) {
  const t = useTranslations('Common')
  const id = useId()
  const [value, setValue] = useState(input?.value ?? '')
  const finish = (result: string | null) => { set(null); answer(result) }

  return (
    <Modal title={title} closeLabel={t('close')} onClose={() => finish(null)}>
      <form onSubmit={e => { e.preventDefault(); finish(value) }}>
        {text && <p className="text-sm leading-relaxed text-[var(--text2)] break-words">{text}</p>}
        {input && (
          <div className={text && 'mt-4'}>
            <label htmlFor={id} className="label">{input.label}</label>
            <input id={id} type={input.type ?? 'text'} value={value} onChange={e => setValue(e.target.value)} autoFocus autoComplete="off"
              {...(input.type === 'number' ? { min: 0, max: input.max, required: true } : { maxLength: input.max })} className="input" />
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-2 mt-5">
          <button type="button" onClick={() => finish(null)} autoFocus={!input} className="btn btn-quiet">{t('cancel')}</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}>{action}</button>
        </div>
      </form>
    </Modal>
  )
}
