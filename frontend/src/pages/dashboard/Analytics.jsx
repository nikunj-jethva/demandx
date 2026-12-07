import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import {
  Loader2,
  AlertCircle,
  Gauge,
  Trophy,
  IndianRupee,
  Percent,
  BarChart3,
} from 'lucide-react'
import { fetchOverview } from '../../services/analyticsService'
import DemandScoreBadge from '../../components/DemandScoreBadge'
import { demandScoreParts, WEIGHTS } from '../../utils/demandScore'

const short = (name) => (name.length > 16 ? `${name.slice(0, 15)}…` : name)

const percent = (part, whole) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : '-')

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOverview()
      .then(setData)
      .catch(() => setError('Could not load your analytics. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin" /> Loading analytics...
      </div>
    )
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800"
      >
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
        {error || 'Something went wrong.'}
      </div>
    )
  }

  // Only live ideas have customer activity
  const live = data.products.filter((p) => p.status === 'LIVE')

  if (live.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Demand Analytics
        </h1>
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <BarChart3 size={34} className="text-gray-400" />
          <h3 className="mt-4 text-lg font-bold text-navy">No live ideas yet</h3>
          <p className="mt-1 max-w-md text-[15px] text-gray-600">
            Analytics appear once an idea is approved and customers start reacting to it.
          </p>
          <Link
            to="/dashboard/products"
            className="mt-6 text-sm font-semibold text-brand hover:underline"
          >
            View my products
          </Link>
        </div>
      </div>
    )
  }

  const sum = (key) => live.reduce((total, p) => total + (p[key] ?? 0), 0)
  const interested = sum('interested')
  const wouldBuy = sum('wouldBuy')
  const paid = sum('paidReservations')

  const avgScore = Math.round(live.reduce((t, p) => t + (p.demandScore ?? 0), 0) / live.length)
  const ranked = [...live].sort((a, b) => (b.demandScore ?? 0) - (a.demandScore ?? 0))
  const best = ranked[0]
  const paidValue = live.reduce((t, p) => t + (p.paidReservations ?? 0) * p.price, 0)

  const scoreData = ranked.map((p) => ({ name: short(p.name), score: p.demandScore ?? 0 }))
  const signalData = live.map((p) => ({
    name: short(p.name),
    interested: p.interested,
    wouldBuy: p.wouldBuy,
    paid: p.paidReservations ?? 0,
  }))

  const cards = [
    { label: 'Average demand score', value: `${avgScore} / 100`, icon: Gauge },
    { label: 'Top idea', value: best.name, icon: Trophy, small: true },
    {
      label: 'Paid reservation value',
      value: `₹${paidValue.toLocaleString('en-IN')}`,
      icon: IndianRupee,
    },
    { label: 'Paid per would buy', value: percent(paid, wouldBuy), icon: Percent },
  ]

  const axis = { fontSize: 12, fill: '#6B7280' }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Demand Analytics
      </h1>
      <p className="mt-1 text-[15px] text-gray-600">
        How strong the demand is for each of your live ideas, based on real customer actions.
      </p>

      <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-[14px] text-amber-800">
        Demo mode: reservations were paid in Razorpay test mode, so no real money was charged.
      </p>

      {/* Summary cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, small }) => (
          <div key={label} className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Icon size={20} />
            </span>
            <p
              className={`mt-4 font-extrabold tracking-tight text-navy [overflow-wrap:anywhere] ${
                small ? 'text-xl leading-snug' : 'text-3xl'
              }`}
            >
              {value}
            </p>
            <p className="mt-1 text-[15px] text-gray-600">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-navy">Demand score by idea</h2>
          <p className="mt-1 text-[13px] text-gray-600">
            Out of 100. Paid reservations count the most.
          </p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
                <YAxis
                  tick={axis}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  allowDecimals={false}
                />
                <Tooltip cursor={{ fill: '#F5F3FF' }} />
                <Bar dataKey="score" name="Demand score" fill="#7C3AED" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-navy">Customer signals by idea</h2>
          <p className="mt-1 text-[13px] text-gray-600">
            Interested, would buy (stated) and paid reservations.
          </p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={signalData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#F5F3FF' }} />
                <Legend />
                <Bar dataKey="interested" name="Interested" fill="#A78BFA" radius={[6, 6, 0, 0]} />
                <Bar dataKey="wouldBuy" name="Would buy" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                <Bar dataKey="paid" name="Paid" fill="#16A34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-bold text-navy">Progress toward your goals</h2>
        <p className="mt-1 text-[13px] text-gray-600">
          The bar shows paid reservations against the target you set. Points show how the demand
          score is built: paid (max {WEIGHTS.paid}), would buy (max {WEIGHTS.wouldBuy}), interested
          (max {WEIGHTS.interested}).
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-gray-200 text-[13px] font-semibold uppercase tracking-wide text-gray-500">
                <th className="pb-3 pr-4">Idea</th>
                <th className="pb-3 pr-4">Demand score</th>
                <th className="pb-3 pr-4">Paid vs target</th>
                <th className="pb-3">Points (paid / would buy / interested)</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((p) => {
                const paidCount = p.paidReservations ?? 0
                const pct = Math.min(
                  100,
                  Math.round((paidCount / (p.reservationTarget || 1)) * 100)
                )
                const parts = demandScoreParts(
                  paidCount,
                  p.wouldBuy,
                  p.interested,
                  p.reservationTarget
                )
                return (
                  <tr key={p.id} className="border-b border-gray-100 last:border-0">
                    <td className="py-4 pr-4 font-semibold text-navy [overflow-wrap:anywhere]">
                      {p.name}
                    </td>
                    <td className="py-4 pr-4">
                      <DemandScoreBadge score={p.demandScore ?? 0} early={p.earlySignal} />
                    </td>
                    <td className="py-4 pr-4">
                      <div className="h-2 w-40 rounded-full bg-gray-100">
                        <div className="h-2 rounded-full bg-green-600" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-1.5 text-[13px] text-gray-600">
                        {paidCount} of {p.reservationTarget} ({pct}%)
                      </p>
                    </td>
                    <td className="py-4 text-[14px] text-gray-700">
                      {parts.paid.toFixed(1)} / {parts.wouldBuy.toFixed(1)} /{' '}
                      {parts.interested.toFixed(1)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-gray-500">
          Across all live ideas: {interested} interested, {wouldBuy} would buy, {paid} paid. "Paid
          per would buy" compares totals, because a customer can reserve without clicking "I would
          buy this".
        </p>
      </div>
    </div>
  )
}