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
  const [mic, setMic] = useState<MediaStream | null>(null) // while there is one, the person wants to be in the call
  const voices = useRef(new Map<number, HTMLAudioElement>())
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  useEffect(() => () => mic?.getTracks().forEach(track => track.stop()), [mic])

  // `ready` is false without a connection, so a call that was cut starts again by itself
  useEffect(() => {
    if (!mic || !ready) return
    const playing = voices.current
    const pc = new RTCPeerConnection()
    let added = false
    const end = (message: 'ended' | 'joinError') => { setMic(null); setState('out'); toast.error(t(message)) }

    pc.ontrack = ({ streams: [stream] }) => {
      const id = Number(stream.id.replace('user-', ''))
      const audio = playing.get(id) ?? new Audio()
      audio.srcObject = stream
      audio.play().catch(() => { })
      playing.set(id, audio)
      stream.onremovetrack = () => { audio.srcObject = null; playing.delete(id) }
    }
    const offs = [
      socket.on('voice-offer', async ({ sdp }: { sdp: string }) => {
        try {
          await pc.setRemoteDescription({ type: 'offer', sdp })
          if (!added) mic.getTracks().forEach(track => pc.addTrack(track, mic))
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
    socket.request('voice-join').catch(() => { if (pc.signalingState !== 'closed') end('joinError') })
    return () => {
      offs.forEach(off => off())
      pc.close()
      playing.forEach(audio => { audio.srcObject = null })
      playing.clear()
      socket.send('voice-leave')
      setState(current => (current === 'in' ? 'joining' : current))
    }
  }, [mic, ready, t])

  useEffect(() => {
    if (state !== 'in') return
    mic?.getTracks().forEach(track => { track.enabled = micOn })
    socket.send('voice-mute', { muted: !micOn })
  }, [mic, micOn, state])

  useEffect(() => { voices.current.forEach((audio, id) => { audio.muted = isMuted(id) }) })

  const join = async () => {
    setState('joining')
    const stream = await openMicrophone(t)
    if (!mounted.current) return stream?.getTracks().forEach(track => track.stop())
    setMicOn(true)
    setMic(stream)
    if (!stream) setState('out')
  }
  const leave = () => { setMic(null); setState('out') }

  return { state, join, leave, micOn, toggleMic: () => setMicOn(on => !on) }
}
