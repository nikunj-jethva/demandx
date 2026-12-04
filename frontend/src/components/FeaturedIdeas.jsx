import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Loader2, AlertCircle, Inbox } from 'lucide-react'
import ProductCard from './ProductCard'
import { fetchLiveProducts } from '../services/productService'

export default function FeaturedIdeas() {
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchLiveProducts()
      .then((list) => {
        // Most paid reservations first, then newest (the backend already sends newest first)
        const sorted = [...list].sort((a, b) => (b.reservedCount ?? 0) - (a.reservedCount ?? 0))
        setIdeas(sorted.slice(0, 3))
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="border-t border-gray-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Featured ideas
            </h2>
            <p className="mt-3 text-lg text-gray-600">
              Live product ideas collecting real feedback right now.
            </p>
          </div>
          <Link
            to="/explore"
            className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand hover:text-violet-800"
          >
            View all ideas
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {loading && (
          <div className="mt-12 flex items-center justify-center gap-3 py-12 text-gray-600">
            <Loader2 size={20} className="animate-spin" /> Loading ideas...
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-12 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            Could not load ideas right now. Please try again in a moment.
          </div>
        )}

        {!loading && !error && ideas.length === 0 && (
          <div className="mt-12 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <Inbox size={32} className="text-gray-400" />
            <p className="mt-3 text-[15px] text-gray-600">
              No ideas are live yet. Be the first to submit one.
            </p>
            <Link
              to="/register"
              className="mt-5 text-sm font-semibold text-brand hover:underline"
            >
              Create a free account
            </Link>
          </div>
        )}

        {!loading && !error && ideas.length > 0 && (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ideas.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}