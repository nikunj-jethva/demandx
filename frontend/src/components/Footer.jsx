import { Link } from 'react-router-dom'
import { TrendingUp, Mail, MapPin } from 'lucide-react'

// Only links to pages that really exist
const columns = [
  {
    title: 'Platform',
    links: [
      { label: 'Explore Ideas', to: '/explore' },
      { label: 'How It Works', to: '/how-it-works' },
    ],
  },
  {
    title: 'For Entrepreneurs',
    links: [
      { label: 'Why DemandX', to: '/for-entrepreneurs' },
      { label: 'Validate an Idea', to: '/register' },
    ],
  },
  {
    title: 'For Customers',
    links: [
      { label: 'Discover Products', to: '/explore' },
      { label: 'Create Account', to: '/register' },
      { label: 'Log In', to: '/login' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 pb-8 pt-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-5">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-white">
                <TrendingUp size={22} />
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-navy">DemandX</span>
            </Link>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-gray-600">
              Test Demand. Before You Launch. DemandX helps entrepreneurs prove real customer
              demand for physical products before spending on manufacturing and marketing.
            </p>

            <ul className="mt-6 space-y-3 text-[15px] text-gray-600">
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-brand" />
                demandx2603@gmail.com
              </li>
              <li className="flex items-center gap-3">
                <MapPin size={18} className="text-brand" />
                Gujarat, India
              </li>
            </ul>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            {columns.map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-bold uppercase tracking-wide text-navy">
                  {col.title}
                </h4>
                <ul className="mt-5 space-y-3.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        to={l.to}
                        className="text-[15px] text-gray-600 transition hover:text-brand"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-6 text-sm text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} DemandX. All rights reserved.</p>
          <p>Demo project: payments run in Razorpay test mode, so no real money is charged.</p>
        </div>
      </div>
    </footer>
  )
}