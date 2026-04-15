import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { NavBar } from '@/components/layout/NavBar'
import { LandingPage } from '@/pages/LandingPage'
import { HomePage } from '@/pages/HomePage'
import './index.css'

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavBar />
      <div className="pt-0 md:pt-14">{children}</div>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/explorar" element={<HomePage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
