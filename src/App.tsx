import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import WhatsAppFab from './components/WhatsAppFab'
import Home from './pages/Home'
import CarPage from './pages/CarPage'
import Admin from './pages/Admin'

function HashScroll() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 60)
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <HashScroll />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/voiture/:id" element={<CarPage />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <WhatsAppFab />
    </BrowserRouter>
  )
}
