import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

interface SavedPlansContextValue {
  isSaved: (planId: number) => boolean
  toggleSave: (planId: number) => Promise<void>
  savedIds: Set<number>
}

const SavedPlansContext = createContext<SavedPlansContextValue | null>(null)

export function SavedPlansProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!user) {
      setSavedIds(new Set())
      return
    }
    supabase
      .from('saved_plans')
      .select('plan_id')
      .eq('user_id', user.id)
      .then(({ data }) => {
        setSavedIds(new Set((data ?? []).map((r: { plan_id: number }) => r.plan_id)))
      })
  }, [user])

  const isSaved = useCallback((planId: number) => savedIds.has(planId), [savedIds])

  const toggleSave = useCallback(async (planId: number) => {
    if (!user) return
    const alreadySaved = savedIds.has(planId)

    // Optimistic update
    setSavedIds(prev => {
      const next = new Set(prev)
      if (alreadySaved) next.delete(planId)
      else next.add(planId)
      return next
    })

    if (alreadySaved) {
      await supabase.from('saved_plans').delete()
        .eq('user_id', user.id)
        .eq('plan_id', planId)
    } else {
      await supabase.from('saved_plans').insert({ user_id: user.id, plan_id: planId })
    }
  }, [user, savedIds])

  return (
    <SavedPlansContext.Provider value={{ isSaved, toggleSave, savedIds }}>
      {children}
    </SavedPlansContext.Provider>
  )
}

export function useSavedPlans() {
  const ctx = useContext(SavedPlansContext)
  if (!ctx) throw new Error('useSavedPlans must be used within SavedPlansProvider')
  return ctx
}
