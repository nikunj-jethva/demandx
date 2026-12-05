import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Heart,
  ThumbsUp,
  ShoppingBag,
  Share2,
  Check,
  MapPin,
  CalendarClock,
  Users,
  Loader2,
  ImageOff,
  Send,
  AlertCircle,
  Trash2,
  CornerDownRight,
  BadgeCheck,
} from 'lucide-react'
import { fetchProduct } from '../services/productService'
import {
  fetchStats,
  fetchMine,
  addReaction,
  removeReaction,
  fetchFeedback,
  postFeedback,
  deleteFeedback,
} from '../services/reactionService'
import {
  fetchPaidCount,
  fetchMyReservation,
  createReservationOrder,
  verifyReservation,
} from '../services/reservationService'
import { fetchMyPriceVote, castPriceVote, removePriceVote } from '../services/priceService'
import { useAuth } from '../context/AuthContext'
import { demandScoreParts, WEIGHTS } from '../utils/demandScore'
import CityPrompt from '../components/CityPrompt'

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

const samePrice = (a, b) => a != null && b != null && Math.abs(a - b) < 0.005

export default function ProductDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [stats, setStats] = useState({ interested: 0, wouldBuy: 0, feedback: 0 })
  const [comments, setComments] = useState([])
  const [mine, setMine] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')

  const [busy, setBusy] = useState(null)
  const [actionError, setActionError] = useState('')
  const [text, setText] = useState('')
  const [posting, setPosting] = useState(false)
  const [feedbackError, setFeedbackError] = useState('')
  const [confirmId, setConfirmId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [copied, setCopied] = useState(false)

  // Paid reservations
  const [paidCount, setPaidCount] = useState(0)
  const [reserved, setReserved] = useState(false)
  const [reserving, setReserving] = useState(false)
  const [reserveError, setReserveError] = useState('')

  // Price test: the price this person voted for (null if none)
  const [priceVote, setPriceVote] = useState(null)
  const [pricing, setPricing] = useState(null)
  const [priceError, setPriceError] = useState('')

  // Load the product and the counts
  useEffect(() => {
    setLoading(true)
    setNotFound(false)
    setError('')
    Promise.all([fetchProduct(id), fetchStats(id)])
      .then(([p, s]) => {
        setProduct(p)
        setStats(s)
      })
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true)
        else setError('Could not load this product. Check that the backend is running.')
      })
      .finally(() => setLoading(false))
  }, [id])

  // Load the real paid reservation count
  useEffect(() => {
    fetchPaidCount(id)
      .then(setPaidCount)
      .catch(() => setPaidCount(0))
  }, [id])

  // Load the comments. Reload when the user logs in or out, so Delete buttons are right.
  useEffect(() => {
    fetchFeedback(id)
      .then(setComments)
      .catch(() => setComments([]))
  }, [id, user])

  // Load which reactions this user already made
  useEffect(() => {
    if (!user) {
      setMine([])
      return
    }
    fetchMine(id)
      .then(setMine)
      .catch(() => setMine([]))
  }, [id, user])

  // Has this user already paid for this product?
  useEffect(() => {
    if (!user) {
      setReserved(false)
      return
    }
    fetchMyReservation(id)
      .then(setReserved)
      .catch(() => setReserved(false))
  }, [id, user])

  // Which price did this user vote for?
  useEffect(() => {
    if (!user) {
      setPriceVote(null)
      return
    }
    fetchMyPriceVote(id)
      .then(setPriceVote)
      .catch(() => setPriceVote(null))
  }, [id, user])

  const toggle = async (type) => {
    if (!user) {
      navigate('/login')
      return
    }
    setActionError('')
    setBusy(type)
    try {
      if (mine.includes(type)) await removeReaction(id, type)
      else await addReaction(id, type)
      const [s, m] = await Promise.all([fetchStats(id), fetchMine(id)])
      setStats(s)
      setMine(m)
    } catch (err) {
      const res = err.response
      if (res?.status === 401) setActionError('Your session expired. Please log in again.')
      else setActionError(res?.data?.message || 'Could not save. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  // Vote for a price. Tapping your chosen price again removes the vote.
  const choosePrice = async (option) => {
    if (!user) {
      navigate('/login')
      return
    }
    setPriceError('')
    setPricing(option)
    try {
      if (samePrice(priceVote, option)) {
        await removePriceVote(id)
        setPriceVote(null)
      } else {
        await castPriceVote(id, option)
        setPriceVote(option)
      }
    } catch (err) {
      const res = err.response
      if (res?.status === 401) setPriceError('Your session expired. Please log in again.')
      else setPriceError(res?.data?.message || 'Could not save your vote. Please try again.')
    } finally {
      setPricing(null)
    }
  }

  const reserve = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    if (!window.Razorpay) {
      setReserveError('The payment window could not load. Check your internet and refresh the page.')
      return
    }
    setReserveError('')
    setReserving(true)

    let order
    try {
      order = await createReservationOrder(id)
    } catch (err) {
      const res = err.response
      if (res?.status === 401) setReserveError('Your session expired. Please log in again.')
      else if (res?.status === 409) setReserveError('You have already reserved this product.')
      else setReserveError(res?.data?.message || 'Could not start the payment. Please try again.')
      setReserving(false)
      return
    }

    const checkout = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: 'DemandX',
      description: `Reservation for ${order.productName}`,
      theme: { color: '#7C3AED' },
      handler: async (response) => {
        try {
          await verifyReservation(
            response.razorpay_order_id,
            response.razorpay_payment_id,
            response.razorpay_signature
          )
          setReserved(true)
          setPaidCount(await fetchPaidCount(id))
        } catch (err) {
          setReserveError(
            err.response?.data?.message || 'Payment could not be verified. Please contact support.'
          )
        } finally {
          setReserving(false)
        }
      },
      modal: {
        ondismiss: () => setReserving(false),
      },
    })

    checkout.on('payment.failed', () => {
      setReserveError('The payment failed. You were not charged. Please try again.')
      setReserving(false)
    })

    checkout.open()
  }

  const submitFeedback = async (e) => {
    e.preventDefault()
    setFeedbackError('')
    if (text.trim().length < 3) {
      setFeedbackError('Use at least 3 characters.')
      return
    }
    setPosting(true)
    try {
      const created = await postFeedback(id, text.trim())
      setComments([created, ...comments])
      setStats({ ...stats, feedback: stats.feedback + 1 })
      setText('')
    } catch (err) {
      const res = err.response
      if (res?.status === 401) setFeedbackError('Your session expired. Please log in again.')
      else
        setFeedbackError(
          res?.data?.errors?.text || res?.data?.message || 'Could not post. Please try again.'
        )
    } finally {
      setPosting(false)
    }
  }

  const removeComment = async (commentId) => {
    setFeedbackError('')
    setDeletingId(commentId)
    try {
      await deleteFeedback(commentId)
      setComments((current) => current.filter((c) => c.id !== commentId))
      setStats((s) => ({ ...s, feedback: Math.max(0, s.feedback - 1) }))
    } catch (err) {
      const res = err.response
      if (res?.status === 401) setFeedbackError('Your session expired. Please log in again.')
      else setFeedbackError(res?.data?.message || 'Could not delete. Please try again.')
    } finally {
      setDeletingId(null)
      setConfirmId(null)
    }
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard not available */
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin" /> Loading...
      </div>
    )
  }

  if (notFound || error || !product) {
    return (
      <section className="bg-slate-50">
        <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-6 text-center">
          <h1 className="text-3xl font-extrabold text-navy">
            {notFound ? 'Product not found' : 'Something went wrong'}
          </h1>
          {error && <p className="mt-2 text-gray-600">{error}</p>}
          <Link to="/explore" className="mt-6 font-semibold text-brand hover:underline">
            Back to Explore Ideas
          </Link>
        </div>
      </section>
    )
  }

  const image = product.imageUrls?.[0]
  const isOwner = user && user.id === product.ownerId
  const isInterested = mine.includes('INTEREST')
  const isWouldBuy = mine.includes('WOULD_BUY')
  const priceOptions = product.priceOptions ?? []
  const founderName = product.brandName || product.ownerName
  const hasFounderProfile = Boolean(product.brandName || product.brandAbout || product.brandCity)

  const pct = Math.min(100, Math.round((paidCount / product.reservationTarget) * 100))

  // Demand score, from the live counts on this page
  const score = demandScoreParts(
    paidCount,
    stats.wouldBuy,
    stats.interested,
    product.reservationTarget
  )
  const scoreRows = [
    { label: 'Paid reservations', points: score.paid, max: WEIGHTS.paid, dot: 'bg-green-600' },
    { label: 'Would buy (stated)', points: score.wouldBuy, max: WEIGHTS.wouldBuy, dot: 'bg-brand' },
    { label: 'Interested', points: score.interested, max: WEIGHTS.interested, dot: 'bg-gray-400' },
  ]

  const actionBase =
    'flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-[15px] font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60'
  const actionOff =
    'border border-gray-300 bg-white text-navy hover:-translate-y-0.5 hover:border-brand hover:bg-violet-50 hover:text-brand'
  const actionOn = 'border border-violet-200 bg-violet-50 text-violet-700'

  // Lets very long words wrap instead of running off the page
  const wrap = '[overflow-wrap:anywhere]'

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-gray-600 hover:text-brand"
        >
          <ArrowLeft size={16} /> Back to Explore Ideas
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          {/* LEFT: product info */}
          <div className="min-w-0 lg:col-span-7">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
              {image ? (
                <img src={image} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                  <ImageOff size={36} />
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                {product.category}
              </span>
              <span className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700">
                Live campaign
              </span>
            </div>

            <h1 className={`mt-4 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl ${wrap}`}>
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] text-gray-600">
              <span className={`inline-flex items-center gap-1.5 ${wrap}`}>
                <Users size={16} className="shrink-0" /> By {founderName}
              </span>
              <span className={`inline-flex items-center gap-1.5 ${wrap}`}>
                <MapPin size={16} className="shrink-0" /> {product.locations}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock size={16} /> {product.durationDays}-day campaign
              </span>
            </div>

            <h2 className="mt-10 text-xl font-bold text-navy">About this product</h2>
            <p className={`mt-3 text-[16px] leading-relaxed text-gray-600 ${wrap}`}>{product.description}</p>

            <h2 className="mt-10 text-xl font-bold text-navy">Key features</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {product.features?.map((f) => (
                <li key={f} className="flex min-w-0 items-start gap-2.5 text-[15px] text-gray-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                    <Check size={13} />
                  </span>
                  <span className={`min-w-0 ${wrap}`}>{f}</span>
                </li>
              ))}
            </ul>

            <h2 className="mt-10 text-xl font-bold text-navy">Who it is for</h2>
            <p className={`mt-3 text-[16px] leading-relaxed text-gray-600 ${wrap}`}>{product.audience}</p>

            <h2 className="mt-10 text-xl font-bold text-navy">The problem it solves</h2>
            <p className={`mt-3 text-[16px] leading-relaxed text-gray-600 ${wrap}`}>{product.problem}</p>

            {/* About the founder: only when they filled in a business profile */}
            {hasFounderProfile && (
              <>
                <h2 className="mt-10 text-xl font-bold text-navy">About the founder</h2>
                <div className="mt-3 rounded-xl border border-gray-200 bg-slate-50 p-5">
                  <p className={`font-semibold text-navy ${wrap}`}>{founderName}</p>
                  {product.brandCity && (
                    <p className={`mt-1 inline-flex items-center gap-1.5 text-[13px] text-gray-500 ${wrap}`}>
                      <MapPin size={14} className="shrink-0" /> Based in {product.brandCity}
                    </p>
                  )}
                  {product.brandAbout && (
                    <p className={`mt-3 whitespace-pre-line text-[15px] leading-relaxed text-gray-600 ${wrap}`}>
                      {product.brandAbout}
                    </p>
                  )}
                </div>
              </>
            )}

            {/* Feedback */}
            {product.allowFeedback && (
              <>
                <h2 className="mt-12 text-xl font-bold text-navy">
                  Feedback and suggestions ({stats.feedback})
                </h2>

                {user ? (
                  <form onSubmit={submitFeedback} className="mt-4">
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        maxLength={500}
                        placeholder="What do you think? How could this be better?"
                        aria-label="Your feedback"
                        className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                      />
                      <button
                        type="submit"
                        disabled={posting}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-[15px] font-semibold text-white transition hover:bg-violet-700 disabled:opacity-70"
                      >
                        {posting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                        Post
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="mt-4 rounded-xl border border-dashed border-gray-300 bg-slate-50 p-4 text-[15px] text-gray-600">
                    <Link to="/login" className="font-semibold text-brand hover:underline">
                      Log in
                    </Link>{' '}
                    to leave feedback.
                  </p>
                )}

                {feedbackError && (
                  <p className="mt-2 text-[13px] font-medium text-red-600">{feedbackError}</p>
                )}

                {comments.length > 0 ? (
                  <ul className="mt-6 space-y-4">
                    {comments.map((c) => (
                      <li key={c.id} className="rounded-xl border border-gray-200 bg-slate-50 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className={`text-sm font-bold text-navy ${wrap}`}>{c.name}</p>
                            <p className="text-xs text-gray-500">{formatDate(c.createdAt)}</p>
                          </div>

                          {c.canDelete &&
                            (confirmId === c.id ? (
                              <div className="flex items-center gap-2">
                                <span className="text-[13px] text-gray-600">Delete?</span>
                                <button
                                  onClick={() => removeComment(c.id)}
                                  disabled={deletingId === c.id}
                                  className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                                >
                                  {deletingId === c.id ? 'Deleting...' : 'Yes'}
                                </button>
                                <button
                                  onClick={() => setConfirmId(null)}
                                  className="rounded-md border border-gray-300 px-3 py-1 text-xs font-semibold text-navy hover:border-brand"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setConfirmId(c.id)}
                                aria-label="Delete comment"
                                title="Delete comment"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={16} />
                              </button>
                            ))}
                        </div>

                        <p className={`mt-2 text-[15px] leading-relaxed text-gray-700 ${wrap}`}>{c.text}</p>

                        {c.replyText && (
                          <div className="mt-3 flex gap-2 rounded-lg border border-violet-100 bg-violet-50/60 p-3">
                            <CornerDownRight size={16} className="mt-0.5 shrink-0 text-violet-600" />
                            <div className="min-w-0">
                              <p className="text-[13px] font-bold text-violet-800">
                                Reply from {founderName}
                                {c.repliedAt && (
                                  <span className="ml-2 font-normal text-violet-600">
                                    {formatDate(c.repliedAt)}
                                  </span>
                                )}
                              </p>
                              <p className={`mt-1 text-[14px] leading-relaxed text-gray-700 ${wrap}`}>
                                {c.replyText}
                              </p>
                            </div>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-6 text-[15px] text-gray-500">No feedback yet. Be the first.</p>
                )}
              </>
            )}
          </div>

          {/* RIGHT: action card */}
          <aside className="min-w-0 lg:col-span-5">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xl shadow-navy/5 lg:sticky lg:top-24">
              <p className="text-sm text-gray-600">Proposed price</p>
              <p className="mt-1 text-4xl font-extrabold text-brand">₹{product.price}</p>

              <div className="mt-6">
                <div className="h-2.5 rounded-full bg-gray-100">
                  <div className="h-2.5 rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-2 flex justify-between text-[13px] text-gray-600">
                  <span>
                    {paidCount} of {product.reservationTarget} reservations
                  </span>
                  <span className="font-semibold text-navy">{pct}%</span>
                </div>
              </div>

              {/* Demand score */}
              <div className="mt-6 rounded-xl border border-gray-200 bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-navy">Demand score</p>
                    <p className="mt-1 text-3xl font-extrabold leading-none text-navy">
                      {score.total}
                      <span className="text-base font-semibold text-gray-500"> / 100</span>
                    </p>
                  </div>
                  {score.early && (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                      Early signal
                    </span>
                  )}
                </div>

                <div className="mt-3 h-2 rounded-full bg-gray-200">
                  <div
                    className="h-2 rounded-full bg-brand transition-all"
                    style={{ width: `${score.total}%` }}
                  />
                </div>

                <ul className="mt-4 space-y-2">
                  {scoreRows.map((r) => (
                    <li key={r.label} className="flex items-center justify-between text-[13px]">
                      <span className="flex items-center gap-2 text-gray-600">
                        <span className={`h-2 w-2 rounded-full ${r.dot}`} /> {r.label}
                      </span>
                      <span className="font-semibold text-navy">
                        {r.points.toFixed(1)} of {r.max}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="mt-3 text-xs leading-relaxed text-gray-500">
                  Each part is compared with the founder's goal of {product.reservationTarget}{' '}
                  reservations. Paid reservations count the most.
                  {score.early && ' With so few signals so far, treat this as an early signal, not proof.'}
                </p>
              </div>

              {/* Three levels of proof, with real counts */}
              <div className="mt-6 space-y-3 border-t border-gray-200 pt-6">
                <div className="flex items-center justify-between text-[15px]">
                  <span className="flex items-center gap-2 text-gray-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-gray-400" /> Interested
                  </span>
                  <span className="font-bold text-navy">{stats.interested}</span>
                </div>
                {product.askWouldBuy && (
                  <div className="flex items-center justify-between text-[15px]">
                    <span className="flex items-center gap-2 text-gray-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-brand" /> Would buy (stated)
                    </span>
                    <span className="font-bold text-navy">{stats.wouldBuy}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[15px]">
                  <span className="flex items-center gap-2 text-gray-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-green-600" /> Paid reservations
                  </span>
                  <span className="font-bold text-navy">{paidCount}</span>
                </div>
                <p className="text-xs text-gray-500">
                  Only paid reservations count as confirmed demand.
                </p>
              </div>

              {/* Price test: shown only when the founder added price options */}
              {priceOptions.length >= 2 && !isOwner && (
                <div className="mt-6 border-t border-gray-200 pt-6">
                  <p className="text-sm font-semibold text-navy">Which price would you pay?</p>
                  <p className="mt-1 text-xs text-gray-500">
                    The founder is testing prices. Tap one to vote, tap it again to remove your vote.
                    Only the founder sees the results.
                  </p>
                  <div className="mt-3 flex gap-2">
                    {priceOptions.map((option) => {
                      const chosen = samePrice(priceVote, option)
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => choosePrice(option)}
                          disabled={pricing !== null}
                          aria-pressed={chosen}
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-[15px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            chosen
                              ? 'border-brand bg-violet-50 text-violet-700'
                              : 'border-gray-300 bg-white text-navy hover:border-brand hover:text-brand'
                          }`}
                        >
                          {pricing !== null && samePrice(pricing, option) ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            chosen && <Check size={15} />
                          )}
                          ₹{option}
                        </button>
                      )
                    })}
                  </div>
                  {priceError && (
                    <p className="mt-2 text-[13px] font-medium text-red-600">{priceError}</p>
                  )}
                </div>
              )}

              {/* The customer's own city, so the founder can see where demand is */}
              {user && !isOwner && (
                <div className="mt-6 border-t border-gray-200 pt-6">
                  <CityPrompt />
                </div>
              )}

              {/* Buttons */}
              <div className="mt-6 space-y-3">
                <button
                  onClick={() => toggle('INTEREST')}
                  disabled={busy !== null || isOwner}
                  className={`${actionBase} ${isInterested ? actionOn : actionOff}`}
                >
                  {busy === 'INTEREST' ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Heart size={18} className={isInterested ? 'fill-violet-600' : ''} />
                  )}
                  {isInterested ? "You're interested" : "I'm Interested"}
                </button>

                {product.askWouldBuy && (
                  <button
                    onClick={() => toggle('WOULD_BUY')}
                    disabled={busy !== null || isOwner}
                    className={`${actionBase} ${isWouldBuy ? actionOn : actionOff}`}
                  >
                    {busy === 'WOULD_BUY' ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <ThumbsUp size={18} className={isWouldBuy ? 'fill-violet-600' : ''} />
                    )}
                    {isWouldBuy ? 'You would buy this' : 'I Would Buy This'}
                  </button>
                )}

                {reserved ? (
                  <div
                    className={`${actionBase} border border-green-200 bg-green-50 text-green-700`}
                  >
                    <BadgeCheck size={18} />
                    You reserved this
                  </div>
                ) : (
                  <button
                    onClick={reserve}
                    disabled={reserving || isOwner}
                    className={`${actionBase} bg-brand text-white hover:-translate-y-0.5 hover:bg-violet-700`}
                  >
                    {reserving ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <ShoppingBag size={18} />
                    )}
                    {reserving ? 'Opening payment...' : `Reserve for ₹${product.price}`}
                  </button>
                )}
                <p className="text-center text-xs text-gray-500">
                  Demo mode: payments use Razorpay test mode, so no real money is charged.
                </p>

                {reserveError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-[13px] text-red-800"
                  >
                    <AlertCircle size={15} className="mt-0.5 shrink-0" />
                    {reserveError}
                  </div>
                )}

                {isOwner && (
                  <p className="rounded-lg bg-violet-50 p-3 text-center text-[13px] text-violet-800">
                    This is your own product, so you can't react to it, vote on its price or reserve
                    it. Reply to comments from Dashboard &gt; Customer Feedback.
                  </p>
                )}

                {!user && (
                  <p className="text-center text-[13px] text-gray-600">
                    <Link to="/login" className="font-semibold text-brand hover:underline">
                      Log in
                    </Link>{' '}
                    to react to or reserve this idea.
                  </p>
                )}

                {actionError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-[13px] text-red-800"
                  >
                    <AlertCircle size={15} className="mt-0.5 shrink-0" />
                    {actionError}
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-gray-200 pt-5">
                <button
                  onClick={handleShare}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 py-2.5 text-sm font-semibold text-navy transition hover:border-brand hover:text-brand"
                >
                  {copied ? <Check size={16} className="text-green-600" /> : <Share2 size={16} />}
                  {copied ? 'Link copied' : 'Share'}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}   