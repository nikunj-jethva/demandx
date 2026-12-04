import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const bars = [
  { label: 'Visitors', tag: 'Measured', width: 'w-full', color: 'bg-violet-300' },
  { label: 'Interested', tag: 'Measured', width: 'w-2/3', color: 'bg-violet-400' },
  { label: 'Would buy', tag: 'Self-reported', width: 'w-2/5', color: 'bg-brand' },
  { label: 'Paid reservations', tag: 'Confirmed', width: 'w-[14%]', color: 'bg-green-600' },
]

export default function Hero() {
  return (
    <section className="border-b border-gray-200 bg-slate-50">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-14 px-6 py-20 lg:flex-row">
        {/* Left side: text */}
        <div className="flex-1">
          <span className="inline-block rounded-full bg-violet-100 px-3 py-1.5 text-[13px] font-semibold text-violet-700">
            Product validation for physical products
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl lg:text-[54px]">
            Don't just build an idea. Prove the demand.
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-600">
            Test your product idea with real customers, collect feedback and see real
            buying interest before you spend on manufacturing, packaging and marketing.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3.5 text-base font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30"
            >
              Validate Your Idea
              <ArrowRight
                size={18}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-6 py-3.5 text-base font-semibold text-navy transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-violet-50 hover:text-brand"
            >
              Explore Products
            </Link>
          </div>
        </div>

        {/* Right side: sample demand report card */}
        <div className="w-full flex-1">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xl shadow-navy/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] text-gray-600">Demand report</p>
                <p className="text-lg font-bold text-navy">[Your product name]</p>
              </div>
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
                Sample layout
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {bars.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-[13px] text-gray-600">
                    <span>{b.label}</span>
                    <span>{b.tag}</span>
                  </div>
                  <div className="mt-1.5 h-3 rounded-md bg-gray-100">
                    <div className={`h-3 rounded-md ${b.width} ${b.color}`} />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
              <span className="text-sm text-gray-600">Demand Score</span>
              <span className="text-xl font-extrabold text-navy">[0–100]</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}