import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Loader2,
  AlertCircle,
  MessageSquare,
  ExternalLink,
  CornerDownRight,
  Reply,
  Pencil,
  Trash2,
} from 'lucide-react'
import { fetchFeedbackFeed } from '../../services/analyticsService'
import { replyToFeedback, deleteReply } from '../../services/reactionService'

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function FeedbackItem({ item, onChange }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(item.replyText || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const fail = (err) => {
    const res = err.response
    if (res?.status === 401 || res?.status === 403) {
      setError('Your session expired. Please log in again.')
    } else {
      setError(res?.data?.errors?.text || res?.data?.message || 'Something went wrong. Please try again.')
    }
  }

  const save = async () => {
    setError('')
    if (text.trim().length < 3) {
      setError('Use at least 3 characters.')
      return
    }
    setBusy(true)
    try {
      const saved = await replyToFeedback(item.id, text.trim())
      onChange(item.id, saved)
      setEditing(false)
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setError('')
    setBusy(true)
    try {
      const saved = await deleteReply(item.id)
      onChange(item.id, saved)
      setText('')
      setEditing(false)
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
            {item.name?.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="text-[15px] font-bold text-navy">{item.name}</p>
            <p className="text-xs text-gray-500">{formatDate(item.createdAt)}</p>
          </div>
        </div>
        <Link
          to={`/product/${item.productId}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-100"
        >
          {item.productName}
          <ExternalLink size={12} />
        </Link>
      </div>

      <p className="mt-3 text-[15px] leading-relaxed text-gray-700">{item.text}</p>

      {/* Existing reply */}
      {item.replyText && !editing && (
        <div className="mt-4 flex gap-2 rounded-lg border border-violet-100 bg-violet-50/60 p-3">
          <CornerDownRight size={16} className="mt-0.5 shrink-0 text-violet-600" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-violet-800">
              Your reply
              {item.repliedAt && (
                <span className="ml-2 font-normal text-violet-600">{formatDate(item.repliedAt)}</span>
              )}
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-gray-700">{item.replyText}</p>
            <div className="mt-2 flex gap-4">
              <button
                onClick={() => {
                  setText(item.replyText)
                  setEditing(true)
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
              >
                <Pencil size={12} /> Edit
              </button>
              <button
                onClick={remove}
                disabled={busy}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline disabled:opacity-60"
              >
                <Trash2 size={12} /> Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reply button */}
      {!item.replyText && !editing && (
        <button
          onClick={() => setEditing(true)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-navy transition hover:border-brand hover:bg-violet-50 hover:text-brand"
        >
          <Reply size={15} /> Reply
        </button>
      )}

      {/* Reply box */}
      {editing && (
        <div className="mt-4">
          <textarea
            rows={3}
            maxLength={500}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Thank the customer, answer their question, or explain what you will change."
            aria-label="Your reply"
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              onClick={save}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-violet-700 disabled:opacity-70"
            >
              {busy && <Loader2 size={16} className="animate-spin" />}
              {item.replyText ? 'Save reply' : 'Post reply'}
            </button>
            <button
              onClick={() => {
                setEditing(false)
                setError('')
                setText(item.replyText || '')
              }}
              disabled={busy}
              className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-[15px] font-semibold text-navy transition hover:border-brand hover:text-brand"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-[13px] font-medium text-red-600">
          {error}
        </p>
      )}
    </li>
  )
}

export default function CustomerFeedback() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [productId, setProductId] = useState('all')
  const [view, setView] = useState('all')

  useEffect(() => {
    fetchFeedbackFeed()
      .then(setItems)
      .catch(() => setError('Could not load feedback. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  const products = useMemo(() => {
    const seen = new Map()
    items.forEach((i) => seen.set(i.productId, i.productName))
    return Array.from(seen, ([id, name]) => ({ id, name }))
  }, [items])

  // Update one comment after a reply is saved or removed
  const patchItem = (id, patch) =>
    setItems((current) => current.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  const unreplied = items.filter((i) => !i.replyText).length

  const shown = items
    .filter((i) => (productId === 'all' ? true : i.productId === productId))
    .filter((i) => (view === 'all' ? true : !i.replyText))

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Customer Feedback
          </h1>
          <p className="mt-1 text-[15px] text-gray-600">
            What customers say about your ideas. Reply so they know you are listening.
          </p>
        </div>

        {products.length > 1 && (
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            aria-label="Filter by product"
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
          >
            <option value="all">All products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {!loading && !error && items.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { key: 'all', label: `All (${items.length})` },
            { key: 'unreplied', label: `Needs reply (${unreplied})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setView(t.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                view === t.key
                  ? 'bg-brand text-white'
                  : 'border border-gray-300 bg-white text-gray-700 hover:border-brand hover:text-brand'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="mt-16 flex items-center justify-center gap-3 text-gray-600">
          <Loader2 size={20} className="animate-spin" /> Loading feedback...
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-8 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {shown.length > 0 ? (
            <ul className="mt-6 space-y-4">
              {shown.map((f) => (
                <FeedbackItem key={f.id} item={f} onChange={patchItem} />
              ))}
            </ul>
          ) : (
            <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <MessageSquare size={32} className="text-gray-400" />
              <h3 className="mt-4 text-lg font-bold text-navy">
                {items.length === 0 ? 'No feedback yet' : 'Nothing to show here'}
              </h3>
              <p className="mt-1 max-w-md text-[15px] text-gray-600">
                {items.length === 0
                  ? "Comments appear here once customers leave them on your live ideas. Ideas that are still waiting for approval can't get feedback yet."
                  : 'You have replied to every comment in this view.'}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}