import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  PackageOpen,
  Loader2,
  AlertCircle,
  ImageOff,
} from 'lucide-react'
import { fetchMyProducts, deleteProduct } from '../../services/productService'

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

const tabs = ['All', 'Pending approval', 'Approved', 'Live', 'Completed', 'Rejected']

export default function MyProducts() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('All')
  const [query, setQuery] = useState('')

  const [confirmId, setConfirmId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    fetchMyProducts()
      .then((data) =>
        setList(
          data.map((p) => ({
            ...p,
            statusText: statusLabel[p.status] || p.status,
          }))
        )
      )
      .catch(() => setError('Could not load your products. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  const counts = useMemo(() => {
    const c = { All: list.length }
    tabs.slice(1).forEach((t) => {
      c[t] = list.filter((p) => p.statusText === t).length
    })
    return c
  }, [list])

  const shown = list
    .filter((p) => (tab === 'All' ? true : p.statusText === tab))
    .filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))

  const remove = async (id) => {
    setActionError('')
    setDeletingId(id)
    try {
      await deleteProduct(id)
      setList((current) => current.filter((p) => p.id !== id))
    } catch (err) {
      const res = err.response
      if (res?.status === 401 || res?.status === 403) {
        setActionError('Your session expired. Please log in again.')
      } else {
        setActionError(res?.data?.message || 'Could not delete this idea. Please try again.')
      }
    } finally {
      setDeletingId(null)
      setConfirmId(null)
    }
  }

  const iconButton =
    'flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition hover:bg-violet-50 hover:text-brand'

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            My Products
          </h1>
          <p className="mt-1 text-[15px] text-gray-600">
            Manage your product ideas and see where each campaign stands.
          </p>
        </div>
        <Link
          to="/dashboard/new-idea"
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30"
        >
          <Plus size={16} /> New idea
        </Link>
      </div>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === t
                  ? 'bg-brand text-white'
                  : 'border border-gray-300 bg-white text-gray-700 hover:border-brand hover:text-brand'
              }`}
            >
              {t}
              <span
                className={`rounded-full px-1.5 text-xs ${
                  tab === t ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {counts[t]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your products"
            aria-label="Search your products"
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </div>
      </div>

      {loading && (
        <div className="mt-16 flex items-center justify-center gap-3 text-gray-600">
          <Loader2 size={20} className="animate-spin" /> Loading your products...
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

      {actionError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {actionError}
        </div>
      )}

      {!loading && !error && (
        <div className="mt-6 rounded-2xl border border-gray-200 bg-white">
          {shown.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-gray-200 text-[13px] font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-6 py-4">Product</th>
                    <th className="px-4 py-4">Price</th>
                    <th className="px-4 py-4">Reservation goal</th>
                    <th className="px-4 py-4">Submitted</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((p) => {
                    const image = p.imageUrls?.[0]
                    const canEdit = p.status === 'PENDING_APPROVAL' || p.status === 'REJECTED'
                    const hasPaid = (p.reservedCount ?? 0) > 0
                    return (
                      <tr key={p.id} className="border-b border-gray-100 last:border-0">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {image ? (
                              <img
                                src={image}
                                alt=""
                                className="h-11 w-16 shrink-0 rounded-md object-cover"
                              />
                            ) : (
                              <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-400">
                                <ImageOff size={18} />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-navy [overflow-wrap:anywhere]">
                                {p.name}
                              </p>
                              <p className="text-[13px] text-gray-500">{p.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 font-semibold text-navy">₹{p.price}</td>
                        <td className="px-4 py-4 text-gray-700">
                          {p.reservationTarget} reservations
                        </td>
                        <td className="px-4 py-4 text-gray-700">
                          {new Date(p.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyle[p.statusText]}`}
                          >
                            {p.statusText}
                          </span>
                          {p.status === 'REJECTED' && p.rejectionReason && (
                            <p className="mt-2 max-w-[220px] text-[12px] leading-snug text-red-700 [overflow-wrap:anywhere]">
                              Reason: {p.rejectionReason}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {confirmId === p.id ? (
                            <div className="flex items-center justify-end gap-2">
                              <span className="text-[13px] text-gray-600">Delete?</span>
                              <button
                                onClick={() => remove(p.id)}
                                disabled={deletingId === p.id}
                                className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                              >
                                {deletingId === p.id ? 'Deleting...' : 'Yes'}
                              </button>
                              <button
                                onClick={() => setConfirmId(null)}
                                className="rounded-md border border-gray-300 px-3 py-1 text-xs font-semibold text-navy hover:border-brand"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-end gap-1">
                              {p.status === 'LIVE' && (
                                <Link
                                  to={`/product/${p.id}`}
                                  aria-label={`View ${p.name}`}
                                  title="View public page"
                                  className={iconButton}
                                >
                                  <Eye size={18} />
                                </Link>
                              )}

                              {canEdit && (
                                <Link
                                  to={`/dashboard/edit/${p.id}`}
                                  aria-label={`Edit ${p.name}`}
                                  title="Edit idea"
                                  className={iconButton}
                                >
                                  <Pencil size={18} />
                                </Link>
                              )}

                              {hasPaid ? (
                                <span
                                  title="Ideas with paid reservations cannot be deleted"
                                  className="px-2 text-[12px] text-gray-400"
                                >
                                  Has reservations
                                </span>
                              ) : (
                                <button
                                  onClick={() => {
                                    setActionError('')
                                    setConfirmId(p.id)
                                  }}
                                  aria-label={`Delete ${p.name}`}
                                  title="Delete idea"
                                  className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 size={18} />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <PackageOpen size={34} className="text-gray-400" />
              <h3 className="mt-4 text-lg font-bold text-navy">No products here</h3>
              <p className="mt-1 text-[15px] text-gray-600">
                {list.length === 0
                  ? 'You have no ideas yet. Submit your first one to start testing demand.'
                  : 'Nothing matches this tab or search.'}
              </p>
              <Link
                to="/dashboard/new-idea"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
              >
                <Plus size={16} /> Submit an idea
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}