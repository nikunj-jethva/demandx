import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Check,
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  X,
  Send,
  Clock,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import FormField from '../../components/FormField'
import { categories } from '../../data/products'
import {
  createProduct,
  updateProduct,
  fetchMyProducts,
} from '../../services/productService'
import { uploadImage } from '../../services/uploadService'

const steps = ['Basics', 'Details', 'Audience', 'Validation', 'Review']
const statuses = ['Draft', 'Pending approval', 'Approved', 'Live', 'Completed']

const initial = {
  name: '',
  category: '',
  description: '',
  images: [],
  features: '',
  price: '',
  priceOptions: ['', '', ''],
  launchDate: '',
  costPerUnit: '',
  moq: '',
  shelfLife: '',
  fssai: '',
  audience: '',
  locations: '',
  problem: '',
  duration: '30',
  target: '',
  allowFeedback: true,
  askWouldBuy: true,
}

// Turns a saved product into the shape the form uses
const toForm = (p) => ({
  name: p.name || '',
  category: p.category || '',
  description: p.description || '',
  images: (p.imageUrls || []).map((url, i) => ({ name: `Image ${i + 1}`, url, file: null })),
  features: (p.features || []).join('\n'),
  price: String(p.price ?? ''),
  priceOptions: [0, 1, 2].map((i) =>
    p.priceOptions?.[i] != null ? String(p.priceOptions[i]) : ''
  ),
  launchDate: p.launchDate || '',
  costPerUnit: String(p.costPerUnit ?? ''),
  moq: String(p.moq ?? ''),
  shelfLife: p.shelfLife || '',
  fssai: p.fssaiStatus || '',
  audience: p.audience || '',
  locations: p.locations || '',
  problem: p.problem || '',
  duration: String(p.durationDays || 30),
  target: String(p.reservationTarget ?? ''),
  allowFeedback: p.allowFeedback ?? true,
  askWouldBuy: p.askWouldBuy ?? true,
})

const inputClass = (error) =>
  `w-full rounded-lg border bg-white px-4 py-3 text-[15px] text-navy outline-none transition focus:ring-2 ${
    error
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
      : 'border-gray-300 focus:border-brand focus:ring-brand/20'
  }`

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-navy">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-[13px] text-gray-500">{hint}</p>}
      {error && <p className="mt-1.5 text-[13px] font-medium text-red-600">{error}</p>}
    </div>
  )
}

function validate(step, f) {
  const e = {}
  if (step === 0) {
    if (f.name.trim().length < 3) e.name = 'Enter a product name (at least 3 characters).'
    if (!f.category) e.category = 'Choose a category.'
    if (f.description.trim().length < 30)
      e.description = 'Describe your product in at least 30 characters.'
  }
  if (step === 1) {
    if (f.images.length === 0) e.images = 'Add at least one product image.'
    if (!f.features.split('\n').some((l) => l.trim())) e.features = 'Add at least one key feature.'
    if (!f.price || Number(f.price) <= 0) e.price = 'Enter a price greater than 0.'

    // Price test is optional: leave all three empty, or give 2 or 3 different prices
    const tested = f.priceOptions.map((v) => String(v).trim()).filter(Boolean)
    if (tested.length > 0) {
      const nums = tested.map(Number)
      if (tested.length < 2) {
        e.priceOptions = 'Add at least 2 prices to test, or leave all three empty.'
      } else if (nums.some((n) => !(n > 0))) {
        e.priceOptions = 'Each test price must be a number above 0.'
      } else if (new Set(nums).size !== nums.length) {
        e.priceOptions = 'Use a different price for each option.'
      }
    }

    if (!f.launchDate) e.launchDate = 'Choose an expected launch date.'
    if (!f.costPerUnit || Number(f.costPerUnit) <= 0)
      e.costPerUnit = 'Enter your cost per unit.'
    if (!f.moq || Number(f.moq) <= 0) e.moq = 'Enter the minimum order quantity.'
    if (f.category === 'Food and Beverage') {
      if (!f.shelfLife.trim()) e.shelfLife = 'Enter the shelf life, for example 6 months.'
      if (!f.fssai) e.fssai = 'Choose your FSSAI license status.'
    }
  }
  if (step === 2) {
    if (!f.audience.trim()) e.audience = 'Describe who this product is for.'
    if (!f.locations.trim()) e.locations = 'Enter at least one target city.'
    if (f.problem.trim().length < 20)
      e.problem = 'Explain the problem it solves in at least 20 characters.'
  }
  if (step === 3) {
    if (!f.target || Number(f.target) < 10) e.target = 'Set a reservation target of at least 10.'
  }
  return e
}

function ReviewRow({ label, value }) {
  return (
    <div className="grid gap-1 border-b border-gray-100 py-3 last:border-0 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm font-semibold text-gray-500">{label}</dt>
      <dd className="text-[15px] text-navy [overflow-wrap:anywhere] sm:col-span-2">{value || '-'}</dd>
    </div>
  )
}

export default function NewIdea() {
  const { id } = useParams()
  const editing = Boolean(id)

  const [step, setStep] = useState(0)
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // Only used when editing
  const [loadingProduct, setLoadingProduct] = useState(editing)
  const [loadError, setLoadError] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => {
    if (!editing) return
    setLoadingProduct(true)
    setLoadError('')
    fetchMyProducts()
      .then((list) => {
        const p = list.find((x) => x.id === id)
        if (!p) {
          setLoadError('We could not find this idea.')
        } else if (p.status !== 'PENDING_APPROVAL' && p.status !== 'REJECTED') {
          setLoadError(
            'Only ideas waiting for approval or rejected ideas can be edited. Live ideas are locked because customers have already reacted to them.'
          )
        } else {
          setForm(toForm(p))
          setRejectionReason(p.status === 'REJECTED' ? p.rejectionReason || '' : '')
        }
      })
      .catch(() => setLoadError('Could not load this idea. Check that the backend is running.'))
      .finally(() => setLoadingProduct(false))
  }, [editing, id])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const setPriceOption = (index) => (e) =>
    setForm({
      ...form,
      priceOptions: form.priceOptions.map((v, i) => (i === index ? e.target.value : v)),
    })

  const isFood = form.category === 'Food and Beverage'
  const testPrices = form.priceOptions.map((v) => String(v).trim()).filter(Boolean)

  const next = () => {
    const errs = validate(step, form)
    setErrors(errs)
    if (Object.keys(errs).length === 0) {
      setStep(step + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const back = () => {
    setErrors({})
    setSubmitError('')
    setStep(step - 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // New pictures keep the real file so it can be uploaded on submit.
  // Pictures that are already saved have no file, only a link.
  const addImages = (e) => {
    const added = Array.from(e.target.files).map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
      file,
    }))
    setForm({ ...form, images: [...form.images, ...added].slice(0, 4) })
    e.target.value = ''
  }

  const removeImage = (i) =>
    setForm({ ...form, images: form.images.filter((_, idx) => idx !== i) })

  const handleSubmit = async () => {
    setSubmitError('')
    setSubmitting(true)

    // 1) Upload only the NEW pictures. Saved pictures keep their link.
    let imageUrls = []
    try {
      setUploading(true)
      imageUrls = await Promise.all(
        form.images.map((img) => (img.file ? uploadImage(img.file) : Promise.resolve(img.url)))
      )
    } catch (err) {
      setSubmitError(err.message || 'Image upload failed. Please try again.')
      setUploading(false)
      setSubmitting(false)
      return
    }
    setUploading(false)

    // 2) Save in our backend
    const payload = {
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      imageUrls,
      features: form.features
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      price: Number(form.price),
      priceOptions: testPrices.map(Number),
      launchDate: form.launchDate,
      costPerUnit: Number(form.costPerUnit),
      moq: Number(form.moq),
      shelfLife: isFood ? form.shelfLife.trim() : null,
      fssaiStatus: isFood ? form.fssai : null,
      audience: form.audience.trim(),
      locations: form.locations.trim(),
      problem: form.problem.trim(),
      durationDays: Number(form.duration),
      reservationTarget: Number(form.target),
      allowFeedback: form.allowFeedback,
      askWouldBuy: form.askWouldBuy,
    }

    try {
      if (editing) await updateProduct(id, payload)
      else await createProduct(payload)
      setSubmitted(true)
    } catch (err) {
      const res = err.response
      if (!res) {
        setSubmitError('Cannot reach the server. Check that the backend is running.')
      } else if (res.status === 401 || res.status === 403) {
        setSubmitError(
          'Your session has expired or you are not allowed to do this. Please log in again.'
        )
      } else if (res.data?.errors) {
        setSubmitError(Object.values(res.data.errors).join(' '))
      } else {
        setSubmitError(res.data?.message || 'Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setForm(initial)
    setErrors({})
    setSubmitError('')
    setStep(0)
    setSubmitted(false)
  }

  /* ---------- Loading an idea to edit ---------- */
  if (editing && loadingProduct) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin" /> Loading your idea...
      </div>
    )
  }

  if (editing && loadError) {
    return (
      <div className="mx-auto max-w-2xl">
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-800"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {loadError}
        </div>
        <Link
          to="/dashboard/products"
          className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand hover:underline"
        >
          <ArrowLeft size={16} /> Back to My Products
        </Link>
      </div>
    )
  }

  /* ---------- After submit ---------- */
  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
            <Check size={28} />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-navy">
            {editing ? 'Idea updated and sent for review' : 'Idea submitted for review'}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-gray-600">
            <span className="font-semibold text-navy [overflow-wrap:anywhere]">{form.name}</span> is
            now waiting for approval. Once approved, it goes live on Explore Ideas and starts
            collecting reactions.
          </p>

          <ol className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {statuses.map((s, i) => (
              <li
                key={s}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  i === 1
                    ? 'bg-violet-100 text-violet-700 ring-1 ring-brand/40'
                    : i === 0
                      ? 'bg-gray-100 text-gray-400 line-through'
                      : 'bg-gray-100 text-gray-500'
                }`}
              >
                {i === 1 && <Clock size={13} />}
                {s}
              </li>
            ))}
          </ol>

          <p className="mt-6 text-xs text-gray-500">
            Your idea is saved and waiting for approval.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/dashboard/products"
              className="rounded-lg bg-brand px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-violet-700"
            >
              Go to My Products
            </Link>
            {!editing && (
              <button
                onClick={reset}
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-[15px] font-semibold text-navy transition hover:border-brand hover:text-brand"
              >
                Submit another idea
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  /* ---------- The form ---------- */
  return (
    <div className="mx-auto max-w-3xl">
      {editing && (
        <Link
          to="/dashboard/products"
          className="mb-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-gray-600 hover:text-brand"
        >
          <ArrowLeft size={16} /> Back to My Products
        </Link>
      )}

      <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        {editing ? 'Edit your idea' : 'Submit a new idea'}
      </h1>
      <p className="mt-1 text-[15px] text-gray-600">
        {editing
          ? 'Update the details below. When you save, your idea goes back to review.'
          : 'Tell customers about your product and set up how you want to test demand.'}
      </p>

      {editing && rejectionReason && (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-[14px] text-red-800">
          <span className="font-semibold">Why it was rejected:</span>{' '}
          <span className="[overflow-wrap:anywhere]">{rejectionReason}</span>
        </div>
      )}

      {/* Stepper */}
      <ol className="mt-8 flex items-center">
        {steps.map((label, i) => {
          const done = i < step
          const active = i === step
          return (
            <li key={label} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
                    done
                      ? 'bg-brand text-white'
                      : active
                        ? 'bg-violet-100 text-brand ring-2 ring-brand'
                        : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {done ? <Check size={16} /> : i + 1}
                </span>
                <span
                  className={`hidden text-xs font-semibold sm:block ${
                    active ? 'text-brand' : 'text-gray-500'
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <span className={`mx-2 h-0.5 flex-1 ${done ? 'bg-brand' : 'bg-gray-200'}`} />
              )}
            </li>
          )
        })}
      </ol>
      <p className="mt-3 text-sm font-semibold text-brand sm:hidden">
        Step {step + 1} of {steps.length}: {steps[step]}
      </p>

      <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
        {/* STEP 1 */}
        {step === 0 && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-navy">Basic information</h2>
            <FormField
              id="name"
              label="Product name"
              value={form.name}
              onChange={set('name')}
              error={errors.name}
              placeholder="For example, Peri-Peri Makhana Chips"
            />
            <Field id="category" label="Category" error={errors.category}>
              <select
                id="category"
                value={form.category}
                onChange={set('category')}
                className={inputClass(errors.category)}
              >
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              id="description"
              label="Product description"
              error={errors.description}
              hint={`${form.description.trim().length} characters. What is it and why would someone buy it?`}
            >
              <textarea
                id="description"
                rows={5}
                value={form.description}
                onChange={set('description')}
                placeholder="Describe your product, what makes it different, and how it is used."
                className={inputClass(errors.description)}
              />
            </Field>
          </div>
        )}

        {/* STEP 2 */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-navy">Product details</h2>

            <Field
              id="images"
              label="Product images"
              error={errors.images}
              hint="Up to 4 images. New images are uploaded when you submit the idea."
            >
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.images.map((img, i) => (
                  <div
                    key={img.url}
                    className="relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
                  >
                    <img src={img.url} alt={img.name} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      aria-label="Remove image"
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-navy/80 text-white hover:bg-navy"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                {form.images.length < 4 && (
                  <label
                    htmlFor="images"
                    className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 text-gray-500 transition hover:border-brand hover:bg-violet-50 hover:text-brand"
                  >
                    <ImagePlus size={22} />
                    <span className="text-xs font-semibold">Add image</span>
                    <input
                      id="images"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={addImages}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
            </Field>

            <Field
              id="features"
              label="Key features"
              error={errors.features}
              hint="One feature per line."
            >
              <textarea
                id="features"
                rows={4}
                value={form.features}
                onChange={set('features')}
                placeholder={'Roasted, not fried\nHigh in protein\n75 g resealable pack'}
                className={inputClass(errors.features)}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="price"
                label="Proposed selling price (₹)"
                type="number"
                value={form.price}
                onChange={set('price')}
                error={errors.price}
                placeholder="99"
              />
              <FormField
                id="launchDate"
                label="Expected launch date"
                type="date"
                value={form.launchDate}
                onChange={set('launchDate')}
                error={errors.launchDate}
              />
            </div>

            {/* Optional price test */}
            <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-5">
              <h3 className="text-[15px] font-bold text-navy">Test different prices (optional)</h3>
              <p className="mt-1 text-[13px] text-gray-600">
                Add 2 or 3 prices. Customers will vote on the one they would pay, and only you will
                see the result. Leave all three empty to skip.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {form.priceOptions.map((value, i) => (
                  <FormField
                    key={i}
                    id={`priceOption${i}`}
                    label={`Price option ${i + 1} (₹)`}
                    type="number"
                    value={value}
                    onChange={setPriceOption(i)}
                    placeholder={['79', '99', '129'][i]}
                  />
                ))}
              </div>
              {errors.priceOptions && (
                <p className="mt-3 text-[13px] font-medium text-red-600">{errors.priceOptions}</p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="costPerUnit"
                label="Manufacturing cost per unit (₹)"
                type="number"
                value={form.costPerUnit}
                onChange={set('costPerUnit')}
                error={errors.costPerUnit}
                placeholder="40"
              />
              <FormField
                id="moq"
                label="Minimum order quantity (MOQ)"
                type="number"
                value={form.moq}
                onChange={set('moq')}
                error={errors.moq}
                placeholder="500"
              />
            </div>

            {isFood && (
              <div className="grid gap-5 rounded-xl border border-violet-100 bg-violet-50/50 p-5 sm:grid-cols-2">
                <FormField
                  id="shelfLife"
                  label="Shelf life"
                  value={form.shelfLife}
                  onChange={set('shelfLife')}
                  error={errors.shelfLife}
                  placeholder="For example, 6 months"
                />
                <Field id="fssai" label="FSSAI license status" error={errors.fssai}>
                  <select
                    id="fssai"
                    value={form.fssai}
                    onChange={set('fssai')}
                    className={inputClass(errors.fssai)}
                  >
                    <option value="">Select status</option>
                    <option>I have a license</option>
                    <option>Application in progress</option>
                    <option>Not applied yet</option>
                  </select>
                </Field>
              </div>
            )}
          </div>
        )}

        {/* STEP 3 */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-navy">Target audience</h2>
            <FormField
              id="audience"
              label="Target customer group"
              value={form.audience}
              onChange={set('audience')}
              error={errors.audience}
              placeholder="For example, health-conscious snackers aged 18 to 40"
            />
            <FormField
              id="locations"
              label="Target locations"
              value={form.locations}
              onChange={set('locations')}
              error={errors.locations}
              placeholder="For example, Mumbai, Pune, Ahmedabad"
            />
            <Field
              id="problem"
              label="Customer problem you are solving"
              error={errors.problem}
              hint="What do customers struggle with today?"
            >
              <textarea
                id="problem"
                rows={4}
                value={form.problem}
                onChange={set('problem')}
                placeholder="Describe the problem your product solves."
                className={inputClass(errors.problem)}
              />
            </Field>
          </div>
        )}

        {/* STEP 4 */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-navy">Validation settings</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="duration" label="Campaign duration">
                <select
                  id="duration"
                  value={form.duration}
                  onChange={set('duration')}
                  className={inputClass(false)}
                >
                  <option value="14">14 days</option>
                  <option value="30">30 days</option>
                  <option value="45">45 days</option>
                  <option value="60">60 days</option>
                </select>
              </Field>
              <FormField
                id="target"
                label="Reservation target"
                type="number"
                value={form.target}
                onChange={set('target')}
                error={errors.target}
                placeholder="100"
              />
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-navy">Customer interaction</legend>
              {[
                {
                  key: 'allowFeedback',
                  title: 'Allow customer feedback',
                  text: 'Customers can leave comments and suggestions.',
                },
                {
                  key: 'askWouldBuy',
                  title: 'Ask "I would buy this"',
                  text: 'Customers can state their buying intent. Shown separately from paid reservations.',
                },
              ].map(({ key, title, text }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 transition hover:border-brand/50"
                >
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-brand"
                  />
                  <span>
                    <span className="block text-[15px] font-semibold text-navy">{title}</span>
                    <span className="block text-[13px] text-gray-600">{text}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          </div>
        )}

        {/* STEP 5 */}
        {step === 4 && (
          <div>
            <h2 className="text-xl font-bold text-navy">Review and submit</h2>
            <p className="mt-1 text-[15px] text-gray-600">
              Check everything. Use Back to change anything.
            </p>

            {form.images[0] && (
              <img
                src={form.images[0].url}
                alt=""
                className="mt-5 aspect-video w-full rounded-xl border border-gray-200 object-cover"
              />
            )}

            <dl className="mt-4">
              <ReviewRow label="Product name" value={form.name} />
              <ReviewRow label="Category" value={form.category} />
              <ReviewRow label="Description" value={form.description} />
              <ReviewRow
                label="Key features"
                value={form.features
                  .split('\n')
                  .map((l) => l.trim())
                  .filter(Boolean)
                  .join(', ')}
              />
              <ReviewRow label="Selling price" value={`₹${form.price}`} />
              <ReviewRow
                label="Price test"
                value={
                  testPrices.length > 0
                    ? testPrices.map((p) => `₹${p}`).join(', ')
                    : 'Not testing prices'
                }
              />
              <ReviewRow
                label="Cost per unit and MOQ"
                value={`₹${form.costPerUnit} per unit, MOQ ${form.moq}`}
              />
              {isFood && (
                <ReviewRow
                  label="Food details"
                  value={`Shelf life ${form.shelfLife}. FSSAI: ${form.fssai}`}
                />
              )}
              <ReviewRow label="Expected launch" value={form.launchDate} />
              <ReviewRow label="Target customers" value={form.audience} />
              <ReviewRow label="Target locations" value={form.locations} />
              <ReviewRow label="Problem solved" value={form.problem} />
              <ReviewRow
                label="Campaign"
                value={`${form.duration} days, goal of ${form.target} reservations`}
              />
            </dl>
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-800"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            {submitError}
          </div>
        )}

        {/* Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-gray-200 pt-6">
          {step > 0 ? (
            <button
              onClick={back}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-[15px] font-semibold text-navy transition hover:border-brand hover:text-brand disabled:opacity-60"
            >
              <ArrowLeft size={16} /> Back
            </button>
          ) : (
            <span />
          )}

          {step < steps.length - 1 ? (
            <button
              onClick={next}
              className="group inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 text-[15px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30"
            >
              Continue
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3 text-[15px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-lg hover:shadow-brand/30 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {uploading
                ? 'Uploading images...'
                : submitting
                  ? 'Saving...'
                  : editing
                    ? 'Save and resubmit'
                    : 'Submit for review'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}