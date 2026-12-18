import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  ClipboardList,
  Clock3,
  Timer,
} from 'lucide-react'

function ProgressRing({ value }) {
  const radius = 15
  const circumference = 2 * Math.PI * radius
  const percentage = Math.min(100, Math.max(0, Number(value) || 0))

  return (
    <div className="relative flex size-12 shrink-0 items-center justify-center">
      <svg aria-hidden="true" className="-rotate-90" viewBox="0 0 40 40">
        <circle cx="20" cy="20" fill="none" r={radius} stroke="currentColor" strokeWidth="3" className="text-slate-100 dark:text-slate-800" />
        <circle
          cx="20"
          cy="20"
          fill="none"
          r={radius}
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percentage / 100)}
          strokeLinecap="round"
          strokeWidth="3"
          className="text-indigo-600 dark:text-indigo-400"
        />
      </svg>
      <span className="absolute text-[10px] font-bold text-slate-700 dark:text-slate-200">
        {Math.round(percentage)}%
      </span>
    </div>
  )
}

const cards = [
  {
    label: 'Total assessments',
    key: 'totalAssessments',
    icon: ClipboardList,
    tone: 'indigo',
  },
  {
    label: 'Pending',
    key: 'pendingAssessments',
    icon: CircleDashed,
    tone: 'slate',
  },
  {
    label: 'In progress',
    key: 'inProgressAssessments',
    icon: Clock3,
    tone: 'blue',
  },
  {
    label: 'Submitted',
    key: 'submittedAssessments',
    icon: CheckCircle2,
    tone: 'green',
  },
  {
    label: 'Due soon',
    key: 'dueSoonAssessments',
    icon: Timer,
    tone: 'amber',
  },
  {
    label: 'Overdue',
    key: 'overdueAssessments',
    icon: AlertTriangle,
    tone: 'rose',
  },
]

const toneClasses = {
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300',
  slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-300',
  green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300',
}

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.025] dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <span className={`flex size-10 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
          <Icon aria-hidden="true" size={19} />
        </span>
        <ArrowUpRight aria-hidden="true" className="text-slate-300 dark:text-slate-700" size={16} />
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        {Number(value) || 0}
      </p>
      <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">{label}</p>
    </article>
  )
}

export default function StatisticsGrid({ stats }) {
  return (
    <section aria-label="Assessment statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {cards.map(card => <StatCard {...card} key={card.key} value={stats[card.key]} />)}
      <article className="col-span-2 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.025] dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div>
          <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {Number(stats.submissionPercentage) || 0}%
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
            Submission rate
          </p>
          <p className="mt-3 text-xs leading-5 text-slate-400">
            Assessments completed so far
          </p>
        </div>
        <ProgressRing value={stats.submissionPercentage} />
      </article>
    </section>
  )
}
