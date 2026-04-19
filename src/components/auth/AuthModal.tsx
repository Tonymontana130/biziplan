import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { useAuth } from '@/contexts/AuthContext'

type Tab = 'login' | 'register'

export function AuthModal() {
  const { authModalOpen, closeAuthModal, signIn, signUp } = useAuth()
  const [tab, setTab] = useState<Tab>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleClose = () => {
    closeAuthModal()
    setEmail('')
    setPassword('')
    setError(null)
    setSuccessMsg(null)
    setLoading(false)
  }

  const handleTabChange = (t: Tab) => {
    setTab(t)
    setError(null)
    setSuccessMsg(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (tab === 'login') {
      const { error: err } = await signIn(email, password)
      setLoading(false)
      if (err) setError(err)
      else handleClose()
    } else {
      const { error: err } = await signUp(email, password)
      setLoading(false)
      if (err) setError(err)
      else setSuccessMsg('¡Revisa tu email para confirmar tu cuenta!')
    }
  }

  return (
    <Modal isOpen={authModalOpen} onClose={handleClose}>
      <div className="p-6">
        {/* Close */}
        <div className="flex justify-end mb-2">
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors text-lg leading-none"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        {/* Logo */}
        <div className="text-center mb-6">
          <span className="font-display text-3xl font-bold leading-none">
            <span className="text-basque-green">Bizi</span>
            <span className="text-basque-sea">Plan</span>
          </span>
          <p className="text-xs text-basque-stone mt-1">Planes para cuadrillas en Euskadi</p>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
          {(['login', 'register'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => handleTabChange(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
                tab === t
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t === 'login' ? 'Entrar' : 'Registrarse'}
            </button>
          ))}
        </div>

        {successMsg ? (
          <div className="text-center py-6">
            <div className="text-5xl mb-3">📬</div>
            <p className="text-gray-700 font-medium">{successMsg}</p>
            <p className="text-sm text-basque-stone mt-1">
              Una vez confirmado, ya puedes entrar.
            </p>
            <button
              onClick={() => handleTabChange('login')}
              className="mt-4 text-basque-sea text-sm font-medium underline"
            >
              Ir al login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-medium text-basque-stone uppercase tracking-wide block mb-1">
                Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-basque-sea/30 focus:border-basque-sea"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-basque-stone uppercase tracking-wide block mb-1">
                Contraseña
              </label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-basque-sea/30 focus:border-basque-sea"
              />
              {tab === 'register' && (
                <p className="text-xs text-basque-stone mt-1">Mínimo 6 caracteres</p>
              )}
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-11 bg-basque-sea text-white rounded-xl font-semibold text-sm hover:bg-basque-teal transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? '…' : tab === 'login' ? 'Entrar' : 'Crear cuenta'}
            </button>
          </form>
        )}
      </div>
    </Modal>
  )
}
