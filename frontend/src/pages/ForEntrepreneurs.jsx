import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ShieldCheck,
  Users,
  Tag,
  BarChart3,
  MapPin,
  Gauge,
  MessageSquare,
  Wallet,
} from 'lucide-react'
import CallToAction from '../components/CallToAction'

const reasons = [
  {
    icon: ShieldCheck,
    title: 'Avoid expensive mistakes',
    text: 'Find out if people want your product before you pay for manufacturing, packaging and marketing.',
  },
  {
    icon: Users,
    title: 'Meet real customers early',
    text: 'Get feedback and reservations from people who actually want what you are making.',
  },
  {
    icon: Tag,
    title: 'Price with evidence',
    text: 'See how people react to your price instead of guessing what they will pay.',
  },
]

const features = [
  {
    icon: BarChart3,
    title: 'Demand analytics',
    text: 'Views, interest, stated intent and reservations in one dashboard, with measured data kept apart from estimates.',
  },
  {
    icon: Wallet,
    title: 'Reservation tracking',
    text: 'Set a reservation goal and watch progress toward it as paid reservations come in.',
  },
  {
    icon: MessageSquare,
    title: 'Customer feedback',
    text: 'Read comments and suggestions from real people, product by product.',
  },
  {
    icon: Gauge,
    title: 'Demand Score',
    text: 'One clear score that weighs paid reservations far more than likes.',
    tag: 'Planned',
  },
  {
    icon: Tag,
    title: 'Price testing',
    text: 'Compare how customers respond to different proposed prices.',
    tag: 'Planned',
  },
  {
    icon: MapPin,
    title: 'Location-based demand',
    text: 'See which cities show the most interest so you know where to launch first.',
    tag: 'Planned',
  },
]

export default function ForEntrepreneurs() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-gray-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <span className="inline-block rounded-full bg-violet-100 px-3 py-1.5 text-[13px] font-semibold text-violet-700">
            For entrepreneurs
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl">
            Know if your product will sell, before you make it.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gray-600">
            Put your idea in front of real customers, collect feedback and reservations, and make a
            launch decision based on evidence.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3.5 text-base font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30"
            >
              Start Validating Your Idea
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/how-it-works"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3.5 text-base font-semibold text-navy transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-violet-50 hover:text-brand"
            >
              See How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* Why validate */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <h2 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Why test demand first
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {reasons.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl border border-gray-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg hover:shadow-navy/5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-navy">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-gray-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <h2 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            What you get
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-gray-600">
            Tools to understand demand, with honest labels for what is measured and what is still on
            the way.
          </p>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text, tag }) => (
              <div key={title} className="rounded-2xl border border-gray-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                    <Icon size={22} />
                  </span>
                  {tag && (
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                      {tag}
                    </span>
                  )}
                </div>
                <h3 className="mt-5 text-lg font-bold text-navy">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  )
}