import { Eye, ThumbsUp, BadgeCheck } from 'lucide-react'

const levels = [
  {
    level: 'Level 1',
    title: 'Interested',
    text: 'Low effort, low trust. Shows curiosity only, so it is never counted as demand.',
    icon: Eye,
    box: 'bg-slate-50 border-gray-200',
    tag: 'text-gray-600',
    iconBox: 'bg-gray-200 text-gray-700',
  },
  {
    level: 'Level 2',
    title: 'Would buy',
    text: 'Stated intent at a given price. Useful, but self-reported and not guaranteed.',
    icon: ThumbsUp,
    box: 'bg-violet-50 border-violet-200',
    tag: 'text-violet-700',
    iconBox: 'bg-violet-100 text-violet-700',
  },
  {
    level: 'Level 3',
    title: 'Paid reservation',
    text: 'Money committed. This is the strongest signal that real demand exists.',
    icon: BadgeCheck,
    box: 'bg-green-50 border-green-200',
    tag: 'text-green-700',
    iconBox: 'bg-green-100 text-green-700',
  },
]

export default function ProofLevels() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-6 pb-24">
        <h2 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          Three levels of proof
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-gray-600">
          A like is not a sale. DemandX keeps casual interest, stated intent and paid
          reservations separate, so you can trust what you see.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {levels.map(({ level, title, text, icon: Icon, box, tag, iconBox }) => (
            <div
              key={title}
              className={`rounded-2xl border p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5 ${box}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[13px] font-semibold uppercase tracking-wide ${tag}`}>
                  {level}
                </span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBox}`}>
                  <Icon size={20} />
                </span>
              </div>
              <h3 className="mt-4 text-xl font-bold text-navy">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-gray-600">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}