import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import type { Plan } from '@/types/plan'

export function usePlanes() {
  const [searchParams] = useSearchParams()
  const [planes, setPlanes] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const personas = searchParams.get('personas')
    const territorio = searchParams.get('territorio')
    const presupuesto = searchParams.get('presupuesto_max')
    const coche = searchParams.get('coche')
    const categoria_id = searchParams.get('categoria_id')
    const subcategoria_id = searchParams.get('subcategoria_id')

    let query = supabase
      .from('planes')
      .select('*, categorias(id, nombre), subcategorias(id, nombre, categoria_id)')
      .order('nombre')

    if (personas) {
      query = query
        .lte('personas_min', Number(personas))
        .gte('personas_max', Number(personas))
    }
    if (territorio && territorio !== 'Todos') {
      query = query.eq('territorio', territorio)
    }
    if (presupuesto) {
      query = query.lte('presupuesto_min', Number(presupuesto))
    }
    if (coche) {
      query = query.eq('coche', coche)
    }
    if (categoria_id) {
      query = query.eq('categoria_id', Number(categoria_id))
    }
    if (subcategoria_id) {
      query = query.eq('subcategoria_id', Number(subcategoria_id))
    }

    setLoading(true)
    setError(null)

    query.then(({ data, error: err }) => {
      if (err) {
        setError(err.message)
        setPlanes([])
      } else {
        setPlanes((data as Plan[]) ?? [])
      }
      setLoading(false)
    })
  }, [searchParams])

  return { planes, loading, error }
}
