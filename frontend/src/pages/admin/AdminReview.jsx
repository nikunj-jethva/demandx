import { useEffect, useState } from 'react'
import { Check, X, Loader2, AlertCircle, ImageOff, ShieldCheck, Inbox } from 'lucide-react'
import { fetchAdminProducts, approveProduct, rejectProduct } from '../../services/adminService'

const tabs = [
  { label: 'Pending approval', status: 'PENDING_APPROVAL' },
  { label: 'Live', status: 'LIVE' },
  { label: 'Rejected', status: 'REJECTED' },
]

function Detail({ label, value }) {
  if (!value) return null
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-0.5 text-[14px] leading-relaxed text-navy [overflow-wrap:anywhere]">{value}</dd>
    </div>
  )
}

function ReviewCard({ product, canReview, onDone }) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const image = product.imageUrls?.[0]
  const margin = product.price - product.costPerUnit
  const marginPct = product.price > 0 ? Math.round((margin / product.price) * 100) : 0

  const fail = (err) => {
    const res = err.response
    if (res?.status === 401 || res?.status === 403) {
      setError('Your session expired or you are not an admin. Please log in again.')
    } else if (res?.status === 409) {
      setError('This idea was already reviewed. Refresh the page.')
    } else {
      setError(res?.data?.errors?.reason || res?.data?.message || 'Something went wrong. Please try again.')
    }
    setBusy('')
  }

  const approve = async () => {
    setError('')
    setBusy('approve')
    try {
      await approveProduct(product.id)
      onDone(product.id)
    } catch (err) {
      fail(err)
    }
  }

  const reject = async () => {
    setError('')
    if (reason.trim().length < 5) {
      setError('Give the founder a reason (at least 5 characters).')
      return
    }
    setBusy('reject')
    try {
      await rejectProduct(product.id, reason.trim())
      onDone(product.id)
    } catch (err) {
      fail(err)
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="grid gap-0 md:grid-cols-12">
        {/* Picture */}
        <div className="relative aspect-video w-full bg-gray-100 md:col-span-4 md:aspect-auto md:min-h-[220px]">
          {image ? (
            <img src={image} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-gray-400">
              <ImageOff size={28} />
              <span className="text-xs">No picture</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="min-w-0 p-6 md:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                {product.category}
              </span>
              <h2 className="mt-3 text-xl font-bold text-navy [overflow-wrap:anywhere]">{product.name}</h2>
              <p className="mt-1 text-[13px] text-gray-500">
                By {product.ownerName} · Submitted{' '}
                {new Date(product.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
            <p className="text-2xl font-extrabold text-brand">₹{product.price}</p>
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-gray-600 [overflow-wrap:anywhere]">
            {product.description}
          </p>

          {/* Money check, so the admin can spot unrealistic numbers */}
          <div className="mt-4 rounded-xl border border-gray-200 bg-slate-50 p-4 text-[14px] text-gray-700">
            Cost per unit <span className="font-semibold text-navy">₹{product.costPerUnit}</span> · Minimum order{' '}
            <span className="font-semibold text-navy">{product.moq}</span> · Margin per unit{' '}
            <span className={`font-semibold ${margin > 0 ? 'text-green-700' : 'text-red-600'}`}>
              ₹{margin} ({marginPct}%)
            </span>
          </div>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <Detail label="Key features" value={product.features?.join(', ')} />
            <Detail label="Who it is for" value={product.audience} />
            <Detail label="Target cities" value={product.locations} />
            <Detail label="Problem it solves" value={product.problem} />
            <Detail label="Shelf life" value={product.shelfLife} />
            <Detail label="FSSAI status" value={product.fssaiStatus} />
            <Detail label="Campaign" value={`${product.durationDays} days, goal of ${product.reservationTarget} reservations`} />
            <Detail label="Expected launch" value={product.launchDate} />
            {product.rejectionReason && <Detail label="Rejection reason" value={product.rejectionReason} />}
          </dl>

          {/* Review buttons */}
          {canReview && (
            <div className="mt-6 border-t border-gray-200 pt-5">
              {!rejecting ? (
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={approve}
                    disabled={busy !== ''}
                    className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
                  >
                    {busy === 'approve' ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                    Approve and go live
                  </button>
                  <button
                    onClick={() => setRejecting(true)}
                    disabled={busy !== ''}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-5 py-2.5 text-[15px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    <X size={16} /> Reject
                  </button>
                </div>
              ) : (
                <div>
                  <label htmlFor={`reason-${product.id}`} className="block text-sm font-semibold text-navy">
                    Why is this idea rejected? The founder will see this.
                  </label>
                  <textarea
                    id={`reason-${product.id}`}
                    rows={3}
                    maxLength={300}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="For example, please add clearer product details and a realistic price."
                    className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                  />
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button
                      onClick={reject}
                      disabled={busy !== ''}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                    >
                      {busy === 'reject' && <Loader2 size={16} className="animate-spin" />}
                      Confirm rejection
                    </button>
                    <button
                      onClick={() => {
                        setRejecting(false)
                        setError('')
                      }}
                      disabled={busy !== ''}
                      className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-[15px] font-semibold text-navy transition hover:border-brand hover:text-brand"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-[13px] text-red-800"
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export default function AdminReview() {
  const [tab, setTab] = useState(tabs[0])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    fetchAdminProducts(tab.status)
      .then(setItems)
      .catch(() => setError('Could not load ideas. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [tab])

  // A reviewed idea leaves the pending list straight away
  const removeItem = (id) => setItems((current) => current.filter((p) => p.id !== id))

  return (
    <section className="bg-slate-50">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <ShieldCheck size={22} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Review ideas</h1>
            <p className="text-[15px] text-gray-600">
              Approve ideas to put them live, or reject them with a reason.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.status}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab.status === t.status
                  ? 'bg-brand text-white'
                  : 'border border-gray-300 bg-white text-gray-700 hover:border-brand hover:text-brand'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="mt-16 flex items-center justify-center gap-3 text-gray-600">
            <Loader2 size={20} className="animate-spin" /> Loading...
          </div>
        )}

        {error && (
          <div role="alert" className="mt-8 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="mt-8 text-[15px] text-gray-600">
              {items.length} {items.length === 1 ? 'idea' : 'ideas'} in "{tab.label}"
            </p>

            {items.length > 0 ? (
              <div className="mt-5 space-y-6">
                {items.map((p) => (
                  <ReviewCard
                    key={p.id}
                    product={p}
                    canReview={tab.status === 'PENDING_APPROVAL'}
                    onDone={removeItem}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                <Inbox size={32} className="text-gray-400" />
                <h3 className="mt-4 text-lg font-bold text-navy">Nothing here</h3>
                <p className="mt-1 text-[15px] text-gray-600">
                  {tab.status === 'PENDING_APPROVAL'
                    ? 'No ideas are waiting for review.'
                    : 'No ideas with this status yet.'}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}