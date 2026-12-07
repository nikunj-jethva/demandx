const steps = [
  {
    title: 'Post your idea',
    text: 'Add photos, price, target city and a reservation goal for your product.',
  },
  {
    title: 'Customers react',
    text: 'People vote, leave feedback and tell you whether they would buy.',
  },
  {
    title: 'See real demand',
    text: 'Track views, buying intent, paid reservations and demand by location.',
  },
  {
    title: 'Decide to launch',
    text: 'Go ahead, change the price, or stop before you spend lakhs.',
  },
]

export default function HowItWorks() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <h2 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          How DemandX works
        </h2>
        <p className="mt-3 text-lg text-gray-600">
          Four steps from idea to a clear launch decision.
        </p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg hover:shadow-navy/5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-base font-bold text-violet-700">
                {i + 1}
              </div>
              <h3 className="mt-5 text-lg font-bold text-navy">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-gray-600">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}