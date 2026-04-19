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
    const sort = searchParams.get('sort')

    setLoading(true)
    setError(null)

    async function fetchPlanes() {
      let weeklyMap = new Map<number, number>()

      if (sort === 'trending') {
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        const { data: likesData } = await supabase
          .from('likes')
          .select('plan_id')
          .gte('created_at', sevenDaysAgo.toISOString())
        if (likesData) {
          for (const { plan_id } of likesData) {
            const id = Number(plan_id)
            weeklyMap.set(id, (weeklyMap.get(id) ?? 0) + 1)
          }
        }
      }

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

      const { data, error: err } = await query

      if (err) {
        setError(err.message)
        setPlanes([])
      } else {
        let result = (data as Plan[]) ?? []
        if (sort === 'trending') {
          result = [...result].sort(
            (a, b) => (weeklyMap.get(b.id) ?? 0) - (weeklyMap.get(a.id) ?? 0)
          )
        }
        setPlanes(result)
      }
      setLoading(false)
    }

    void fetchPlanes()
  }, [searchParams])

  return { planes, loading, error }
}
