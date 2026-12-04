import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function CallToAction() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="relative overflow-hidden rounded-3xl border border-violet-100 bg-violet-50 px-6 py-16 text-center sm:px-12">
          {/* soft decorative circles */}
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-violet-100" />
          <div className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-violet-100" />

          <div className="relative">
            <h2 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Test demand before you launch.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-gray-600">
              Find out if people will really buy your product before you invest in
              manufacturing, packaging and marketing.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 rounded-lg bg-brand px-7 py-3.5 text-base font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30"
              >
                Start Validating Your Idea
                <ArrowRight
                  size={18}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
              <Link
                to="/explore"
                className="rounded-lg border border-gray-300 bg-white px-7 py-3.5 text-base font-semibold text-navy transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:text-brand"
              >
                Explore Products
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}