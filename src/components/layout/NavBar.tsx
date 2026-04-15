import { NavLink } from 'react-router-dom'

const ROUTE_ITEMS = [
  { to: '/', icon: '🏠', label: 'Inicio', end: true },
  { to: '/explorar', icon: '🔍', label: 'Explorar', end: false },
]

const PLACEHOLDER_ITEMS = [
  { icon: '🔥', label: 'Tendencias' },
  { icon: '👤', label: 'Perfil' },
]

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 text-basque-sea'
    : 'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 text-gray-500'

const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-basque-sea bg-basque-sea/10'
    : 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:text-basque-sea hover:bg-basque-sea/5 transition-colors'

export function NavBar() {
  return (
    <>
      {/* Desktop: fixed top */}
      <header className="hidden md:flex fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between w-full">
          {/* Logo */}
          <div>
            <span className="font-display text-2xl font-bold leading-none">
              <span className="text-basque-green">Bizi</span>
              <span className="text-basque-sea">Plan</span>
            </span>
            <p className="text-xs text-basque-stone mt-0.5">Planes para cuadrillas en Euskadi</p>
          </div>

          {/* Nav links */}
          <nav className="flex items-center gap-1">
            {ROUTE_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={desktopLinkClass}>
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
            {PLACEHOLDER_ITEMS.map((item) => (
              <button
                key={item.label}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-400 cursor-not-allowed"
                aria-disabled="true"
                title="Próximamente"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile: fixed bottom */}
      <nav className="flex md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 pb-safe">
        {ROUTE_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
            <span className="text-xl">{item.icon}</span>
            <span className="text-[10px] font-medium leading-none">{item.label}</span>
          </NavLink>
        ))}
        {PLACEHOLDER_ITEMS.map((item) => (
          <button
            key={item.label}
            className="flex flex-col items-center justify-center gap-0.5 flex-1 py-2 text-gray-400 cursor-not-allowed"
            aria-disabled="true"
            title="Próximamente"
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-[10px] font-medium leading-none">{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  )
}
