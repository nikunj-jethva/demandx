import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Loader2,
  AlertCircle,
  ShoppingBag,
  IndianRupee,
  Heart,
  ThumbsUp,
  ImageOff,
  Compass,
  BadgeCheck,
} from 'lucide-react'
import { fetchMyActivity } from '../services/activityService'

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '-'

function Thumb({ src }) {
  return src ? (
    <img src={src} alt="" className="h-12 w-16 shrink-0 rounded-md object-cover" />
  ) : (
    <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-400">
      <ImageOff size={18} />
    </span>
  )
}

function Empty({ text }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <Compass size={30} className="text-gray-400" />
      <p className="mt-3 text-[15px] text-gray-600">{text}</p>
      <Link to="/explore" className="mt-5 text-sm font-semibold text-brand hover:underline">
        Explore ideas
      </Link>
    </div>
  )
}

export default function MyActivity() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMyActivity()
      .then(setData)
      .catch((err) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          setError('Your session expired. Please log in again.')
        } else {
          setError('Could not load your activity. Check that the backend is running.')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin" /> Loading your activity...
      </div>
    )
  }

  if (error || !data) {
    return (
      <section className="bg-slate-50">
        <div className="mx-auto max-w-4xl px-6 py-12">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error || 'Something went wrong.'}
          </div>
        </div>
      </section>
    )
  }

  const { totals, reservations, reactions } = data

  const cards = [
    { label: 'Paid reservations', value: totals.paidReservations, icon: ShoppingBag },
    {
      label: 'Total reserved',
      value: `₹${Number(totals.totalPaid).toLocaleString('en-IN')}`,
      icon: IndianRupee,
    },
    { label: 'Ideas you reacted to', value: totals.ideasReacted, icon: Heart },
  ]

  return (
    <section className="bg-slate-50">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">My Activity</h1>
        <p className="mt-1 text-[15px] text-gray-600">
          The ideas you reserved and the ones you showed interest in.
        </p>

        <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-[14px] text-amber-800">
          Demo mode: reservations are paid in Razorpay test mode, so no real money was charged.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {cards.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-gray-200 bg-white p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Icon size={20} />
              </span>
              <p className="mt-4 text-3xl font-extrabold tracking-tight text-navy">{value}</p>
              <p className="mt-1 text-[15px] text-gray-600">{label}</p>
            </div>
          ))}
        </div>

        {/* Reservations */}
        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-navy">Your reservations</h2>

          {reservations.length > 0 ? (
            <ul className="mt-4 divide-y divide-gray-100">
              {reservations.map((r) => (
                <li key={r.id} className="flex items-center gap-4 py-4">
                  <Thumb src={r.imageUrl} />
                  <div className="min-w-0 flex-1">
                    {r.live ? (
                      <Link
                        to={`/product/${r.productId}`}
                        className="font-semibold text-navy [overflow-wrap:anywhere] hover:text-brand"
                      >
                        {r.productName}
                      </Link>
                    ) : (
                      <p className="font-semibold text-navy [overflow-wrap:anywhere]">{r.productName}</p>
                    )}
                    <p className="mt-0.5 text-[13px] text-gray-500">Paid on {formatDate(r.paidAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-700">₹{Number(r.amount).toLocaleString('en-IN')}</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[12px] font-semibold text-green-700">
                      <BadgeCheck size={13} /> Reserved
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty text="You have not reserved anything yet. Reserve an idea you want to see made." />
          )}
        </div>

        {/* Reactions */}
        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-navy">Ideas you reacted to</h2>

          {reactions.length > 0 ? (
            <ul className="mt-4 divide-y divide-gray-100">
              {reactions.map((r) => (
                <li key={r.productId} className="flex items-center gap-4 py-4">
                  <Thumb src={r.imageUrl} />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/product/${r.productId}`}
                      className="font-semibold text-navy [overflow-wrap:anywhere] hover:text-brand"
                    >
                      {r.productName}
                    </Link>
                    <p className="mt-0.5 text-[13px] text-gray-500">₹{r.price}</p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    {r.interested && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-700">
                        <Heart size={12} /> Interested
                      </span>
                    )}
                    {r.wouldBuy && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
                        <ThumbsUp size={12} /> Would buy
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty text="You have not reacted to any idea yet. Tap I'm Interested on ideas you like." />
          )}
        </div>
      </div>
    </section>
  )
}