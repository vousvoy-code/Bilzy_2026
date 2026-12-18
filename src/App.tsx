import { Navigate, Route, Routes } from 'react-router'
import ScrollToTop from './components/ScrollToTop.tsx'
import BilzyDetailPage from './pages/BilzyDetailPage.tsx'
import BilzyPage from './pages/BilzyPage.tsx'
import MarshallPage from './pages/MarshallPage.tsx'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Bilzy is the landing page; the Marshall/Bilzy picker (pages/Home.tsx) is kept but no longer routed. */}
        <Route path="/" element={<BilzyPage />} />
        <Route path="/marshall" element={<MarshallPage />} />
        <Route path="/bilzy" element={<BilzyPage />} />
        <Route path="/bilzy/detail" element={<BilzyDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
