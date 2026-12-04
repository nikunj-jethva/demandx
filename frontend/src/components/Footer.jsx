import { Link } from 'react-router-dom'
import { TrendingUp, Mail, MapPin, ArrowRight } from 'lucide-react'

const columns = [
  {
    title: 'Platform',
    links: [
      { label: 'Explore Ideas', to: '/explore' },
      { label: 'How It Works', to: '/how-it-works' },
      { label: 'Categories', to: '/explore' },
      { label: 'Pricing', to: '/for-entrepreneurs' },
    ],
  },
  {
    title: 'For Entrepreneurs',
    links: [
      { label: 'Validate an Idea', to: '/register' },
      { label: 'Demand Analytics', to: '/for-entrepreneurs' },
      { label: 'Demand Score', to: '/for-entrepreneurs' },
      { label: 'Success Stories', to: '/for-entrepreneurs' },
    ],
  },
  {
    title: 'For Customers',
    links: [
      { label: 'Discover Products', to: '/explore' },
      { label: 'Reserve Early', to: '/explore' },
      { label: 'Give Feedback', to: '/explore' },
      { label: 'Create Account', to: '/register' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/' },
      { label: 'Contact', to: '/' },
      { label: 'Privacy Policy', to: '/' },
      { label: 'Terms of Service', to: '/' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 pb-8 pt-16">
        {/* Top: brand + newsletter */}
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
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
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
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

        {/* Newsletter strip */}
        <div className="mt-14 flex flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h4 className="text-lg font-bold text-navy">Get new product ideas in your inbox</h4>
            <p className="mt-1 text-[15px] text-gray-600">
              Be the first to see ideas collecting reservations.
            </p>
          </div>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full max-w-md gap-2"
          >
            <input
              type="email"
              placeholder="Enter your email"
              aria-label="Email address"
              className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <button
              type="submit"
              className="group inline-flex items-center gap-1.5 rounded-lg bg-brand px-5 py-3 text-[15px] font-semibold text-white transition hover:bg-violet-700"
            >
              Subscribe
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
          </form>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-6 text-sm text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} DemandX. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-brand">Privacy</Link>
            <Link to="/" className="hover:text-brand">Terms</Link>
            <Link to="/" className="hover:text-brand">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}