import { Link } from 'react-router-dom'
import { ImageOff } from 'lucide-react'
import DemandScoreBadge from './DemandScoreBadge'

export default function ProductCard({ product }) {
  const image = product.imageUrls?.[0]

  const reserved = product.reservedCount ?? 0
  const goal = product.reservationTarget || 1
  const pct = Math.min(100, Math.round((reserved / goal) * 100))

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/10">
      <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
        {image ? (
          <img src={image} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400">
            <ImageOff size={28} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
            {product.category}
          </span>
          <span className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700">
            Live
          </span>
        </div>

        <div className="mt-4 flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-lg font-bold leading-snug text-navy [overflow-wrap:anywhere]">
            {product.name}
          </h3>
          <span className="shrink-0 text-lg font-extrabold text-brand">₹{product.price}</span>
        </div>

        <p className="mt-2 text-[13px] text-gray-600 [overflow-wrap:anywhere]">
          By {product.brandName || product.ownerName}
        </p>

        <div className="mt-3">
          <DemandScoreBadge score={product.demandScore ?? 0} early={product.earlySignal} />
        </div>

        <div className="mt-4 h-2 rounded-full bg-gray-100">
          <div className="h-2 rounded-full bg-brand" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[13px] text-gray-600">
          <span>
            {reserved} of {product.reservationTarget} reservations
          </span>
          <span className="font-semibold text-navy">{pct}%</span>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="mt-5 block rounded-lg border border-gray-300 py-2.5 text-center text-sm font-semibold text-navy transition hover:border-brand hover:bg-violet-50 hover:text-brand"
        >
          View Details
        </Link>
      </div>
    </div>
  )
}