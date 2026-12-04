import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import AuthCard from '../components/AuthCard'
import FormField from '../components/FormField'

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim()) {
      setError('Enter your email address.')
      setDone(false)
    } else if (!emailOk(email.trim())) {
      setError('Enter a valid email address.')
      setDone(false)
    } else {
      setError('')
      setDone(true)
    }
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a link to reset it."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
          <ArrowLeft size={16} /> Back to login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <button
          type="submit"
          className="w-full rounded-lg bg-brand py-3 text-[15px] font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30"
        >
          Send reset link
        </button>

        {done && (
          <div className="flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 p-3.5 text-[13px] text-green-800">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
            Form looks good. Reset emails will be sent once the backend is connected.
          </div>
        )}
      </form>
    </AuthCard>
  )
}