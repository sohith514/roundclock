import { useState } from 'react'
import { CalendarClock, Clock3, LoaderCircle } from 'lucide-react'
import { getApiErrorMessage } from '../utils/apiError.js'
import {
  getDeadlinePreview,
  isoStringToLocalDateTime,
  localDateTimeToISOString,
} from '../utils/assessmentTime.js'
import ModalShell from './ModalShell.jsx'

const STATUSES = ['Pending', 'In Progress', 'Submitted']

function getInitialValues(assessment) {
  return {
    company: assessment?.company || '',
    role: assessment?.role || '',
    receivedAt: assessment
      ? isoStringToLocalDateTime(assessment.receivedAt)
      : isoStringToLocalDateTime(new Date().toISOString()),
    durationHours: String(assessment?.durationHours || 24),
    status: assessment?.status || 'Pending',
    notes: assessment?.notes || '',
  }
}

function formatPreviewDate(date) {
  if (!date) return 'Enter a valid received date and duration'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export default function AssessmentFormModal({
  assessment,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(() => getInitialValues(assessment))
  const [errors, setErrors] = useState({})
  const [requestError, setRequestError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const deadlinePreview = getDeadlinePreview(values.receivedAt, values.durationHours)

  function updateField(event) {
    const { name, value } = event.target
    setValues(current => ({ ...current, [name]: value }))
    setErrors(current => ({ ...current, [name]: '' }))
    setRequestError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = {}
    const company = values.company.trim()
    const role = values.role.trim()
    const durationHours = Number(values.durationHours)

    if (!company) nextErrors.company = 'Company name is required.'
    else if (company.length > 100) nextErrors.company = 'Use 100 characters or fewer.'
    if (!role) nextErrors.role = 'Job role is required.'
    else if (role.length > 100) nextErrors.role = 'Use 100 characters or fewer.'
    if (
      !Number.isInteger(durationHours) ||
      durationHours < 1 ||
      durationHours > 720
    ) {
      nextErrors.durationHours = 'Enter a whole number from 1 to 720.'
    }
    if (values.notes.length > 1000) {
      nextErrors.notes = 'Notes must be 1,000 characters or fewer.'
    }

    let receivedAt
    try {
      receivedAt = localDateTimeToISOString(values.receivedAt)
    } catch (error) {
      nextErrors.receivedAt = error.message
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setIsSubmitting(true)
    setRequestError('')
    try {
      await onSubmit({
        company,
        role,
        receivedAt,
        durationHours,
        status: values.status,
        notes: values.notes.trim(),
      })
      onClose()
    } catch (error) {
      setRequestError(getApiErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClass =
    'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-950'
  const labelClass = 'text-sm font-medium text-slate-700 dark:text-slate-200'

  return (
    <ModalShell
      closeDisabled={isSubmitting}
      onClose={onClose}
      title={assessment ? 'Edit assessment' : 'Add assessment'}
    >
      <form className="space-y-5 px-5 py-5 sm:px-7 sm:py-6" onSubmit={handleSubmit}>
        {requestError && (
          <p
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
            role="alert"
          >
            {requestError}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Company name
            <input
              autoFocus
              autoComplete="organization"
              className={fieldClass}
              disabled={isSubmitting}
              maxLength={100}
              name="company"
              onChange={updateField}
              placeholder="e.g. Northstar Labs"
              required
              value={values.company}
            />
            {errors.company && <span className="mt-1 block text-xs text-rose-600 dark:text-rose-300">{errors.company}</span>}
          </label>
          <label className={labelClass}>
            Job role
            <input
              autoComplete="organization-title"
              className={fieldClass}
              disabled={isSubmitting}
              maxLength={100}
              name="role"
              onChange={updateField}
              placeholder="e.g. Software Engineer Intern"
              required
              value={values.role}
            />
            {errors.role && <span className="mt-1 block text-xs text-rose-600 dark:text-rose-300">{errors.role}</span>}
          </label>
          <label className={labelClass}>
            Received date and time
            <input
              className={fieldClass}
              disabled={isSubmitting}
              name="receivedAt"
              onChange={updateField}
              required
              type="datetime-local"
              value={values.receivedAt}
            />
            {errors.receivedAt && <span className="mt-1 block text-xs text-rose-600 dark:text-rose-300">{errors.receivedAt}</span>}
          </label>
          <label className={labelClass}>
            Duration in hours
            <input
              className={fieldClass}
              disabled={isSubmitting}
              max="720"
              min="1"
              name="durationHours"
              onChange={updateField}
              required
              step="1"
              type="number"
              value={values.durationHours}
            />
            {errors.durationHours && <span className="mt-1 block text-xs text-rose-600 dark:text-rose-300">{errors.durationHours}</span>}
          </label>
          <label className={labelClass}>
            Status
            <select
              className={fieldClass}
              disabled={isSubmitting}
              name="status"
              onChange={updateField}
              value={values.status}
            >
              {STATUSES.map(status => <option key={status}>{status}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <div className="flex w-full items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-3 dark:border-indigo-900/70 dark:bg-indigo-950/40">
              <CalendarClock aria-hidden="true" className="shrink-0 text-indigo-600 dark:text-indigo-300" size={19} />
              <div className="min-w-0">
                <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">Calculated deadline</p>
                <p className="mt-0.5 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {formatPreviewDate(deadlinePreview)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <label className={labelClass}>
          Notes <span className="font-normal text-slate-400">· optional</span>
          <textarea
            className={`${fieldClass} min-h-24 resize-y`}
            disabled={isSubmitting}
            maxLength={1000}
            name="notes"
            onChange={updateField}
            placeholder="Add context or reminders for this assessment"
            rows={3}
            value={values.notes}
          />
          <span className="mt-1 flex justify-between text-xs text-slate-400">
            {errors.notes && <span className="text-rose-600 dark:text-rose-300">{errors.notes}</span>}
            <span className="ml-auto">{values.notes.length}/1,000</span>
          </span>
        </label>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:justify-end">
          <button
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting && <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />}
            {isSubmitting ? 'Saving…' : assessment ? 'Save changes' : 'Create assessment'}
          </button>
        </div>
        <p className="flex items-center gap-2 text-xs text-slate-400">
          <Clock3 aria-hidden="true" size={14} />
          Received time is saved using your local timezone.
        </p>
      </form>
    </ModalShell>
  )
}
