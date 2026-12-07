import { Link } from 'react-router-dom'
import { KeyRound, ArrowLeft } from 'lucide-react'

export default function ForgotPassword() {
  return (
    <section className="bg-slate-50">
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center px-6 py-16">
        <div className="w-full rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <KeyRound size={22} />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-navy">
            Password reset is not available yet
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-gray-600">
            Resetting a forgotten password needs an email service, which this version of DemandX
            does not have yet. If you are logged in, you can change your password from your account
            settings.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              to="/account"
              className="rounded-lg bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-violet-700"
            >
              Go to account settings
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-1.5 text-[15px] font-semibold text-brand hover:underline"
            >
              <ArrowLeft size={16} /> Back to login
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}