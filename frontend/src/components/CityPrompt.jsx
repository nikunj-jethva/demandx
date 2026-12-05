import { useEffect, useState } from 'react'
import { MapPin, Loader2 } from 'lucide-react'
import { fetchMyCity, saveMyCity } from '../services/cityService'

const CITIES = [
  'Ahmedabad', 'Bengaluru', 'Bhopal', 'Bhubaneswar', 'Chandigarh', 'Chennai', 'Coimbatore',
  'Dehradun', 'Delhi', 'Guwahati', 'Gurugram', 'Hyderabad', 'Indore', 'Jaipur', 'Kochi',
  'Kolkata', 'Lucknow', 'Ludhiana', 'Mumbai', 'Nagpur', 'Nashik', 'Navi Mumbai', 'Noida',
  'Patna', 'Pune', 'Rajkot', 'Surat', 'Thane', 'Vadodara', 'Visakhapatnam',
]

export default function CityPrompt() {
  const [saved, setSaved] = useState('')
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMyCity()
      .then(setSaved)
      .catch(() => setFailed(true))
      .finally(() => setReady(true))
  }, [])

  // Nothing to show while loading, or if we could not load it
  if (!ready || failed) return null

  const save = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const city = await saveMyCity(value.trim())
      setSaved(city)
      setEditing(false)
    } catch (err) {
      const res = err.response
      setError(
        res?.data?.errors?.city || res?.data?.message || 'Could not save your city. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // City already chosen: show it, with a small Change link
  if (saved && !editing) {
    return (
      <div className="flex items-center justify-between gap-3 text-[13px] text-gray-600">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <MapPin size={14} className="shrink-0 text-violet-600" />
          <span className="[overflow-wrap:anywhere]">
            Your city: <span className="font-semibold text-navy">{saved}</span>
          </span>
        </span>
        <button
          type="button"
          onClick={() => {
            setValue(saved)
            setError('')
            setEditing(true)
          }}
          className="shrink-0 font-semibold text-brand hover:underline"
        >
          Change
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={save}>
      <label htmlFor="city" className="flex items-center gap-1.5 text-sm font-semibold text-navy">
        <MapPin size={15} className="text-violet-600" />
        Your city
      </label>
      <p className="mt-1 text-xs text-gray-500">
        Helps the founder see where demand is. The founder sees only counts per city, never your name.
      </p>
      <div className="mt-3 flex gap-2">
        <input
          id="city"
          type="text"
          list="dx-cities"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={60}
          placeholder="For example, Mumbai"
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-[15px] text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <datalist id="dx-cities">
          {CITIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <button
          type="submit"
          disabled={saving || (!saved && !value.trim())}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          Save
        </button>
        {saved && (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-semibold text-navy hover:border-brand"
          >
            Cancel
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-[13px] font-medium text-red-600">{error}</p>}
    </form>
  )
}