import { useEffect, useMemo, useState } from 'react'
import { Search, SearchX, Loader2, AlertCircle } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { categories } from '../data/products'
import { fetchLiveProducts } from '../services/productService'

const PAGE_SIZE = 6

const priceRanges = [
  { label: 'Any price', test: () => true },
  { label: 'Under ₹500', test: (p) => p < 500 },
  { label: '₹500 to ₹1000', test: (p) => p >= 500 && p <= 1000 },
  { label: 'Above ₹1000', test: (p) => p > 1000 },
]

const sorts = [
  { label: 'Newest', fn: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
  { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
]

export default function Explore() {
  const [all, setAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [priceIdx, setPriceIdx] = useState(0)
  const [sortIdx, setSortIdx] = useState(0)
  const [visible, setVisible] = useState(PAGE_SIZE)

  useEffect(() => {
    fetchLiveProducts()
      .then(setAll)
      .catch(() => setError('Could not load products. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [query, category, priceIdx, sortIdx])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return all
      .filter((p) => (category === 'All' ? true : p.category === category))
      .filter((p) => p.name.toLowerCase().includes(q))
      .filter((p) => priceRanges[priceIdx].test(p.price))
      .sort(sorts[sortIdx].fn)
  }, [all, query, category, priceIdx, sortIdx])

  const selectClass =
    'rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20'

  return (
    <>
      <section className="border-b border-gray-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <h1 className="text-4xl font-extrabold tracking-tight text-navy">Explore Ideas</h1>
          <p className="mt-3 max-w-2xl text-lg text-gray-600">
            Discover product ideas collecting real feedback. Show interest, say you would buy,
            or reserve early.
          </p>

          <div className="relative mt-8 max-w-xl">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products by name"
              aria-label="Search products"
              className="w-full rounded-xl border border-gray-300 bg-white py-3.5 pl-11 pr-4 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {['All', ...categories].map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    category === c
                      ? 'bg-brand text-white'
                      : 'border border-gray-300 bg-white text-gray-700 hover:border-brand hover:text-brand'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <select value={priceIdx} onChange={(e) => setPriceIdx(Number(e.target.value))} aria-label="Filter by price" className={selectClass}>
                {priceRanges.map((r, i) => (
                  <option key={r.label} value={i}>{r.label}</option>
                ))}
              </select>
              <select value={sortIdx} onChange={(e) => setSortIdx(Number(e.target.value))} aria-label="Sort products" className={selectClass}>
                {sorts.map((s, i) => (
                  <option key={s.label} value={i}>Sort: {s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {loading && (
            <div className="mt-16 flex items-center justify-center gap-3 text-gray-600">
              <Loader2 size={20} className="animate-spin" /> Loading ideas...
            </div>
          )}

          {error && (
            <div role="alert" className="mt-10 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              <p className="mt-8 text-[15px] text-gray-600">
                Showing {Math.min(visible, results.length)} of {results.length} ideas
              </p>

              {results.length > 0 ? (
                <>
                  <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {results.slice(0, visible).map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>

                  {visible < results.length && (
                    <div className="mt-12 text-center">
                      <button
                        onClick={() => setVisible(visible + PAGE_SIZE)}
                        className="rounded-lg border border-gray-300 bg-white px-7 py-3 text-[15px] font-semibold text-navy transition hover:-translate-y-0.5 hover:border-brand hover:text-brand"
                      >
                        Load more
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-slate-50 px-6 py-16 text-center">
                  <SearchX size={32} className="text-gray-400" />
                  <h3 className="mt-4 text-lg font-bold text-navy">No ideas found</h3>
                  <p className="mt-1 text-[15px] text-gray-600">
                    {all.length === 0
                      ? 'No ideas are live yet. Check back soon.'
                      : 'Try a different search, category or price range.'}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}