import { useState } from 'react'
import { Loader2, AlertCircle, CheckCircle2, User, Lock } from 'lucide-react'
import FormField from './FormField'
import { useAuth } from '../context/AuthContext'

const roleLabel = {
  CUSTOMER: 'Customer',
  ENTREPRENEUR: 'Entrepreneur',
  ADMIN: 'Admin',
}

// Turns a server error into one readable sentence
function readError(err, fallback) {
  const res = err.response
  if (!res) return 'Cannot reach the server. Check that the backend is running.'
  if (res.status === 401) return 'Your session expired. Please log in again.'
  if (res.data?.errors) return Object.values(res.data.errors).join(' ')
  return res.data?.message || fallback
}

function Message({ kind, children }) {
  const good = kind === 'success'
  return (
    <div
      role={good ? 'status' : 'alert'}
      className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-[13px] ${
        good
          ? 'border-green-200 bg-green-50 text-green-800'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      {good ? (
        <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle size={16} className="mt-0.5 shrink-0" />
      )}
      {children}
    </div>
  )
}

export default function AccountSettings() {
  const { user, updateName, changePassword } = useAuth()

  // ---- Name ----
  const [name, setName] = useState(user?.fullName || '')
  const [nameError, setNameError] = useState('')
  const [nameDone, setNameDone] = useState(false)
  const [savingName, setSavingName] = useState(false)

  // ---- Password ----
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [pwErrors, setPwErrors] = useState({})
  const [pwError, setPwError] = useState('')
  const [pwDone, setPwDone] = useState(false)
  const [savingPw, setSavingPw] = useState(false)

  const saveName = async (e) => {
    e.preventDefault()
    setNameError('')
    setNameDone(false)
    if (name.trim().length < 2) {
      setNameError('Use at least 2 characters.')
      return
    }
    if (name.trim() === user.fullName) {
      setNameError('That is already your name.')
      return
    }
    setSavingName(true)
    try {
      await updateName(name.trim())
      setNameDone(true)
    } catch (err) {
      setNameError(readError(err, 'Could not save your name. Please try again.'))
    } finally {
      setSavingName(false)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    setPwError('')
    setPwDone(false)

    const errs = {}
    if (!current) errs.current = 'Enter your current password.'
    if (next.length < 8) errs.next = 'Use at least 8 characters.'
    if (confirm !== next) errs.confirm = 'The two passwords do not match.'
    setPwErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSavingPw(true)
    try {
      await changePassword(current, next)
      setPwDone(true)
      setCurrent('')
      setNext('')
      setConfirm('')
    } catch (err) {
      setPwError(readError(err, 'Could not change your password. Please try again.'))
    } finally {
      setSavingPw(false)
    }
  }

  const primaryButton =
    'inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-70'

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Account settings
      </h1>
      <p className="mt-1 text-[15px] text-gray-600">Manage your name and your password.</p>

      {/* Details */}
      <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
            <User size={18} />
          </span>
          <h2 className="text-lg font-bold text-navy">Your details</h2>
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Email</dt>
            <dd className="mt-0.5 text-[15px] text-navy [overflow-wrap:anywhere]">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Account type
            </dt>
            <dd className="mt-0.5 text-[15px] text-navy">{roleLabel[user?.role] || user?.role}</dd>
          </div>
        </dl>

        <form onSubmit={saveName} className="mt-6 space-y-4 border-t border-gray-200 pt-6">
          <FormField
            id="fullName"
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={nameError}
            placeholder="Your name"
          />
          {nameDone && <Message kind="success">Your name was updated.</Message>}
          <button type="submit" disabled={savingName} className={primaryButton}>
            {savingName && <Loader2 size={16} className="animate-spin" />}
            Save name
          </button>
        </form>
      </div>

      {/* Password */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
            <Lock size={18} />
          </span>
          <h2 className="text-lg font-bold text-navy">Change password</h2>
        </div>

        <form onSubmit={savePassword} className="mt-5 space-y-4">
          <FormField
            id="currentPassword"
            label="Current password"
            type="password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            error={pwErrors.current}
          />
          <FormField
            id="newPassword"
            label="New password"
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            error={pwErrors.next}
            placeholder="At least 8 characters"
          />
          <FormField
            id="confirmPassword"
            label="Confirm new password"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={pwErrors.confirm}
          />

          {pwError && <Message kind="error">{pwError}</Message>}
          {pwDone && <Message kind="success">Your password was changed.</Message>}

          <button type="submit" disabled={savingPw} className={primaryButton}>
            {savingPw && <Loader2 size={16} className="animate-spin" />}
            Change password
          </button>
        </form>
      </div>
    </div>
  )
}