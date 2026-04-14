export function Header() {
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold leading-none">
            <span className="text-basque-green">Bizi</span>
            <span className="text-basque-sea">Plan</span>
          </h1>
          <p className="text-xs text-basque-stone mt-0.5 hidden sm:block">
            Planes para cuadrillas en Euskadi
          </p>
        </div>
        <div className="text-2xl" aria-hidden="true">
          🏔️
        </div>
      </div>
    </header>
  )
}
