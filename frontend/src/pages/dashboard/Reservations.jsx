import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, AlertCircle, ShoppingBag, IndianRupee, Package, Inbox } from 'lucide-react'
import { fetchOwnerReservations } from '../../services/reservationService'

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '-'

export default function Reservations() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOwnerReservations()
      .then(setItems)
      .catch(() => setError('Could not load reservations. Check that the backend is running.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin" /> Loading reservations...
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

  const totalValue = items.reduce((sum, r) => sum + r.amount, 0)
  const productCount = new Set(items.map((r) => r.productId)).size

  const cards = [
    { label: 'Paid reservations', value: items.length, icon: ShoppingBag },
    {
      label: 'Total reserved value',
      value: `₹${totalValue.toLocaleString('en-IN')}`,
      icon: IndianRupee,
    },
    { label: 'Products with reservations', value: productCount, icon: Package },
  ]

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Reservations</h1>
      <p className="mt-1 text-[15px] text-gray-600">
        Customers who paid to reserve your products. This is your strongest proof of demand.
      </p>

      <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-[14px] text-amber-800">
        Demo mode: these payments were made in Razorpay test mode, so no real money was charged.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-gray-200 bg-white p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <Icon size={20} />
            </span>
            <p className="mt-4 text-3xl font-extrabold tracking-tight text-navy">{value}</p>
            <p className="mt-1 text-[15px] text-gray-600">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-bold text-navy">All paid reservations</h2>

        {items.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-gray-200 text-[13px] font-semibold uppercase tracking-wide text-gray-500">
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Product</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3">Paid on</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id} className="border-b border-gray-100 last:border-0">
                    <td className="py-4 pr-4 font-semibold text-navy [overflow-wrap:anywhere]">
                      {r.customerName}
                    </td>
                    <td className="py-4 pr-4 text-gray-700 [overflow-wrap:anywhere]">
                      {r.productName}
                    </td>
                    <td className="py-4 pr-4 font-semibold text-green-700">
                      ₹{r.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 text-gray-600">{formatDateTime(r.paidAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <Inbox size={32} className="text-gray-400" />
            <p className="mt-3 text-[15px] text-gray-600">
              No paid reservations yet. Once customers reserve your live products, they appear here.
            </p>
            <Link
              to="/dashboard/products"
              className="mt-5 text-sm font-semibold text-brand hover:underline"
            >
              View my products
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}