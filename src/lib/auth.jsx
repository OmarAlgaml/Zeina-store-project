import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    let live = true
    supabase.auth.getSession().then(({ data }) => {
      if (!live) return
      setSession(data.session)
      setReady(true)
    }).catch(() => live && setReady(true))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => { live = false; sub.subscription.unsubscribe() }
  }, [])

  const uid = session?.user?.id
  useEffect(() => {
    let live = true
    if (!uid) { setIsAdmin(false); return undefined }
    supabase.from('admins').select('user_id').eq('user_id', uid).maybeSingle()
      .then(({ data }) => { if (live) setIsAdmin(!!data) })
      .catch(() => { if (live) setIsAdmin(false) })
    return () => { live = false }
  }, [uid])

  const value = useMemo(() => ({ session, user: session?.user ?? null, ready, isAdmin }), [session, ready, isAdmin])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(Ctx)
}
