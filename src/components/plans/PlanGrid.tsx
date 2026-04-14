import type { Plan } from '@/types/plan'
import { PlanCard } from './PlanCard'

interface PlanGridProps {
  planes: Plan[]
  loading: boolean
  error: string | null
  onCardClick: (plan: Plan) => void
  onReset: () => void
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse flex flex-col gap-3">
      <div className="flex justify-between">
        <div className="h-5 w-32 bg-gray-200 rounded-full" />
        <div className="h-5 w-16 bg-gray-100 rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-3/4 bg-gray-200 rounded" />
        <div className="h-3 w-1/2 bg-gray-100 rounded" />
      </div>
      <div className="flex gap-3">
        <div className="h-3 w-12 bg-gray-100 rounded" />
        <div className="h-3 w-16 bg-gray-100 rounded" />
        <div className="h-3 w-20 bg-gray-100 rounded" />
      </div>
      <div className="flex gap-1.5">
        <div className="h-5 w-14 bg-gray-100 rounded-full" />
        <div className="h-5 w-12 bg-gray-100 rounded-full" />
        <div className="h-5 w-16 bg-gray-100 rounded-full" />
      </div>
    </div>
  )
}

export function PlanGrid({ planes, loading, error, onCardClick, onReset }: PlanGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-lg mb-3">No pudimos cargar los planes 😕</p>
        <p className="text-sm text-gray-400">{error}</p>
      </div>
    )
  }

  if (planes.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-2xl mb-2">🔍</p>
        <p className="text-lg font-medium text-gray-700 mb-1">
          No encontramos planes con estos filtros
        </p>
        <p className="text-sm text-gray-400 mb-5">
          Prueba a ajustar o quitar algún filtro
        </p>
        <button
          onClick={onReset}
          className="px-4 py-2 bg-basque-sea text-white rounded-xl text-sm font-medium hover:bg-basque-teal transition-colors"
        >
          Ver todos los planes
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {planes.map((plan) => (
        <PlanCard key={plan.id} plan={plan} onClick={onCardClick} />
      ))}
    </div>
  )
}
