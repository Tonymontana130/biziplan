import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Categoria, Subcategoria } from '@/types/plan'
import { useFilters } from '@/hooks/useFilters'
import { Select } from '@/components/ui/Select'
import { RangeSlider } from '@/components/ui/RangeSlider'

interface FilterBarProps {
  categorias: Categoria[]
  subcategorias: Subcategoria[]
  totalPlanes: number
}

export function FilterBar({ categorias, subcategorias, totalPlanes }: FilterBarProps) {
  const { filters, setFilter, resetFilters, activeCount } = useFilters()
  const [searchParams, setSearchParams] = useSearchParams()
  const [sheetOpen, setSheetOpen] = useState(false)

  const isTrending = searchParams.get('sort') === 'trending'

  const toggleTrending = () => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      if (isTrending) next.delete('sort')
      else { next.set('sort', 'trending'); next.delete('plan') }
      return next
    }, { replace: true })
  }
  const [personasInput, setPersonasInput] = useState(
    filters.personas !== null ? String(filters.personas) : '',
  )
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sync input when filter resets externally
  useEffect(() => {
    setPersonasInput(filters.personas !== null ? String(filters.personas) : '')
  }, [filters.personas])

  const handlePersonasChange = (val: string) => {
    setPersonasInput(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const num = val === '' ? null : Number(val)
      setFilter('personas', num)
    }, 300)
  }

  const territorioOptions = [
    { value: 'Todos', label: 'Todos' },
    { value: 'Araba', label: 'Araba' },
    { value: 'Bizkaia', label: 'Bizkaia' },
    { value: 'Gipuzkoa', label: 'Gipuzkoa' },
  ]

  const cocheOptions = [
    { value: 'Sí', label: 'Sí, necesario' },
    { value: 'No', label: 'No hace falta' },
    { value: 'Recomendable', label: 'Recomendable' },
  ]

  const categoriaOptions = categorias.map((c) => ({
    value: String(c.id),
    label: c.nombre,
  }))

  const subcategoriaOptions = subcategorias
    .filter((s) =>
      filters.categoria_id ? s.categoria_id === filters.categoria_id : true,
    )
    .map((s) => ({ value: String(s.id), label: s.nombre }))

  const filterControls = (
    <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end md:gap-3">
      {/* Personas */}
      <div className="flex flex-col gap-0.5">
        <label className="text-xs font-medium text-basque-stone uppercase tracking-wide">
          Personas
        </label>
        <input
          type="number"
          min={1}
          max={20}
          placeholder="¿Cuántos?"
          value={personasInput}
          onChange={(e) => handlePersonasChange(e.target.value)}
          className="h-9 w-28 px-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-basque-sea/30 focus:border-basque-sea"
        />
      </div>

      {/* Territorio */}
      <Select
        label="Territorio"
        value={filters.territorio}
        onChange={(v) => setFilter('territorio', v)}
        options={territorioOptions}
      />

      {/* Presupuesto */}
      <div className="w-full md:w-48">
        <RangeSlider
          label="Presupuesto"
          min={0}
          max={500}
          step={10}
          value={filters.presupuesto_max}
          onChange={(v) => setFilter('presupuesto_max', v)}
        />
      </div>

      {/* Coche */}
      <Select
        label="Coche"
        value={filters.coche}
        onChange={(v) => setFilter('coche', v)}
        options={cocheOptions}
        placeholder="Cualquiera"
      />

      {/* Categoría */}
      <Select
        label="Categoría"
        value={filters.categoria_id !== null ? String(filters.categoria_id) : ''}
        onChange={(v) => setFilter('categoria_id', v === '' ? null : Number(v))}
        options={categoriaOptions}
        placeholder="Todas"
      />

      {/* Subcategoría */}
      <Select
        label="Tipo de plan"
        value={filters.subcategoria_id !== null ? String(filters.subcategoria_id) : ''}
        onChange={(v) => setFilter('subcategoria_id', v === '' ? null : Number(v))}
        options={subcategoriaOptions}
        placeholder="Todos"
        disabled={filters.categoria_id === null}
      />

      {/* Día/Noche (deshabilitado - próximamente) */}
      <div className="flex flex-col gap-0.5 opacity-40 cursor-not-allowed" title="Próximamente">
        <label className="text-xs font-medium text-basque-stone uppercase tracking-wide">
          Horario
        </label>
        <div className="h-9 px-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-400 flex items-center gap-2 pointer-events-none">
          🌙 Próximamente
        </div>
      </div>

      {/* Tendencias */}
      <button
        onClick={toggleTrending}
        className={`h-9 px-4 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors ${
          isTrending
            ? 'bg-basque-sea text-white'
            : 'bg-white border border-gray-200 text-gray-600 hover:border-basque-sea/40 hover:text-basque-sea'
        }`}
      >
        <span>🔥</span>
        <span>Tendencias</span>
      </button>

      {/* Reset */}
      {activeCount > 0 && (
        <button
          onClick={() => {
            resetFilters()
            setSheetOpen(false)
          }}
          className="h-9 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5"
        >
          Limpiar
          <span className="bg-basque-sea text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
            {activeCount}
          </span>
        </button>
      )}
    </div>
  )

  return (
    <>
      {/* Desktop: inline */}
      <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        {filterControls}
      </div>

      {/* Mobile: botón + bottom sheet */}
      <div className="md:hidden mb-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSheetOpen(true)}
            className="flex items-center gap-2 h-10 px-4 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 shadow-sm"
          >
            <span>🔍</span>
            <span>Filtrar</span>
            {activeCount > 0 && (
              <span className="bg-basque-sea text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {activeCount}
              </span>
            )}
          </button>
          <span className="text-sm text-basque-stone">{totalPlanes} planes</span>
        </div>

        {/* Bottom sheet */}
        {sheetOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setSheetOpen(false)}
            />
            <div className="relative z-10 bg-basque-cream rounded-t-3xl shadow-2xl p-5 max-h-[85svh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-lg">Filtros</h2>
                <button
                  onClick={() => setSheetOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 text-lg"
                >
                  ×
                </button>
              </div>
              {filterControls}
              <button
                onClick={() => setSheetOpen(false)}
                className="mt-5 w-full py-3 bg-basque-sea text-white rounded-xl font-semibold text-sm"
              >
                Ver {totalPlanes} planes
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
