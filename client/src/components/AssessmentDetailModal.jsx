import { CalendarClock, Clock3, PencilLine } from 'lucide-react'
import { getCountdown } from '../utils/assessmentTime.js'
import ModalShell from './ModalShell.jsx'

function formatDateTime(value) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return 'Not available'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function Badge({ children, tone }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    indigo: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  }
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  )
}

export default function AssessmentDetailModal({
  assessment,
  now,
  onClose,
  onEdit,
}) {
  return (
    <ModalShell onClose={onClose} title="Assessment details">
      <div className="space-y-6 p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {assessment.company.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-xl font-semibold text-slate-900 dark:text-white">
              {assessment.company}
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{assessment.role}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="blue">{assessment.status}</Badge>
              <Badge tone="indigo">{assessment.urgency}</Badge>
            </div>
          </div>
        </div>

        <dl className="grid gap-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/70 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Received</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
              {formatDateTime(assessment.receivedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Deadline</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
              {formatDateTime(assessment.dueAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Time remaining</dt>
            <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
              <Clock3 aria-hidden="true" className="text-indigo-500" size={15} />
              {getCountdown(assessment.dueAt, now, assessment.status)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Duration</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
              {assessment.durationHours} hours
            </dd>
          </div>
        </dl>

        <div>
          <h4 className="text-xs font-medium uppercase tracking-wide text-slate-400">Notes</h4>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
            {assessment.notes || 'No notes added.'}
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <CalendarClock aria-hidden="true" size={14} />
            Deadline updates when received time or duration changes.
          </div>
          <button
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            onClick={onEdit}
            type="button"
          >
            <PencilLine aria-hidden="true" size={15} />
            Edit assessment
          </button>
        </div>
      </div>
    </ModalShell>
  )
}
