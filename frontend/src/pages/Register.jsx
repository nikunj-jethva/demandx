import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, ShoppingBag, Lightbulb, TrendingUp, Loader2, AlertCircle } from 'lucide-react'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

const accountTypes = [
  { value: 'customer', title: 'Customer', icon: ShoppingBag },
  { value: 'entrepreneur', title: 'Entrepreneur', icon: Lightbulb },
]

const panelContent = {
  customer: {
    heading: 'Discover products before they launch.',
    text: 'Be the first to see new ideas from small brands and help decide what gets made.',
    points: [
      'Vote and give honest feedback',
      'Reserve early at the launch price',
      'Save ideas you like and track them',
    ],
  },
  entrepreneur: {
    heading: 'Prove demand before you spend lakhs.',
    text: 'Test your product idea with real customers before manufacturing and marketing.',
    points: [
      'Post your product idea in minutes',
      'See interest, intent and paid reservations separately',
      'Get a clear signal on whether to launch',
    ],
  },
}

export default function Register() {
  const [accountType, setAccountType] = useState('entrepreneur')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { register } = useAuth()
  const navigate = useNavigate()
  const panel = panelContent[accountType]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    // 1. Check the form in the browser first
    const next = {}
    if (!fullName.trim()) next.fullName = 'Enter your full name.'
    if (!email.trim()) next.email = 'Enter your email address.'
    else if (!emailOk(email.trim())) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Create a password.'
    else if (password.length < 8) next.password = 'Use at least 8 characters.'
    if (!confirm) next.confirm = 'Confirm your password.'
    else if (confirm !== password) next.confirm = 'Passwords do not match.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    // 2. Send it to the backend
    setSubmitting(true)
    try {
      const profile = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        accountType: accountType.toUpperCase(),
      })
      navigate(profile.role === 'ENTREPRENEUR' ? '/dashboard' : '/explore')
    } catch (err) {
      const res = err.response
      if (!res) {
        setServerError('Cannot reach the server. Check that the backend is running.')
      } else if (res.status === 409) {
        setErrors({ email: res.data.message })
      } else if (res.data?.errors) {
        setErrors(res.data.errors)
      } else {
        setServerError(res.data?.message || 'Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="bg-slate-50">
      <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-6xl flex-col justify-center px-6 py-12">
        <div className="grid w-full overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl shadow-navy/5 md:grid-cols-5">
          {/* LEFT: brand panel */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-brand p-10 text-white md:col-span-2 md:flex">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-white/10" />

            <div className="relative flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-brand">
                <TrendingUp size={20} />
              </span>
              <span className="text-xl font-extrabold tracking-tight">DemandX</span>
            </div>

            <div className="relative">
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
                {panel.heading}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-violet-100">{panel.text}</p>

              <ul className="mt-8 space-y-4">
                {panel.points.map((p) => (
                  <li key={p} className="flex items-start gap-3 text-[15px]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20">
                      <Check size={13} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <p className="relative text-sm text-violet-200">Test Demand. Before You Launch.</p>
          </div>

          {/* RIGHT: form */}
          <div className="p-8 sm:p-10 md:col-span-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
              Create your account
            </h1>
            <p className="mt-2 text-[15px] text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand hover:underline">
                Log in
              </Link>
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              {/* Account type toggle */}
              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold text-navy">I am a</legend>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-gray-100 p-1.5">
                  {accountTypes.map(({ value, title, icon: Icon }) => {
                    const active = accountType === value
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setAccountType(value)}
                        aria-pressed={active}
                        className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                          active
                            ? 'bg-white text-brand shadow-sm ring-1 ring-brand/30'
                            : 'text-gray-600 hover:text-navy'
                        }`}
                      >
                        <Icon size={17} />
                        {title}
                      </button>
                    )
                  })}
                </div>
                {errors.accountType && (
                  <p className="mt-1.5 text-[13px] font-medium text-red-600">{errors.accountType}</p>
                )}
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  id="fullName"
                  label="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  error={errors.fullName}
                  placeholder="Your full name"
                  autoComplete="name"
                />
                <FormField
                  id="email"
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={errors.email}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  id="password"
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                />
                <FormField
                  id="confirm"
                  label="Confirm password"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  error={errors.confirm}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-3.5 text-[15px] font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-none"
              >
                {submitting && <Loader2 size={18} className="animate-spin" />}
                {submitting
                  ? 'Creating account...'
                  : accountType === 'entrepreneur'
                    ? 'Create entrepreneur account'
                    : 'Create customer account'}
              </button>

              {serverError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-800"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {serverError}
                </div>
              )}
            </form>
          </div>
        </div>

        <p className="mt-6 text-center text-[15px] text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </section>
  )
}