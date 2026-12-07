import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, AlertCircle, MapPin, Trophy } from 'lucide-react'
import { fetchLocationResults } from '../../services/cityService'

// Rank: paid first, then would buy, then interested. Returns 0 when two cities are exactly level.
const rankCompare = (a, b) =>
  b.paid - a.paid || b.wouldBuy - a.wouldBuy || b.interested - a.interested

const signals = (c) => c.interested + c.wouldBuy + c.paid

// Fewer signals than this is only an early hint
const MIN_SIGNALS = 10

export default function LocationDemand() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState('all')

  useEffect(() => {
    fetchLocationResults()
      .then(setRows)
      .catch(() => setError('Could not load location demand. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  // Combine the chosen ideas into one list of cities
  const view = useMemo(() => {
    const chosen = selected === 'all' ? rows : rows.filter((r) => r.productId === selected)
    const byCity = new Map()
    const none = { interested: 0, wouldBuy: 0, paid: 0 }

    chosen.forEach((r) => {
      r.cities.forEach((c) => {
        const cur = byCity.get(c.city) || { city: c.city, interested: 0, wouldBuy: 0, paid: 0 }
        cur.interested += c.interested
        cur.wouldBuy += c.wouldBuy
        cur.paid += c.paid
        byCity.set(c.city, cur)
      })
      none.interested += r.noCity.interested
      none.wouldBuy += r.noCity.wouldBuy
      none.paid += r.noCity.paid
    })

    const cities = [...byCity.values()].sort(
      (a, b) => rankCompare(a, b) || a.city.localeCompare(b.city)
    )
    const total = cities.reduce((t, c) => t + signals(c), 0) + signals(none)
    const max = Math.max(1, ...cities.map(signals))
    return { cities, none, total, max }
  }, [rows, selected])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin" /> Loading location demand...
      </div>
    )
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800"
      >
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
        {error}
      </div>
    )
  }

  const { cities, none, total, max } = view

  // Only call a city "strongest" when it is clearly ahead of the next one
  const top = cities[0]
  const clearLeader =
    top && signals(top) > 0 && (cities.length === 1 || rankCompare(top, cities[1]) < 0)

  const chipClass = (active) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      active
        ? 'bg-brand text-white'
        : 'border border-gray-300 bg-white text-gray-700 hover:border-brand hover:text-brand'
    }`

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Location Demand
      </h1>
      <p className="mt-1 text-[15px] text-gray-600">
        See which cities show the most interest, stated intent and paid reservations.
      </p>

      <p className="mt-6 rounded-lg border border-violet-200 bg-violet-50 p-3.5 text-[14px] text-violet-800">
        Cities are chosen by customers themselves, so they are self-reported. You see counts only,
        never names. Paid reservations are the strongest signal.
      </p>

      {rows.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <MapPin size={34} className="text-gray-400" />
          <h3 className="mt-4 text-lg font-bold text-navy">No location data yet</h3>
          <p className="mt-1 max-w-md text-[15px] text-gray-600">
            Once one of your ideas is live and customers react to it, you will see where they are.
          </p>
          <Link
            to="/dashboard/products"
            className="mt-6 text-sm font-semibold text-brand hover:underline"
          >
            View my products
          </Link>
        </div>
      ) : (
        <>
          {/* Choose an idea */}
          <div className="mt-8 flex flex-wrap gap-2">
            <button onClick={() => setSelected('all')} className={chipClass(selected === 'all')}>
              All ideas
            </button>
            {rows.map((r) => (
              <button
                key={r.productId}
                onClick={() => setSelected(r.productId)}
                className={chipClass(selected === r.productId)}
              >
                {r.productName.length > 22 ? `${r.productName.slice(0, 21)}…` : r.productName}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-navy">Demand by city</h2>
              <ul className="flex flex-wrap gap-4 text-[12px] text-gray-600">
                <li className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#A78BFA]" /> Interested
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand" /> Would buy
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-green-600" /> Paid
                </li>
              </ul>
            </div>

            {clearLeader && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-[14px] font-semibold text-green-800">
                <Trophy size={16} /> Strongest city so far: {top.city}
              </p>
            )}

            {cities.length > 0 ? (
              <ul className="mt-5 space-y-5">
                {cities.map((c) => (
                  <li key={c.city}>
                    <div className="flex items-center justify-between gap-3 text-[15px]">
                      <span className="font-semibold text-navy [overflow-wrap:anywhere]">
                        {c.city}
                      </span>
                      <span className="shrink-0 text-[13px] text-gray-600">
                        {c.interested} interested · {c.wouldBuy} would buy ·{' '}
                        <span className="font-semibold text-green-700">{c.paid} paid</span>
                      </span>
                    </div>
                    <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-2.5 bg-[#A78BFA]"
                        style={{ width: `${(c.interested / max) * 100}%` }}
                      />
                      <div
                        className="h-2.5 bg-brand"
                        style={{ width: `${(c.wouldBuy / max) * 100}%` }}
                      />
                      <div
                        className="h-2.5 bg-green-600"
                        style={{ width: `${(c.paid / max) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-[15px] text-gray-600">
                {total === 0
                  ? 'No customer activity yet for this selection.'
                  : 'Nobody who reacted has shared a city yet.'}
              </p>
            )}

            {signals(none) > 0 && (
              <p className="mt-6 border-t border-gray-100 pt-4 text-[13px] text-gray-600">
                City not shared: {none.interested} interested · {none.wouldBuy} would buy ·{' '}
                {none.paid} paid. These customers have not told us their city.
              </p>
            )}

            <p className="mt-4 text-[13px] leading-relaxed text-gray-600">
              {total === 0
                ? 'Customers choose their city on the idea page, so share your idea link to start collecting data.'
                : total < MIN_SIGNALS
                  ? `Early signal: with fewer than ${MIN_SIGNALS} signals in total, treat this as a hint, not a result.`
                  : `Based on ${total} customer signals.`}
            </p>
          </div>
        </>
      )}
    </div>
  )
}