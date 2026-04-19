import type { Plan } from '@/types/plan'
import { Badge } from '@/components/ui/Badge'
import { Chip } from '@/components/ui/Chip'
import { useLikes } from '@/contexts/LikesContext'

interface PlanCardProps {
  plan: Plan
  onClick: (plan: Plan) => void
}

const territorioColor: Record<string, string> = {
  Araba: 'bg-green-100 text-green-800',
  Bizkaia: 'bg-blue-100 text-blue-800',
  Gipuzkoa: 'bg-orange-100 text-orange-800',
}

export function PlanCard({ plan, onClick }: PlanCardProps) {
  const tags = plan.etiquetas ?? []
  const visibleTags = tags.slice(0, 3)
  const extraTags = tags.length - visibleTags.length
  const { isLiked, toggleLike, getDisplayCount } = useLikes()
  const liked = isLiked(plan.id)
  const displayCount = getDisplayCount(plan)

  return (
    <article
      onClick={() => onClick(plan)}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 cursor-pointer transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] hover:shadow-md flex flex-col gap-3"
    >
      {/* Header: badge + territorio */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <Badge categoria={plan.categorias?.nombre ?? ''} />
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${territorioColor[plan.territorio] ?? 'bg-gray-100 text-gray-700'}`}
        >
          {plan.territorio}
        </span>
      </div>

      {/* Nombre y localidad */}
      <div>
        <h3 className="font-display font-bold text-gray-900 leading-tight text-base line-clamp-2">
          {plan.nombre}
        </h3>
        <p className="text-sm text-basque-stone mt-0.5">{plan.localidad}</p>
      </div>

      {/* Detalles */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
        <span>
          👥 {plan.personas_min}–{plan.personas_max}
        </span>
        <span>
          💰 {plan.presupuesto_min}–{plan.presupuesto_max}€
        </span>
        <span>
          {plan.coche === 'Sí' ? '🚗 Necesario' : plan.coche === 'No' ? '🚶 Sin coche' : '🚗 Recomendable'}
        </span>
      </div>

      {/* Etiquetas */}
      {visibleTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {visibleTags.map((tag) => (
            <Chip key={tag} label={`#${tag}`} />
          ))}
          {extraTags > 0 && (
            <Chip label={`+${extraTags}`} />
          )}
        </div>
      )}

      {/* Like */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-50 mt-auto">
        <span className="text-[11px] text-gray-400">❤️ {displayCount} esta semana</span>
        <button
          onClick={(e) => { e.stopPropagation(); void toggleLike(plan.id) }}
          className={`flex items-center gap-1 text-sm transition-colors ${
            liked ? 'text-red-500' : 'text-gray-300 hover:text-red-400'
          }`}
          aria-label={liked ? 'Quitar me gusta' : 'Me gusta'}
        >
          <span className="text-base">{liked ? '❤️' : '🤍'}</span>
        </button>
      </div>
    </article>
  )
}
