import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { openMicrophone } from '@/components/voice-note'
import { socket } from '@/lib/socket'
import { toast } from '@/lib/toast'

/**
 * The live audio of the open room. There is one connection, with the server, which mixes nothing: it sends one
 * stream for each person, named "user-7". Only the server makes offers.
 */
export function useCall(ready: boolean, isMuted: (userId: number) => boolean) {
  const t = useTranslations('Voice')
  const [state, setState] = useState<'out' | 'joining' | 'in'>('out')
  const [micOn, setMicOn] = useState(true)
  // While there is one, the person wants to be in the call. Without a microphone they only listen
  const [session, setSession] = useState<{ mic: MediaStream | null } | null>(null)
  const [blocked, setBlocked] = useState(false) // the browser wants a tap before it plays sound
  const voices = useRef(new Map<number, HTMLAudioElement>())
  const mounted = useRef(true)
  const mic = session?.mic ?? null

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  useEffect(() => () => mic?.getTracks().forEach(track => track.stop()), [mic])

  // `ready` is false without a connection, so a call that was cut starts again by itself
  useEffect(() => {
    if (!session || !ready) return
    const { mic } = session
    const playing = voices.current
    const pc = new RTCPeerConnection()
    let added = false
    const end = (message: 'ended' | 'joinError' | 'full') => { setSession(null); setState('out'); toast.error(t(message)) }

    pc.ontrack = ({ streams: [stream] }) => {
      const id = Number(stream.id.replace('user-', ''))
      const audio = playing.get(id) ?? new Audio()
      audio.srcObject = stream
      audio.play().catch(error => { if (error.name === 'NotAllowedError') setBlocked(true) })
      playing.set(id, audio)
      stream.onremovetrack = () => { audio.srcObject = null; playing.delete(id) }
    }
    const offs = [
      socket.on('voice-offer', async ({ sdp }: { sdp: string }) => {
        try {
          await pc.setRemoteDescription({ type: 'offer', sdp })
          if (!added) mic?.getTracks().forEach(track => pc.addTrack(track, mic))
          added = true
          await pc.setLocalDescription()
          await socket.request('voice-answer', { sdp: pc.localDescription!.sdp })
          setState('in')
        } catch {
          if (pc.signalingState !== 'closed') end('joinError')
        }
      }),
      socket.on('voice-ended', () => end('ended')),
    ]
    socket.request('voice-join', { listen: !mic }).catch((error: Error) => {
      if (pc.signalingState === 'closed') return
      const full = error.message === 'The call is full'
      if (!full || !mic) return end(full ? 'full' : 'joinError')
      toast.error(t('noPlace')) // there is still room to listen
      setSession({ mic: null })
    })
    return () => {
      offs.forEach(off => off())
      pc.close()
      playing.forEach(audio => { audio.srcObject = null })
      playing.clear()
      socket.send('voice-leave')
      setBlocked(false)
      setState(current => (current === 'in' ? 'joining' : current))
    }
  }, [session, ready, t])

  useEffect(() => {
    if (state !== 'in' || !mic) return
    mic.getTracks().forEach(track => { track.enabled = micOn })
    socket.send('voice-mute', { muted: !micOn })
  }, [mic, micOn, state])

  useEffect(() => { voices.current.forEach((audio, id) => { audio.muted = isMuted(id) }) })

  /** Enters talking, or starts to talk when listening. */
  const talk = async () => {
    const before = state
    setState('joining')
    const stream = await openMicrophone(t)
    if (!mounted.current) return stream?.getTracks().forEach(track => track.stop())
    if (!stream) return setState(before) // whoever was listening goes on listening
    setMicOn(true)
    setSession({ mic: stream })
  }
  const listen = () => { setState('joining'); setSession({ mic: null }) }
  const leave = () => { setSession(null); setState('out') }
  const unblock = () => { setBlocked(false); voices.current.forEach(audio => { audio.play().catch(() => setBlocked(true)) }) }

  return { state, listening: !!session && !mic, talk, listen, leave, blocked, unblock, micOn, toggleMic: () => setMicOn(on => !on) }
}
