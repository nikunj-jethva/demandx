import { Link } from 'react-router-dom'
import {
  ChevronDown,
  ArrowRight,
  FilePlus2,
  ClipboardCheck,
  Eye,
  ThumbsUp,
  BarChart3,
  Rocket,
} from 'lucide-react'
import ProofLevels from '../components/ProofLevels'
import CallToAction from '../components/CallToAction'

const steps = [
  {
    icon: FilePlus2,
    title: 'Submit your product idea',
    text: 'Add the product name, photos, proposed price, target customers and a reservation goal.',
  },
  {
    icon: ClipboardCheck,
    title: 'DemandX reviews it',
    text: 'Every idea is checked before it goes live, so customers only see real, complete ideas.',
  },
  {
    icon: Eye,
    title: 'Customers discover it',
    text: 'Once approved, your idea appears on Explore Ideas and starts collecting reactions.',
  },
  {
    icon: ThumbsUp,
    title: 'Customers react',
    text: 'People say they are interested, say they would buy, leave feedback, or reserve early.',
  },
  {
    icon: BarChart3,
    title: 'You analyze the demand',
    text: 'Your dashboard shows views, interest, stated intent and paid reservations separately.',
  },
  {
    icon: Rocket,
    title: 'You decide whether to launch',
    text: 'Go ahead, change the price or the product, or stop before spending on manufacturing.',
  },
]

const faqs = [
  {
    q: 'What counts as real demand?',
    a: 'Only paid reservations are treated as confirmed demand. Interest and "would buy" answers are shown too, but always separately, because people often say yes without paying.',
  },
  {
    q: 'Can one person vote many times?',
    a: 'No. Each account can react to a product once, so the numbers are not inflated by repeat clicks.',
  },
  {
    q: 'Which products can be tested?',
    a: 'Physical products, starting with food and beverages, fashion and clothing, and beauty and cosmetics.',
  },
  {
    q: 'Do I need to manufacture the product first?',
    a: 'No. That is the point of DemandX. You test demand with photos, a description and a price before you invest in production.',
  },
]

export default function HowItWorksPage() {
  return (
    <>
      {/* Header */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-slate-50">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-100" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-violet-100/70" />

        <div className="relative mx-auto max-w-4xl px-6 py-20 text-center">
          <span className="inline-block rounded-full bg-violet-100 px-3.5 py-1.5 text-[13px] font-semibold text-violet-700">
            How it works
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl lg:text-6xl">
            From idea to <span className="text-brand">launch decision</span>, backed by real customers
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-600">
            DemandX shows you what people actually do, not just what they say, so you can decide
            with confidence before you spend on manufacturing and marketing.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3.5 text-base font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30"
            >
              Validate Your Idea
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/explore"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3.5 text-base font-semibold text-navy transition duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-violet-50 hover:text-brand"
            >
              Explore Products
            </Link>
          </div>
        </div>
      </section>

      {/* Six steps */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[13px] font-bold uppercase tracking-widest text-brand">
              The process
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Six steps, one clear answer
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Simple for entrepreneurs, easy for customers.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-7 transition duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl hover:shadow-navy/5"
              >
                {/* big faded step number */}
                <span className="pointer-events-none absolute -right-2 -top-4 select-none text-[88px] font-extrabold leading-none text-violet-50 transition-colors group-hover:text-violet-100">
                  {String(i + 1).padStart(2, '0')}
                </span>

                <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white shadow-md shadow-brand/20">
                  <Icon size={22} />
                </span>

                <p className="relative mt-6 text-xs font-bold uppercase tracking-widest text-violet-700">
                  Step {i + 1}
                </p>
                <h3 className="relative mt-1.5 text-xl font-bold text-navy">{title}</h3>
                <p className="relative mt-2.5 text-[15px] leading-relaxed text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProofLevels />

      {/* FAQ */}
      <section className="border-t border-gray-200 bg-slate-50">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <h2 className="text-3xl font-extrabold tracking-tight text-navy">
            Frequently asked questions
          </h2>
          <div className="mt-8 space-y-3">
            {faqs.map((f) => (
              <details
                key={f.q}
                className="group rounded-xl border border-gray-200 bg-white px-5 py-4"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold text-navy">
                  {f.q}
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-gray-500 transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-gray-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  )
}