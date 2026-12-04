import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts'
import {
  Package,
  Megaphone,
  Heart,
  ThumbsUp,
  ShoppingBag,
  MessageSquare,
  Loader2,
  AlertCircle,
  ImageOff,
  PackageOpen,
  Plus,
} from 'lucide-react'
import { fetchOverview } from '../../services/analyticsService'
import DemandScoreBadge from '../../components/DemandScoreBadge'

const tagStyle = {
  Measured: 'bg-gray-100 text-gray-600',
  'Self-reported': 'bg-violet-50 text-violet-700',
  Confirmed: 'bg-green-50 text-green-700',
}

const statusLabel = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending approval',
  APPROVED: 'Approved',
  LIVE: 'Live',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
}

const statusStyle = {
  Draft: 'bg-gray-100 text-gray-600',
  'Pending approval': 'bg-amber-50 text-amber-700',
  Approved: 'bg-blue-50 text-blue-700',
  Live: 'bg-green-50 text-green-700',
  Completed: 'bg-violet-50 text-violet-700',
  Rejected: 'bg-red-50 text-red-700',
}

export default function Overview() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOverview()
      .then(setData)
      .catch(() => setError('Could not load your numbers. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin" /> Loading your numbers...
      </div>
    )
  }

  if (error || !data) {
    return (
      <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800">
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
        {error || 'Something went wrong.'}
      </div>
    )
  }

  const { totals, week, products } = data

  const cards = [
    { label: 'Total Products', value: totals.products, icon: Package, tag: 'Measured' },
    { label: 'Live Campaigns', value: totals.live, icon: Megaphone, tag: 'Measured' },
    { label: 'Interested', value: totals.interested, icon: Heart, tag: 'Measured' },
    { label: 'Would Buy', value: totals.wouldBuy, icon: ThumbsUp, tag: 'Self-reported' },
    { label: 'Paid Reservations', value: totals.paidReservations, icon: ShoppingBag, tag: 'Confirmed' },
    { label: 'Feedback Received', value: totals.feedback, icon: MessageSquare, tag: 'Measured' },
  ]

  const funnel = [
    { stage: 'Interested', value: totals.interested, color: '#A78BFA' },
    { stage: 'Would buy', value: totals.wouldBuy, color: '#7C3AED' },
    { stage: 'Paid', value: totals.paidReservations, color: '#16A34A' },
  ]

  const axis = { fontSize: 12, fill: '#6B7280' }

  return (
    <div>
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Overview</h1>
        <p className="mt-1 text-[15px] text-gray-600">
          How your product ideas are performing with real customers.
        </p>
      </div>

      {totals.pending > 0 && (
        <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-[14px] text-amber-800">
          {totals.pending} {totals.pending === 1 ? 'idea is' : 'ideas are'} waiting for approval. They
          appear on Explore Ideas once approved.
        </p>
      )}

      {/* Stat cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, tag }) => (
          <div key={label} className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Icon size={20} />
              </span>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${tagStyle[tag]}`}>
                {tag}
              </span>
            </div>
            <p className="mt-4 text-3xl font-extrabold tracking-tight text-navy">
              {Number(value).toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-[15px] text-gray-600">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-navy">Reactions in the last 7 days</h2>
          <p className="mt-1 text-[13px] text-gray-600">New interest and stated intent, day by day.</p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={week} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="day" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="interested" name="Interested" stroke="#A78BFA" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="wouldBuy" name="Would buy" stroke="#7C3AED" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-navy">Demand funnel</h2>
          <p className="mt-1 text-[13px] text-gray-600">Only paid reservations count as confirmed demand.</p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnel} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="stage" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#F5F3FF' }} />
                <Bar dataKey="value" name="People" radius={[8, 8, 0, 0]}>
                  {funnel.map((f) => (
                    <Cell key={f.stage} fill={f.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy">Your products</h2>
          <Link to="/dashboard/products" className="text-sm font-semibold text-brand hover:underline">
            View all
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-gray-200 text-[13px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="pb-3 pr-4">Product</th>
                  <th className="pb-3 pr-4">Demand score</th>
                  <th className="pb-3 pr-4">Interested</th>
                  <th className="pb-3 pr-4">Would buy</th>
                  <th className="pb-3 pr-4">Paid</th>
                  <th className="pb-3 pr-4">Feedback</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 5).map((p) => {
                  const label = statusLabel[p.status] || p.status
                  return (
                    <tr key={p.id} className="border-b border-gray-100 last:border-0">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt="" className="h-10 w-14 rounded-md object-cover" />
                          ) : (
                            <span className="flex h-10 w-14 items-center justify-center rounded-md bg-gray-100 text-gray-400">
                              <ImageOff size={16} />
                            </span>
                          )}
                          <span className="font-semibold text-navy">{p.name}</span>
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        {p.status === 'LIVE' ? (
                          <DemandScoreBadge score={p.demandScore ?? 0} early={p.earlySignal} />
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-4 pr-4 text-gray-700">{p.interested}</td>
                      <td className="py-4 pr-4 text-gray-700">{p.wouldBuy}</td>
                      <td className="py-4 pr-4 font-semibold text-green-700">{p.paidReservations ?? 0}</td>
                      <td className="py-4 pr-4 text-gray-700">{p.feedback}</td>
                      <td className="py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyle[label]}`}>
                          {label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <PackageOpen size={32} className="text-gray-400" />
            <p className="mt-3 text-[15px] text-gray-600">
              You have no ideas yet. Submit your first one to start testing demand.
            </p>
            <Link
              to="/dashboard/new-idea"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <Plus size={16} /> Submit an idea
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}