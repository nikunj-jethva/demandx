import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, AlertCircle, Tags, ImageOff, Trophy } from 'lucide-react'
import { fetchPriceResults } from '../../services/priceService'

const statusLabel = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending approval',
  APPROVED: 'Approved',
  LIVE: 'Live',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
}

const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`

// Fewer votes than this is too little to rely on
const MIN_VOTES = 10

export default function PriceTesting() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPriceResults()
      .then(setRows)
      .catch(() => setError('Could not load price results. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin" /> Loading price results...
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

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Price Testing</h1>
      <p className="mt-1 text-[15px] text-gray-600">
        See which price customers say they would pay. Only you can see these votes.
      </p>

      <p className="mt-6 rounded-lg border border-violet-200 bg-violet-50 p-3.5 text-[14px] text-violet-800">
        Price votes are stated preferences, not payments. They show a direction, not proof. Paid
        reservations are still the strongest signal.
      </p>

      {rows.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <Tags size={34} className="text-gray-400" />
          <h3 className="mt-4 text-lg font-bold text-navy">No price tests yet</h3>
          <p className="mt-1 max-w-md text-[15px] text-gray-600">
            When you submit an idea, add 2 or 3 prices in the Product details step. Customers can
            then vote on the price they would pay.
          </p>
          <Link
            to="/dashboard/new-idea"
            className="mt-6 text-sm font-semibold text-brand hover:underline"
          >
            Submit an idea
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {rows.map((r) => {
            const maxVotes = Math.max(...r.options.map((o) => o.votes), 1)
            const tooFew = r.totalVotes < MIN_VOTES
            return (
              <div key={r.productId} className="rounded-2xl border border-gray-200 bg-white p-6">
                <div className="flex items-center gap-4">
                  {r.imageUrl ? (
                    <img src={r.imageUrl} alt="" className="h-14 w-20 shrink-0 rounded-md object-cover" />
                  ) : (
                    <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-400">
                      <ImageOff size={18} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold text-navy [overflow-wrap:anywhere]">
                      {r.productName}
                    </h2>
                    <p className="text-[13px] text-gray-500">
                      Current price {money(r.currentPrice)} · {statusLabel[r.status] || r.status}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-extrabold text-navy">{r.totalVotes}</p>
                    <p className="text-[13px] text-gray-500">{r.totalVotes === 1 ? 'vote' : 'votes'}</p>
                  </div>
                </div>

                <ul className="mt-5 space-y-4">
                  {r.options.map((o) => {
                    const isLeader = r.leadingPrice !== null && o.price === r.leadingPrice
                    return (
                      <li key={o.price}>
                        <div className="flex items-center justify-between text-[15px]">
                          <span className="flex items-center gap-2 font-semibold text-navy">
                            {money(o.price)}
                            {isLeader && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                                <Trophy size={12} /> Leading
                              </span>
                            )}
                          </span>
                          <span className="text-gray-600">
                            {o.votes} {o.votes === 1 ? 'vote' : 'votes'} · {o.percent}%
                          </span>
                        </div>
                        <div className="mt-2 h-2.5 rounded-full bg-gray-100">
                          <div
                            className={`h-2.5 rounded-full ${isLeader ? 'bg-green-600' : 'bg-brand'}`}
                            style={{ width: `${(o.votes / maxVotes) * 100}%` }}
                          />
                        </div>
                      </li>
                    )
                  })}
                </ul>

                <p className="mt-5 text-[13px] leading-relaxed text-gray-600">
                  {r.totalVotes === 0
                    ? r.status === 'LIVE'
                      ? 'No votes yet. Customers can vote on the idea page.'
                      : 'Customers can vote once this idea is live.'
                    : tooFew
                      ? `Early signal: with fewer than ${MIN_VOTES} votes, treat this as a hint, not a result.`
                      : r.leadingPrice === null
                        ? 'The top prices are tied, so there is no clear favourite yet.'
                        : r.leadingPrice === r.currentPrice
                          ? `Customers favour your current price of ${money(r.currentPrice)}.`
                          : `Customers lean toward ${money(r.leadingPrice)}, while your current price is ${money(r.currentPrice)}.`}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}