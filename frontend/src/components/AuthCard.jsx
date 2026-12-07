import { TrendingUp } from 'lucide-react'

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <section className="bg-slate-50">
      <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-7xl items-center justify-center px-6 py-14">
        <div className="w-full max-w-md">
          <div className="mb-6 flex justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white">
              <TrendingUp size={26} />
            </span>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-xl shadow-navy/5">
            <h1 className="text-center text-2xl font-extrabold tracking-tight text-navy">{title}</h1>
            {subtitle && (
              <p className="mt-2 text-center text-[15px] leading-relaxed text-gray-600">{subtitle}</p>
            )}
            <div className="mt-7">{children}</div>
          </div>

          {footer && <p className="mt-6 text-center text-[15px] text-gray-600">{footer}</p>}
        </div>
      </div>
    </section>
  )
}