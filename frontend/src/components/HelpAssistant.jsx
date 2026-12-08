import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight, MessageCircle, Search, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { questionsFor } from '../data/helpContent'

const SUPPORT_EMAIL = 'demandx2603@gmail.com'

export default function HelpAssistant() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(null)
  const [query, setQuery] = useState('')
  const [rating, setRating] = useState(null)

  const questions = useMemo(() => questionsFor(user?.role), [user?.role])

  // Every word typed must appear in the question or its keywords
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const shown = terms.length
    ? questions.filter((item) => {
        const text = `${item.question} ${item.keywords}`.toLowerCase()
        return terms.every((t) => text.includes(t))
      })
    : questions

  const firstName = user?.fullName?.split(' ')[0]

  const openQuestion = (item) => {
    setActive(item)
    setRating(null)
  }

  const goTo = (path) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <>
      {/* Chat button */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close help assistant' : 'Open help assistant'}
        className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5 hover:bg-violet-700"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 left-4 right-4 z-[60] flex max-h-[75vh] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:left-auto sm:right-5 sm:w-[380px]">
          {/* Header */}
          <div className="bg-brand px-5 py-4 text-white">
            <p className="text-base font-bold">Help assistant</p>
            <p className="text-xs text-violet-100">Quick answers (FAQ). This is not an AI chat.</p>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
            {!active ? (
              <>
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-navy">
                  {firstName ? `Hi ${firstName}! ` : 'Hi! '}
                  Pick a question below, or type a word to search.
                </div>

                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search, for example: reserve"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                  />
                </div>

                {shown.length === 0 ? (
                  <p className="rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-600">
                    I could not find that. Please email{' '}
                    <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-brand hover:underline">
                      {SUPPORT_EMAIL}
                    </a>
                    .
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {shown.map((item) => (
                      <li key={item.id}>
                        <button
                          onClick={() => openQuestion(item)}
                          className="flex w-full items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-left text-sm font-medium text-navy transition hover:border-brand hover:bg-violet-50"
                        >
                          {item.question}
                          <ChevronRight size={16} className="shrink-0 text-gray-400" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <>
                <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-brand px-3.5 py-2.5 text-sm text-white">
                  {active.question}
                </div>

                <div className="max-w-[92%] whitespace-pre-line rounded-2xl rounded-tl-sm border border-gray-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-navy">
                  {active.answer}
                </div>

                {active.link && (
                  <button
                    onClick={() => goTo(active.link.to)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-100 px-3.5 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-200"
                  >
                    {active.link.label}
                    <ChevronRight size={15} />
                  </button>
                )}

                {/* Helpful? (only shown on screen, not saved) */}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  {rating === null ? (
                    <>
                      <span>Was this helpful?</span>
                      <button
                        onClick={() => setRating('up')}
                        aria-label="Yes"
                        className="rounded-lg p-1.5 hover:bg-gray-200"
                      >
                        <ThumbsUp size={16} />
                      </button>
                      <button
                        onClick={() => setRating('down')}
                        aria-label="No"
                        className="rounded-lg p-1.5 hover:bg-gray-200"
                      >
                        <ThumbsDown size={16} />
                      </button>
                    </>
                  ) : rating === 'up' ? (
                    <span>Glad it helped!</span>
                  ) : (
                    <span>
                      Sorry about that. Please email{' '}
                      <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-brand hover:underline">
                        {SUPPORT_EMAIL}
                      </a>
                      .
                    </span>
                  )}
                </div>

                <button
                  onClick={() => setActive(null)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                >
                  <ArrowLeft size={15} />
                  Back to questions
                </button>
              </>
            )}
          </div>

          {/* Bottom line */}
          <div className="border-t border-gray-200 bg-white px-4 py-3 text-xs text-gray-500">
            Still stuck? Email{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-brand hover:underline">
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      )}
    </>
  )
}