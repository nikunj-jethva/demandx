export default function PlaceholderPage({ title }) {
  return (
    <section className="bg-slate-50">
      <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-6 py-24 text-center">
        <span className="rounded-full bg-violet-100 px-3 py-1.5 text-[13px] font-semibold text-violet-700">
          Coming soon
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-navy">{title}</h1>
        <p className="mt-3 text-lg text-gray-600">This page is being built.</p>
      </div>
    </section>
  )
}