import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, TrendingUp, LogOut, LayoutDashboard, ShieldCheck, Activity } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const links = [
  { label: 'Home', to: '/', end: true },
  { label: 'Explore Ideas', to: '/explore' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'For Entrepreneurs', to: '/for-entrepreneurs' },
]

const linkClass = ({ isActive }) =>
  `relative rounded-xl px-4 py-2.5 text-[15px] font-medium transition ${
    isActive
      ? 'bg-violet-50 text-brand ring-1 ring-brand/40'
      : 'text-gray-600 hover:bg-gray-100 hover:text-navy'
  }`

const outlineButton =
  'inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-[15px] font-semibold text-navy transition hover:border-brand hover:bg-violet-50 hover:text-brand'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const isEntrepreneur = user?.role === 'ENTREPRENEUR'
  const isAdmin = user?.role === 'ADMIN'
  const isCustomer = user?.role === 'CUSTOMER'
  const firstName = user?.fullName?.split(' ')[0]
  const initial = user?.fullName?.charAt(0).toUpperCase()

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        {/* Logo + name */}
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
            <TrendingUp size={20} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-navy">DemandX</span>
        </Link>

        {/* Center links */}
        <nav className="hidden items-center gap-2 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && (
                    <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right side */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {isEntrepreneur && (
                <Link to="/dashboard" className={outlineButton}>
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
              )}
              {isCustomer && (
                <Link to="/my-activity" className={outlineButton}>
                  <Activity size={16} />
                  My Activity
                </Link>
              )}
              {isAdmin && (
                <Link to="/admin" className={outlineButton}>
                  <ShieldCheck size={16} />
                  Review ideas
                </Link>
              )}
              <Link
                to="/account"
                title="Account settings"
                className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 transition hover:bg-gray-100"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                  {initial}
                </span>
                <span className="text-[15px] font-semibold text-navy">{firstName}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-[15px] font-semibold text-gray-600 transition hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-[15px] font-semibold text-navy hover:text-brand">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-brand px-5 py-2.5 text-[15px] font-semibold text-white hover:opacity-90"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="text-navy md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="space-y-2 border-t border-gray-200 bg-white px-6 py-4 md:hidden">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-2.5 font-medium ${
                  isActive ? 'bg-violet-50 text-brand ring-1 ring-brand/40' : 'text-gray-600'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}

          {user ? (
            <>
              <p className="px-4 pt-2 text-sm text-gray-500">Signed in as {user.fullName}</p>
              {isEntrepreneur && (
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-2.5 font-medium text-navy"
                >
                  Dashboard
                </Link>
              )}
              {isCustomer && (
                <Link
                  to="/my-activity"
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-2.5 font-medium text-navy"
                >
                  My Activity
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-2.5 font-medium text-navy"
                >
                  Review ideas
                </Link>
              )}
              <Link
                to="/account"
                onClick={() => setOpen(false)}
                className="block rounded-xl px-4 py-2.5 font-medium text-navy"
              >
                Account settings
              </Link>
              <button
                onClick={handleLogout}
                className="block w-full rounded-xl px-4 py-2.5 text-left font-medium text-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 font-medium text-navy"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setOpen(false)}
                className="block rounded-lg bg-brand px-4 py-2.5 text-center font-semibold text-white"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}