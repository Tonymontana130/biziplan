import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Filters } from '@/types/filters'
import { DEFAULT_FILTERS } from '@/types/filters'

export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters: Filters = {
    personas: searchParams.get('personas') ? Number(searchParams.get('personas')) : null,
    territorio: searchParams.get('territorio') ?? DEFAULT_FILTERS.territorio,
    presupuesto_max: searchParams.get('presupuesto_max')
      ? Number(searchParams.get('presupuesto_max'))
      : null,
    coche: searchParams.get('coche') ?? DEFAULT_FILTERS.coche,
    categoria_id: searchParams.get('categoria_id')
      ? Number(searchParams.get('categoria_id'))
      : null,
    subcategoria_id: searchParams.get('subcategoria_id')
      ? Number(searchParams.get('subcategoria_id'))
      : null,
  }

  const setFilter = useCallback(
    (key: keyof Filters, value: string | number | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          const defaultVal = DEFAULT_FILTERS[key]
          if (value === null || value === '' || value === defaultVal) {
            next.delete(key)
          } else {
            next.set(key, String(value))
          }
          // Al cambiar categoría, resetear subcategoría
          if (key === 'categoria_id') {
            next.delete('subcategoria_id')
          }
          // Limpiar param de plan al filtrar
          next.delete('plan')
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const resetFilters = useCallback(
    () => setSearchParams({}, { replace: true }),
    [setSearchParams],
  )

  const activeCount = (
    Object.keys(filters) as (keyof Filters)[]
  ).filter((key) => {
    const val = filters[key]
    const def = DEFAULT_FILTERS[key]
    return val !== null && val !== '' && val !== def
  }).length

  return { filters, setFilter, resetFilters, activeCount }
}
