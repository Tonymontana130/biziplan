import type { NombreCategoria } from '@/types/plan'

interface BadgeProps {
  categoria: NombreCategoria | string
  className?: string
}

const categoryStyles: Record<string, string> = {
  'Escapada/Viajes': 'bg-category-escapada text-white',
  'Comer/Beber': 'bg-category-comer text-white',
  'Deporte/Actividades': 'bg-category-deporte text-white',
  Fiesta: 'bg-category-fiesta text-white',
}

const categoryIcons: Record<string, string> = {
  'Escapada/Viajes': '🗺️',
  'Comer/Beber': '🍽️',
  'Deporte/Actividades': '⚽',
  Fiesta: '🎉',
}

export function Badge({ categoria, className = '' }: BadgeProps) {
  const style = categoryStyles[categoria] ?? 'bg-basque-stone text-white'
  const icon = categoryIcons[categoria] ?? '📌'
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${style} ${className}`}
    >
      <span>{icon}</span>
      <span>{categoria}</span>
    </span>
  )
}
