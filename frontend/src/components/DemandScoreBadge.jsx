export default function DemandScoreBadge({ score = 0, early = false }) {
  const tone =
    score >= 67
      ? 'bg-green-50 text-green-700'
      : score >= 34
        ? 'bg-violet-50 text-violet-700'
        : 'bg-gray-100 text-gray-600'

  return (
    <span
      title="Demand Score out of 100. Paid reservations count most."
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${tone}`}
    >
      Demand score {score}/100
      {early && <span className="font-medium opacity-75">· Early signal</span>}
    </span>
  )
}