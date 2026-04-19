import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { PlanCard } from '@/components/plans/PlanCard'
import { PlanDetail } from '@/components/plans/PlanDetail'
import type { Plan } from '@/types/plan'

export function ProfilePage() {
  const { user, signOut, loading } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [planes, setPlanes] = useState<Plan[]>([])
  const [loadingPlanes, setLoadingPlanes] = useState(true)

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && !user) navigate('/', { replace: true })
  }, [user, loading, navigate])

  // Load saved plans
  useEffect(() => {
    if (!user) return
    setLoadingPlanes(true)
    supabase
      .from('saved_plans')
      .select('planes(*, categorias(id, nombre), subcategorias(id, nombre, categoria_id))')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const list = (data ?? []).map((r: any) => r.planes).filter(Boolean) as Plan[]
        setPlanes(list)
        setLoadingPlanes(false)
      })
  }, [user])

  const selectedPlanId = searchParams.get('plan')
  const selectedPlan: Plan | null = selectedPlanId
    ? (planes.find((p) => String(p.id) === selectedPlanId) ?? null)
    : null

  const handleCardClick = (plan: Plan) => {
    setSearchParams(
      (prev) => { const next = new URLSearchParams(prev); next.set('plan', String(plan.id)); return next },
      { replace: false },
    )
  }

  const handleModalClose = () => {
    setSearchParams(
      (prev) => { const next = new URLSearchParams(prev); next.delete('plan'); return next },
      { replace: true },
    )
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  if (loading) return null

  return (
    <div className="min-h-screen bg-basque-cream pb-20 md:pb-0">
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">Mi perfil</h1>
            <p className="text-basque-stone text-sm mt-0.5 truncate max-w-[220px]">
              {user?.email}
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex-shrink-0 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            Cerrar sesión
          </button>
        </div>

        {/* Saved plans section */}
        <div className="flex items-center gap-2 mb-4">
          <h2 className="font-display font-bold text-lg text-gray-800">
            Planes guardados
          </h2>
          {planes.length > 0 && (
            <span className="text-sm font-normal text-basque-stone">
              ({planes.length})
            </span>
          )}
        </div>

        {loadingPlanes ? (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-52 rounded-2xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : planes.length === 0 ? (
          <div className="text-center py-16 text-basque-stone">
            <div className="text-5xl mb-3">📌</div>
            <p className="font-semibold text-gray-700">No tienes planes guardados</p>
            <p className="text-sm mt-1">Explora y guarda los que más te gusten</p>
            <button
              onClick={() => navigate('/explorar')}
              className="mt-5 px-6 py-2.5 bg-basque-sea text-white rounded-xl text-sm font-semibold hover:bg-basque-teal transition-colors"
            >
              Explorar planes
            </button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {planes.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onClick={handleCardClick} />
            ))}
          </div>
        )}
      </main>

      <PlanDetail plan={selectedPlan} onClose={handleModalClose} />
    </div>
  )
}
