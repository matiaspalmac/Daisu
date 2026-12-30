import { useEffect, useRef, useState } from 'react'
import { MicrophoneIcon, PaperPlaneTiltIcon, PauseIcon, PlayIcon, TrashIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import { apiFetch } from '@/lib/api/client'
import { toast } from '@/lib/toast'

const MAX_SECONDS = 120 // the API has the same limit
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** Asks for the microphone and explains why when it cannot be used. */
export async function openMicrophone(t: ReturnType<typeof useTranslations<'Voice'>>): Promise<MediaStream | null> {
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  } catch (error) {
    const name = error instanceof DOMException ? error.name : ''
    toast.error(t(name === 'NotAllowedError' ? 'micDenied' : name === 'NotFoundError' ? 'micMissing' : 'micError'))
    return null
  }
}

export function VoiceNote({ src, seconds }: { src: string; seconds: number }) {
  const t = useTranslations('Voice')
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)

  return (
    <span className="flex items-center gap-2.5 min-w-40">
      <audio ref={audio} src={src} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onEnded={() => setTime(0)} />
      <button type="button" aria-label={t(playing ? 'pause' : 'play', { seconds })}
        onClick={() => (playing ? audio.current!.pause() : audio.current!.play().catch(e => { if (e.name !== 'AbortError') toast.error(t('playError')) }))}
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-black/15">
        {playing ? <PauseIcon size={15} weight="fill" /> : <PlayIcon size={15} weight="fill" />}
      </button>
      <span aria-hidden="true" className="flex-1 h-1 rounded-full overflow-hidden bg-black/20">
        <span className="block h-full bg-current" style={{ width: `${Math.min(100, (time / seconds) * 100)}%` }} />
      </span>
      <span className="text-xs tabular-nums">{clock(time || seconds)}</span>
    </span>
  )
}

/** The microphone button. `path` is where the files of the conversation go. While it records it covers the whole form, which must be `relative`. */
export function VoiceRecorder({ path, disabled, onSent }: { path: string; disabled?: boolean; onSent?: (saved: unknown) => void }) {
  const t = useTranslations('Voice')
  const recorder = useRef<MediaRecorder>(null)
  const [state, setState] = useState<'idle' | 'starting' | 'recording' | 'sending'>('idle')
  const [seconds, setSeconds] = useState(0)

  const discard = () => {
    recorder.current?.stream.getTracks().forEach(track => track.stop())
    recorder.current = null
    setState('idle')
    setSeconds(0)
  }
  const gone = useRef(false)
  useEffect(() => {
    gone.current = false
    return () => { gone.current = true; recorder.current?.stream.getTracks().forEach(track => track.stop()) }
  }, [])

  useEffect(() => {
    if (state !== 'recording') return
    if (seconds >= MAX_SECONDS) return recorder.current?.pause()
    const timer = setTimeout(() => setSeconds(s => s + 1), 1000)
    return () => clearTimeout(timer)
  }, [state, seconds])

  const start = async () => {
    setState('starting')
    const stream = await openMicrophone(t)
    if (!stream || gone.current) { stream?.getTracks().forEach(track => track.stop()); return setState('idle') }
    recorder.current = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 })
    recorder.current.start()
    setState('recording')
  }

  const send = async () => {
    const current = recorder.current!
    setState('sending')
    try {
      const audio = await new Promise<Blob>(resolve => {
        current.ondataavailable = e => resolve(e.data)
        current.stop()
      })
      const res = await apiFetch(`${path}?seconds=${Math.max(1, seconds)}`, { method: 'POST', body: audio })
      if (!res.ok) throw new Error()
      onSent?.(await res.json())
    } catch {
      toast.error(t('sendError'))
    }
    discard()
  }

  const round = 'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 disabled:opacity-40'
  return (
    <>
      <button type="button" onClick={start} disabled={disabled || state !== 'idle'} title={t('record')} aria-label={t('record')}
        className={`${round} text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)]`}><MicrophoneIcon size={17} /></button>
      {(state === 'recording' || state === 'sending') && (
        <span className="absolute inset-0 z-10 flex items-center gap-3 px-4 bg-[var(--surface)]">
          <button type="button" onClick={discard} disabled={state === 'sending'} aria-label={t('discard')} title={t('discard')} className={`${round} bg-[var(--surface2)] text-[var(--danger)]`}><TrashIcon size={16} /></button>
          <span role="status" className="flex-1 flex items-center gap-2 text-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--danger-fill)] animate-pulse" aria-hidden="true" />
            <span>{t('recording')}</span>
          </span>
          <span className="text-sm tabular-nums">{clock(seconds)} / {clock(MAX_SECONDS)}</span>
          <button type="button" autoFocus onClick={send} disabled={state === 'sending'} aria-label={t('send')} title={t('send')} className={`${round} text-white bg-[var(--primary)]`}><PaperPlaneTiltIcon size={16} /></button>
        </span>
      )}
    </>
  )
}
