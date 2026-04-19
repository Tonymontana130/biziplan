import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Plan } from '@/types/plan'

const ANON_ID_KEY = 'biziplan_anon_id'
const LIKED_KEY = 'biziplan_liked_plans'

function getOrCreateAnonId(): string {
  let id = localStorage.getItem(ANON_ID_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(ANON_ID_KEY, id)
  }
  return id
}

function loadLikedFromStorage(): Set<number> {
  try {
    const raw = localStorage.getItem(LIKED_KEY)
    if (raw) return new Set(JSON.parse(raw) as number[])
  } catch {
    // ignore parse errors
  }
  return new Set()
}

function saveLikedToStorage(ids: Set<number>) {
  localStorage.setItem(LIKED_KEY, JSON.stringify([...ids]))
}

interface LikesContextValue {
  isLiked: (planId: number) => boolean
  toggleLike: (planId: number) => Promise<void>
  getDisplayCount: (plan: Plan) => number
}

const LikesContext = createContext<LikesContextValue | null>(null)

export function LikesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [likedIds, setLikedIds] = useState<Set<number>>(loadLikedFromStorage)
  const [deltas, setDeltas] = useState<Map<number, number>>(new Map())
  const [weeklyLikes, setWeeklyLikes] = useState<Map<number, number>>(new Map())
  const fingerprintRef = useRef<string>('')

  useEffect(() => {
    fingerprintRef.current = user
      ? `user:${user.id}`
      : `anon:${getOrCreateAnonId()}`
  }, [user])

  useEffect(() => {
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    supabase
      .from('likes')
      .select('plan_id')
      .gte('created_at', sevenDaysAgo.toISOString())
      .then(({ data }) => {
        if (!data) return
        const map = new Map<number, number>()
        for (const { plan_id } of data) {
          map.set(plan_id, (map.get(plan_id) ?? 0) + 1)
        }
        setWeeklyLikes(map)
      })
  }, [])

  const isLiked = useCallback((planId: number) => likedIds.has(planId), [likedIds])

  const toggleLike = useCallback(async (planId: number) => {
    const fingerprint = fingerprintRef.current
    const alreadyLiked = likedIds.has(planId)

    // Optimistic UI update
    setLikedIds(prev => {
      const next = new Set(prev)
      if (alreadyLiked) next.delete(planId)
      else next.add(planId)
      saveLikedToStorage(next)
      return next
    })
    setDeltas(prev => {
      const next = new Map(prev)
      next.set(planId, (next.get(planId) ?? 0) + (alreadyLiked ? -1 : 1))
      return next
    })

    // DB sync
    if (alreadyLiked) {
      await supabase.from('likes').delete()
        .eq('plan_id', planId)
        .eq('fingerprint', fingerprint)
    } else {
      await supabase.from('likes').insert({ plan_id: planId, fingerprint })
    }
  }, [likedIds])

  const getDisplayCount = useCallback((plan: Plan) => {
    const weekly = weeklyLikes.get(plan.id) ?? 0
    const delta = deltas.get(plan.id) ?? 0
    return Math.max(0, weekly + delta)
  }, [weeklyLikes, deltas])

  return (
    <LikesContext.Provider value={{ isLiked, toggleLike, getDisplayCount }}>
      {children}
    </LikesContext.Provider>
  )
}

export function useLikes() {
  const ctx = useContext(LikesContext)
  if (!ctx) throw new Error('useLikes must be used within LikesProvider')
  return ctx
}
