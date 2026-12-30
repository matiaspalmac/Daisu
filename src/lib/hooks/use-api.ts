import { useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api/client'

/** Reads something from the API; null reads nothing. While `data` and `error` are empty, it is loading. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: boolean }>({ path: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!path) return
    let current = true
    apiFetch(path).then(res => (res.ok ? res.json() : Promise.reject(res.status))).then(
      data => { if (current) setState({ path, data }) },
      () => { if (current) setState(prev => ({ path, data: prev.path === path ? prev.data : undefined, error: true })) },
    )
    return () => { current = false }
  }, [path, version])

  const known = state.path === path
  return { data: known ? state.data : undefined, error: known && !!state.error, reload: () => setVersion(v => v + 1) }
}
