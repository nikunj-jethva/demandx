import { useEffect, useState } from 'react'
import { Loader2, AlertCircle, CheckCircle2, MapPin, Building2 } from 'lucide-react'
import FormField from '../../components/FormField'
import { useAuth } from '../../context/AuthContext'
import { fetchBusinessProfile, saveBusinessProfile } from '../../services/businessService'

const ABOUT_MAX = 400

function readError(err, fallback) {
  const res = err.response
  if (!res) return 'Cannot reach the server. Check that the backend is running.'
  if (res.status === 401 || res.status === 403) return 'Your session expired. Please log in again.'
  if (res.data?.errors) return Object.values(res.data.errors).join(' ')
  return res.data?.message || fallback
}

export default function BusinessProfile() {
  const { user } = useAuth()

  const [brandName, setBrandName] = useState('')
  const [businessCity, setBusinessCity] = useState('')
  const [about, setAbout] = useState('')

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchBusinessProfile()
      .then((p) => {
        setBrandName(p.brandName || '')
        setBusinessCity(p.businessCity || '')
        setAbout(p.about || '')
      })
      .catch((err) => setLoadError(readError(err, 'Could not load your profile.')))
      .finally(() => setLoading(false))
  }, [])

  const save = async (e) => {
    e.preventDefault()
    setSaveError('')
    setSaved(false)

    if (brandName.trim() && brandName.trim().length < 2) {
      setSaveError('Use at least 2 characters for the brand name.')
      return
    }

    setSaving(true)
    try {
      const p = await saveBusinessProfile({
        brandName: brandName.trim(),
        businessCity: businessCity.trim(),
        about: about.trim(),
      })
      // Show what the server actually kept (for example a tidied-up city)
      setBrandName(p.brandName || '')
      setBusinessCity(p.businessCity || '')
      setAbout(p.about || '')
      setSaved(true)
    } catch (err) {
      setSaveError(readError(err, 'Could not save your profile. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin" /> Loading your profile...
      </div>
    )
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800"
      >
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
        {loadError}
      </div>
    )
  }

  const shownName = brandName.trim() || user?.fullName

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Business profile
      </h1>
      <p className="mt-1 text-[15px] text-gray-600">
        Tell customers who is behind your ideas. Everything here is optional.
      </p>

      <p className="mt-6 rounded-lg border border-violet-200 bg-violet-50 p-3.5 text-[14px] text-violet-800">
        These three details are shown publicly on your live ideas. Your email is never shown.
      </p>

      <form onSubmit={save} className="mt-8 space-y-5 rounded-2xl border border-gray-200 bg-white p-6">
        <FormField
          id="brandName"
          label="Brand or business name"
          value={brandName}
          onChange={(e) => setBrandName(e.target.value)}
          placeholder="For example, Crunchy Roots"
        />
        <FormField
          id="businessCity"
          label="City you are based in"
          value={businessCity}
          onChange={(e) => setBusinessCity(e.target.value)}
          placeholder="For example, Vadodara"
        />

        <div>
          <label htmlFor="about" className="mb-1.5 block text-sm font-semibold text-navy">
            About you and your brand
          </label>
          <textarea
            id="about"
            rows={5}
            maxLength={ABOUT_MAX}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="Who are you, and why are you building this?"
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          <p className="mt-1.5 text-[13px] text-gray-500">
            {about.length} of {ABOUT_MAX} characters
          </p>
        </div>

        {saveError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-800"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            {saveError}
          </div>
        )}
        {saved && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 p-3.5 text-[13px] text-green-800"
          >
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
            Your business profile was saved.
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving && <Loader2 size={16} className="animate-spin" />}
          Save profile
        </button>
      </form>

      {/* Preview of what customers see */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-bold text-navy">How customers see you</h2>
        <div className="mt-4 rounded-xl border border-gray-200 bg-slate-50 p-5">
          <p className="inline-flex items-center gap-2 font-semibold text-navy [overflow-wrap:anywhere]">
            <Building2 size={16} className="shrink-0 text-violet-600" />
            {shownName}
          </p>
          {businessCity.trim() && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-gray-500">
              <MapPin size={14} className="shrink-0" /> Based in {businessCity.trim()}
            </p>
          )}
          {about.trim() && (
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-gray-600 [overflow-wrap:anywhere]">
              {about.trim()}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}