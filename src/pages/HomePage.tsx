import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePlanes } from '@/hooks/usePlanes'
import { useFilters } from '@/hooks/useFilters'
import { FilterBar } from '@/components/layout/FilterBar'
import { PlanGrid } from '@/components/plans/PlanGrid'
import { PlanDetail } from '@/components/plans/PlanDetail'
import type { Categoria, Plan, Subcategoria } from '@/types/plan'

export function HomePage() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([])
  const [searchParams, setSearchParams] = useSearchParams()

  const { planes, loading, error } = usePlanes()
  const { resetFilters } = useFilters()

  useEffect(() => {
    Promise.all([
      supabase.from('categorias').select('*').order('id'),
      supabase.from('subcategorias').select('*').order('nombre'),
    ]).then(([catRes, subRes]) => {
      setCategorias((catRes.data as Categoria[]) ?? [])
      setSubcategorias((subRes.data as Subcategoria[]) ?? [])
    })
  }, [])

  const selectedPlanId = searchParams.get('plan')
  const selectedPlan: Plan | null =
    selectedPlanId
      ? (planes.find((p) => String(p.id) === selectedPlanId) ?? null)
      : null

  const handleCardClick = (plan: Plan) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('plan', String(plan.id))
        return next
      },
      { replace: false },
    )
  }

  const handleModalClose = () => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('plan')
        return next
      },
      { replace: true },
    )
  }

  return (
    <div className="min-h-screen bg-basque-cream pb-20 md:pb-0">
      <header className="md:hidden bg-white border-b border-gray-100 px-4 py-3">
        <h1 className="font-display text-2xl font-bold leading-none">
          <span className="text-basque-green">Bizi</span>
          <span className="text-basque-sea">Plan</span>
        </h1>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-5">
        <FilterBar
          categorias={categorias}
          subcategorias={subcategorias}
          totalPlanes={planes.length}
        />
        {!loading && (
          <p className="text-sm text-basque-stone mb-4">
            {planes.length === 0
              ? ''
              : `${planes.length} plan${planes.length !== 1 ? 'es' : ''} encontrado${planes.length !== 1 ? 's' : ''}`}
          </p>
        )}
        <PlanGrid
          planes={planes}
          loading={loading}
          error={error}
          onCardClick={handleCardClick}
          onReset={resetFilters}
        />
      </main>
      <PlanDetail plan={selectedPlan} onClose={handleModalClose} />
    </div>
  )
}
