import {
  Check,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react'
import { getCountdown, getUrgency } from '../utils/assessmentTime.js'

function formatDateTime(value, options = {}) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return 'Not available'
  return new Intl.DateTimeFormat(undefined, options).format(date)
}

function Badge({ children, className }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${className}`}>
      {children}
    </span>
  )
}

function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    'In Progress': 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    Submitted: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  }
  return <Badge className={styles[status] || styles.Pending}>{status}</Badge>
}

function UrgencyBadge({ urgency }) {
  const styles = {
    Upcoming: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
    'Due Soon': 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    Overdue: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    Submitted: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  }
  return <Badge className={styles[urgency] || styles.Upcoming}>{urgency}</Badge>
}

function AssessmentActions({ assessment, onView, onEdit, onDelete, onSubmit }) {
  const actions = [
    { label: 'View details', icon: Eye, onClick: onView, style: 'text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800' },
    { label: 'Edit assessment', icon: Pencil, onClick: onEdit, style: 'text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800' },
    ...(assessment.status === 'Submitted'
      ? []
      : [{ label: 'Mark as submitted', icon: Check, onClick: onSubmit, style: 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/50' }]),
    { label: 'Delete assessment', icon: Trash2, onClick: onDelete, style: 'text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50' },
  ]

  return (
    <div className="flex items-center gap-1">
      {actions.map(({ label, icon: Icon, onClick, style }) => (
        <button
          aria-label={`${label}: ${assessment.company}`}
          className={`rounded-lg p-2 transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${style}`}
          key={label}
          onClick={() => onClick(assessment)}
          title={label}
          type="button"
        >
          <Icon aria-hidden="true" size={15} />
        </button>
      ))}
    </div>
  )
}

function CompanyAvatar({ company }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xs font-bold uppercase text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
      {company.trim().slice(0, 2) || '—'}
    </span>
  )
}

function AssessmentCard({ assessment, now, actions }) {
  const urgency = getUrgency(assessment, now)
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start gap-3">
        <CompanyAvatar company={assessment.company} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">{assessment.company}</h3>
          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{assessment.role}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <StatusBadge status={assessment.status} />
            <UrgencyBadge urgency={urgency} />
          </div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Received</p>
          <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
            {formatDateTime(assessment.receivedAt, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Deadline</p>
          <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
            {formatDateTime(assessment.dueAt, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
          </p>
        </div>
        <div className="col-span-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Time remaining</p>
          <p className={`mt-1 text-xs font-semibold ${urgency === 'Overdue' ? 'text-rose-600 dark:text-rose-300' : 'text-slate-700 dark:text-slate-300'}`}>
            {getCountdown(assessment.dueAt, now, assessment.status)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex justify-end border-t border-slate-100 pt-2 dark:border-slate-800">
        <AssessmentActions assessment={assessment} {...actions} />
      </div>
    </article>
  )
}

function AssessmentTable({ assessments, now, actions }) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[950px] border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-100 dark:border-slate-800">
            {['Company / role', 'Received', 'Deadline', 'Remaining', 'Status', 'Urgency', 'Actions'].map(label => (
              <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 first:pl-5" key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {assessments.map(assessment => {
            const urgency = getUrgency(assessment, now)
            return (
              <tr className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40" key={assessment._id}>
                <td className="px-4 py-3.5 first:pl-5">
                  <div className="flex items-center gap-3">
                    <CompanyAvatar company={assessment.company} />
                    <div className="min-w-0">
                      <p className="max-w-52 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{assessment.company}</p>
                      <p className="mt-0.5 max-w-52 truncate text-xs text-slate-500 dark:text-slate-400">{assessment.role}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                  {formatDateTime(assessment.receivedAt, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                  {formatDateTime(assessment.dueAt, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                </td>
                <td className={`px-4 py-3.5 text-xs font-semibold ${urgency === 'Overdue' ? 'text-rose-600 dark:text-rose-300' : 'text-slate-700 dark:text-slate-200'}`}>
                  {getCountdown(assessment.dueAt, now, assessment.status)}
                </td>
                <td className="px-4 py-3.5"><StatusBadge status={assessment.status} /></td>
                <td className="px-4 py-3.5"><UrgencyBadge urgency={urgency} /></td>
                <td className="px-3 py-3.5"><AssessmentActions assessment={assessment} {...actions} /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default function AssessmentList({
  assessments,
  now,
  viewMode,
  actions,
}) {
  return (
    <>
      {viewMode === 'table' ? (
        <AssessmentTable assessments={assessments} actions={actions} now={now} />
      ) : (
        <div className="hidden grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3 md:grid">
          {assessments.map(assessment => (
            <AssessmentCard
              assessment={assessment}
              actions={actions}
              key={assessment._id}
              now={now}
            />
          ))}
        </div>
      )}
      <div className="space-y-3 p-3 md:hidden">
        {assessments.map(assessment => (
          <AssessmentCard
            assessment={assessment}
            actions={actions}
            key={assessment._id}
            now={now}
          />
        ))}
      </div>
    </>
  )
}
