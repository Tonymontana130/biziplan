import { NavLink, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-basque-sea bg-basque-sea/10'
    : 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:text-basque-sea hover:bg-basque-sea/5 transition-colors'

const mobileNavClass = (active: boolean) =>
  active
    ? 'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 text-basque-sea'
    : 'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 text-gray-500'

export function NavBar() {
  const { user, signOut, openAuthModal } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const isTrendingActive =
    location.pathname === '/explorar' && searchParams.get('sort') === 'trending'

  const handlePerfilClick = () => {
    if (user) navigate('/perfil')
    else openAuthModal()
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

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
            <NavLink to="/" end className={desktopLinkClass}>
              <span>🏠</span><span>Inicio</span>
            </NavLink>
            <NavLink to="/explorar" end className={desktopLinkClass}>
              <span>🔍</span><span>Explorar</span>
            </NavLink>
            <button
              onClick={() => navigate('/explorar?sort=trending')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                isTrendingActive
                  ? 'text-basque-sea bg-basque-sea/10 font-semibold'
                  : 'text-gray-600 hover:text-basque-sea hover:bg-basque-sea/5'
              }`}
            >
              <span>🔥</span><span>Tendencias</span>
            </button>

            {user ? (
              <div className="flex items-center gap-1 ml-2 pl-2 border-l border-gray-100">
                <NavLink to="/perfil" className={desktopLinkClass}>
                  <span>👤</span>
                  <span className="max-w-[120px] truncate">{user.email?.split('@')[0]}</span>
                </NavLink>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Salir
                </button>
              </div>
            ) : (
              <button
                onClick={openAuthModal}
                className="ml-2 flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold bg-basque-sea text-white hover:bg-basque-teal transition-colors"
              >
                Entrar
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Mobile: fixed bottom */}
      <nav className="flex md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 pb-safe">
        <NavLink
          to="/"
          end
          className={({ isActive }) => mobileNavClass(isActive)}
        >
          <span className="text-xl">🏠</span>
          <span className="text-[10px] font-medium leading-none">Inicio</span>
        </NavLink>

        <NavLink
          to="/explorar"
          end
          className={({ isActive }) => mobileNavClass(isActive && !isTrendingActive)}
        >
          <span className="text-xl">🔍</span>
          <span className="text-[10px] font-medium leading-none">Explorar</span>
        </NavLink>

        <button
          onClick={() => navigate('/explorar?sort=trending')}
          className={mobileNavClass(isTrendingActive)}
        >
          <span className="text-xl">🔥</span>
          <span className="text-[10px] font-medium leading-none">Tendencias</span>
        </button>

        <button
          onClick={handlePerfilClick}
          className={mobileNavClass(location.pathname === '/perfil')}
        >
          <span className="text-xl">👤</span>
          <span className="text-[10px] font-medium leading-none">
            {user ? 'Perfil' : 'Entrar'}
          </span>
        </button>
      </nav>
    </>
  )
}
