import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { LikesProvider } from '@/contexts/LikesContext'
import { SavedPlansProvider } from '@/contexts/SavedPlansContext'
import { AuthModal } from '@/components/auth/AuthModal'
import { NavBar } from '@/components/layout/NavBar'
import { LandingPage } from '@/pages/LandingPage'
import { HomePage } from '@/pages/HomePage'
import { ProfilePage } from '@/pages/ProfilePage'
import './index.css'

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavBar />
      <AuthModal />
      <div className="pt-0 md:pt-14">{children}</div>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LikesProvider>
          <SavedPlansProvider>
            <Layout>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/explorar" element={<HomePage />} />
                <Route path="/perfil" element={<ProfilePage />} />
              </Routes>
            </Layout>
          </SavedPlansProvider>
        </LikesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
