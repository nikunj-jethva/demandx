import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  BarChart3,
  Tags,
  MapPin,
  MessageSquare,
  Wallet,
  Building2,
  Settings,
  LogOut,
  Menu,
  X,
  TrendingUp,
  Plus,
  ExternalLink,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import HelpAssistant from '../components/HelpAssistant'

const items = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Submit New Idea', to: '/dashboard/new-idea', icon: PlusCircle },
  { label: 'My Products', to: '/dashboard/products', icon: Package },
  { label: 'Demand Analytics', to: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Price Testing', to: '/dashboard/pricing', icon: Tags },
  { label: 'Location Demand', to: '/dashboard/locations', icon: MapPin },
  { label: 'Customer Feedback', to: '/dashboard/feedback', icon: MessageSquare },
  { label: 'Reservations', to: '/dashboard/reservations', icon: Wallet },
  { label: 'Business Profile', to: '/dashboard/profile', icon: Building2 },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings },
]

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] font-medium transition ${
    isActive
      ? 'bg-violet-50 text-brand ring-1 ring-brand/30'
      : 'text-gray-600 hover:bg-gray-100 hover:text-navy'
  }`

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-navy">
      {/* Dark overlay on phones when the menu is open */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-navy/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
              <TrendingUp size={20} />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-navy">DemandX</span>
          </Link>
          <button
            className="text-gray-500 lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {items.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={linkClass}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-200 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] font-medium text-gray-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white/90 px-6 backdrop-blur">
          {/* Left: menu button (phones) + greeting */}
          <div className="flex items-center gap-3">
            <button
              className="text-navy lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <p className="text-[15px] font-bold leading-tight text-navy">
                {greeting()}, welcome back
              </p>
              <p className="hidden text-xs leading-tight text-gray-500 sm:block">{today}</p>
            </div>
          </div>

          {/* Right: quick actions + signed-in user */}
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="/explore"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 hover:text-brand md:inline-flex"
            >
              <ExternalLink size={15} />
              View public site
            </Link>

            <Link
              to="/dashboard/new-idea"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">New idea</span>
            </Link>

            <span className="hidden h-6 w-px bg-gray-200 sm:block" />

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold leading-tight text-navy">{user?.fullName}</p>
                <p className="text-xs leading-tight text-gray-500">Entrepreneur</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                {user?.fullName?.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        <main className="p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <HelpAssistant />
    </div>
  )
}