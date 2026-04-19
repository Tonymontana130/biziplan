import type { Plan } from '@/types/plan'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { Chip } from '@/components/ui/Chip'
import { useAuth } from '@/contexts/AuthContext'
import { useLikes } from '@/contexts/LikesContext'
import { useSavedPlans } from '@/contexts/SavedPlansContext'

interface PlanDetailProps {
  plan: Plan | null
  onClose: () => void
}

const territorioColor: Record<string, string> = {
  Araba: 'bg-green-100 text-green-800',
  Bizkaia: 'bg-blue-100 text-blue-800',
  Gipuzkoa: 'bg-orange-100 text-orange-800',
}

export function PlanDetail({ plan, onClose }: PlanDetailProps) {
  const { user, openAuthModal } = useAuth()
  const { isLiked, toggleLike, getDisplayCount } = useLikes()
  const { isSaved, toggleSave } = useSavedPlans()

  const liked = plan ? isLiked(plan.id) : false
  const saved = plan ? isSaved(plan.id) : false
  const displayCount = plan ? getDisplayCount(plan) : 0

  return (
    <Modal isOpen={plan !== null} onClose={onClose}>
      {plan && (
        <div className="p-6 pb-safe">
          {/* Botón cerrar */}
          <div className="flex justify-end mb-2">
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors text-lg leading-none"
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge categoria={plan.categorias?.nombre ?? ''} />
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${territorioColor[plan.territorio] ?? 'bg-gray-100 text-gray-700'}`}
            >
              {plan.territorio}
            </span>
          </div>

          {/* Título */}
          <h2 className="font-display font-bold text-2xl text-gray-900 leading-tight mb-1">
            {plan.nombre}
          </h2>
          <p className="text-basque-stone mb-5">{plan.localidad}</p>

          {/* Detalles */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Personas</p>
              <p className="font-semibold text-gray-800">
                👥 {plan.personas_min}–{plan.personas_max}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Presupuesto</p>
              <p className="font-semibold text-gray-800">
                💰 {plan.presupuesto_min}–{plan.presupuesto_max}€
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Coche</p>
              <p className="font-semibold text-gray-800">
                🚗 {plan.coche}
              </p>
            </div>
            {plan.subcategorias && (
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Tipo</p>
                <p className="font-semibold text-gray-800">{plan.subcategorias.nombre}</p>
              </div>
            )}
          </div>

          {/* Descripción */}
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Descripción
            </h3>
            <p className="text-gray-700 leading-relaxed text-sm">{plan.descripcion}</p>
          </div>

          {/* Cómo llegar */}
          {plan.ubicacion_texto && (
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                📍 Cómo llegar
              </h3>
              <p className="text-gray-600 text-sm">{plan.ubicacion_texto}</p>
            </div>
          )}

          {/* Etiquetas */}
          {plan.etiquetas?.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-1.5">
              {plan.etiquetas.map((tag) => (
                <Chip key={tag} label={`#${tag}`} />
              ))}
            </div>
          )}

          {/* Me gusta + Guardar */}
          <div className="flex gap-3 mb-3">
            <button
              onClick={() => void toggleLike(plan.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border transition-colors ${
                liked
                  ? 'bg-red-50 border-red-200 text-red-600'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-red-200 hover:text-red-500'
              }`}
            >
              <span>{liked ? '❤️' : '🤍'}</span>
              <span>{liked ? 'Te gusta' : 'Me gusta'}</span>
              <span className="opacity-60 text-xs">({displayCount} esta semana)</span>
            </button>

            {user ? (
              <button
                onClick={() => void toggleSave(plan.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border transition-colors ${
                  saved
                    ? 'bg-basque-sea/10 border-basque-sea/30 text-basque-sea'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-basque-sea/30 hover:text-basque-sea'
                }`}
              >
                <span>{saved ? '🔖' : '📌'}</span>
                <span>{saved ? 'Guardado' : 'Guardar'}</span>
              </button>
            ) : (
              <button
                onClick={openAuthModal}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border border-dashed border-gray-200 text-gray-400 bg-white hover:border-basque-sea/40 hover:text-basque-sea transition-colors"
                title="Inicia sesión para guardar"
              >
                <span>📌</span>
                <span>Guardar</span>
              </button>
            )}
          </div>

          {/* Acciones */}
          <div className="flex gap-3">
            {plan.url_mapa && (
              <a
                href={plan.url_mapa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 bg-basque-sea text-white rounded-xl text-sm font-semibold text-center hover:bg-basque-teal transition-colors"
              >
                🗺️ Ver en el mapa
              </a>
            )}
            {plan.url_fotos && (
              <a
                href={plan.url_fotos}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-semibold text-center hover:bg-gray-50 transition-colors"
              >
                📷 Ver fotos
              </a>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}
