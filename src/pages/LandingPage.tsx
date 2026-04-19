import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { PlanCard } from '@/components/plans/PlanCard'
import type { Plan } from '@/types/plan'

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

export function LandingPage() {
  const navigate = useNavigate()
  const [trending, setTrending] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [activeIndex, setActiveIndex] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    supabase
      .from('likes')
      .select('plan_id')
      .gte('created_at', sevenDaysAgo.toISOString())
      .then(async ({ data: likesData }) => {
        let orderedIds: number[] = []

        if (likesData && likesData.length > 0) {
          const countMap = new Map<number, number>()
          for (const { plan_id } of likesData) {
            const id = Number(plan_id)
            countMap.set(id, (countMap.get(id) ?? 0) + 1)
          }
          orderedIds = [...countMap.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(([id]) => id)
        }

        if (orderedIds.length > 0) {
          const { data } = await supabase
            .from('planes')
            .select('*, categorias(id, nombre), subcategorias(id, nombre, categoria_id)')
            .in('id', orderedIds)
          if (data) {
            const ordered = orderedIds.map(id => data.find(p => Number(p.id) === id)).filter(Boolean)
            setTrending(ordered as Plan[])
          }
        } else {
          // Fallback: más likeados en total
          const { data } = await supabase
            .from('planes')
            .select('*, categorias(id, nombre), subcategorias(id, nombre, categoria_id)')
            .order('likes_count', { ascending: false })
            .limit(6)
          if (data) setTrending(data as Plan[])
        }

        setLoading(false)
      })
  }, [])

  // Track active dot on scroll
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onScroll = () => {
      const slideWidth = el.firstElementChild?.clientWidth ?? el.offsetWidth
      const index = Math.round(el.scrollLeft / (slideWidth + 12)) // 12px = gap-3
      setActiveIndex(index)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const handleCardClick = (plan: Plan) => {
    navigate(`/explorar?plan=${plan.id}`)
  }

  const count = loading ? 6 : trending.length

  return (
    <div className="min-h-svh flex flex-col pb-20 md:pb-0 bg-basque-cream">
      <header className="md:hidden bg-white border-b border-gray-100 px-4 py-5 text-center">
        <h2 className="font-display text-4xl font-bold leading-none">
          <span className="text-basque-green">Bizi</span>
          <span className="text-basque-sea">Plan</span>
        </h2>
      </header>

      <section className="flex flex-col items-center px-6 pt-12 pb-8 text-center">
        <h1 className="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-gray-900 leading-tight mb-6 max-w-2xl">
          Descubre planes por Euskadi.{' '}
          <span className="text-basque-sea">
            Decide qué hacer en cuestión de segundos.
          </span>
        </h1>

        <p className="text-basque-stone text-lg max-w-md mb-10">
          Más de 100 planes para tu cuadrilla. Filtra por presupuesto, zona y personas en segundos.
        </p>

        <Link
          to="/explorar"
          className="inline-flex items-center gap-2 bg-basque-sea text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-basque-teal active:scale-95 transition-all shadow-lg"
        >
          🔍 Explorar planes
        </Link>
      </section>

      <section className="pb-8 w-full">
        <h2 className="font-display font-bold text-xl text-gray-900 mb-4 px-4 max-w-7xl mx-auto">
          🔥 Tendencias de esta semana
        </h2>

        {/* Desktop: 3×2 grid */}
        <div className="hidden md:grid grid-cols-3 gap-4 px-4 max-w-7xl mx-auto">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : trending.map((plan) => (
                <PlanCard key={plan.id} plan={plan} onClick={handleCardClick} />
              ))}
        </div>

        {/* Mobile: horizontal carousel */}
        <div className="md:hidden">
          <div
            ref={scrollRef}
            className="flex items-stretch overflow-x-auto scroll-smooth snap-x snap-mandatory px-4 gap-3 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="shrink-0 w-[92vw] snap-start snap-always flex flex-col">
                    <SkeletonCard />
                  </div>
                ))
              : trending.map((plan) => (
                  <div key={plan.id} className="shrink-0 w-[92vw] snap-start snap-always flex flex-col [&>article]:flex-1">
                    <PlanCard plan={plan} onClick={handleCardClick} />
                  </div>
                ))}
          </div>

          {/* Dots indicator */}
          <div className="flex justify-center gap-2 mt-3">
            {Array.from({ length: count }).map((_, i) => (
              <div
                key={i}
                className={`rounded-full transition-all duration-300 ${
                  i === activeIndex
                    ? 'w-4 h-2 bg-basque-sea'
                    : 'w-2 h-2 bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
