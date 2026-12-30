'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { apiFetch, SIGNED_OUT } from '@/lib/api/client'
import { socket } from '@/lib/socket'
import type { SessionUser } from '@/lib/types/user'

interface Session {
  data: { user: SessionUser } | null
  status: 'loading' | 'authenticated' | 'unauthenticated'
  /** Reads the profile again, for example after editing it. */
  update: () => Promise<void>
}

const SessionContext = createContext<Session>({ data: null, status: 'loading', update: async () => { } })

export const useSession = () => useContext(SessionContext)

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>()

  const update = async () => {
    try {
      const res = await fetch('/api/session')
      if (res.ok) setUser(await res.json())
      else if (res.status < 500) setUser(null)
      else setUser(current => current ?? null)
    } catch {
      setUser(current => current ?? null) // no network: keep what we know
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the answer arrives later
    update()
    const signedOut = () => setUser(null)
    const off = socket.on('refused', update)
    window.addEventListener(SIGNED_OUT, signedOut)
    return () => { off(); window.removeEventListener(SIGNED_OUT, signedOut) }
  }, [])

  const id = user?.age === 'ok' ? user.id : undefined // without a valid age the API refuses the connection
  useEffect(() => {
    if (!id) return
    socket.start()
    return () => socket.stop()
  }, [id])

  return (
    <SessionContext value={{
      data: user ? { user } : null,
      status: user === undefined ? 'loading' : user ? 'authenticated' : 'unauthenticated',
      update,
    }}>
      {children}
    </SessionContext>
  )
}

/** Ends the session and loads the home page from scratch, so nothing of the account stays in memory. */
export async function signOut() {
  await apiFetch('/api/logout', { method: 'POST' })
  window.location.assign('/')
}

/** Shows its content only to signed-in people. */
export function SignedIn({ children }: { children: React.ReactNode }) {
  return useSession().data ? children : null
}
