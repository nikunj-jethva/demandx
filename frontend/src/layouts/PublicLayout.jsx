import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import HelpAssistant from '../components/HelpAssistant'

export default function PublicLayout() {
  const { pathname } = useLocation()

  // Scroll to top whenever the page changes
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen bg-white font-sans text-navy">
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <HelpAssistant />
    </div>
  )
}