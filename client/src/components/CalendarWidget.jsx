import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getLocalDateKey } from '../utils/assessmentTime.js'

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function getCalendarDates(month) {
  const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1)
  const mondayOffset = (firstOfMonth.getDay() + 6) % 7
  const firstVisible = new Date(
    month.getFullYear(),
    month.getMonth(),
    1 - mondayOffset
  )

  return Array.from({ length: 42 }, (_, index) =>
    new Date(
      firstVisible.getFullYear(),
      firstVisible.getMonth(),
      firstVisible.getDate() + index
    )
  )
}

export default function CalendarWidget({
  assessments,
  now,
  selectedDate,
  onSelectDate,
}) {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const dates = useMemo(() => getCalendarDates(month), [month])
  const deadlineCounts = useMemo(() => {
    const counts = new Map()
    for (const assessment of assessments) {
      if (assessment.status === 'Submitted') continue
      const key = getLocalDateKey(assessment.dueAt)
      if (key) counts.set(key, (counts.get(key) || 0) + 1)
    }
    return counts
  }, [assessments])
  const todayKey = getLocalDateKey(now)
  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(month)

  function changeMonth(amount) {
    setMonth(current => new Date(current.getFullYear(), current.getMonth() + amount, 1))
  }

  return (
    <section aria-label="Deadline calendar" className="px-4 pb-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
          Mini calendar
        </h2>
        <div className="flex items-center gap-1">
          <button
            aria-label="Previous month"
            className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800 dark:hover:text-white"
            onClick={() => changeMonth(-1)}
            type="button"
          >
            <ChevronLeft aria-hidden="true" size={15} />
          </button>
          <button
            aria-label="Next month"
            className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800 dark:hover:text-white"
            onClick={() => changeMonth(1)}
            type="button"
          >
            <ChevronRight aria-hidden="true" size={15} />
          </button>
        </div>
      </div>
      <p className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">{monthLabel}</p>
      <div aria-label="Weekdays" className="mb-1 grid grid-cols-7 text-center">
        {WEEKDAYS.map((day, index) => (
          <span className="py-1 text-[10px] font-semibold text-slate-400" key={`${day}-${index}`}>
            {day}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {dates.map(date => {
          const dateKey = getLocalDateKey(date)
          const isCurrentMonth = date.getMonth() === month.getMonth()
          const isSelected = selectedDate === dateKey
          const isToday = todayKey === dateKey
          const deadlineCount = deadlineCounts.get(dateKey) || 0

          return (
            <button
              aria-label={`${date.toLocaleDateString()}${deadlineCount ? `, ${deadlineCount} deadline${deadlineCount === 1 ? '' : 's'}` : ''}`}
              aria-pressed={isSelected}
              className={`relative mx-auto flex size-8 items-center justify-center rounded-full text-xs transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-500 ${
                isSelected
                  ? 'bg-indigo-600 font-semibold text-white'
                  : isToday
                    ? 'ring-1 ring-indigo-500 text-indigo-700 dark:text-indigo-300'
                    : isCurrentMonth
                      ? 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      : 'text-slate-300 hover:bg-slate-100 dark:text-slate-600 dark:hover:bg-slate-800'
              }`}
              key={dateKey}
              onClick={() => onSelectDate(isSelected ? '' : dateKey)}
              type="button"
            >
              {date.getDate()}
              {deadlineCount > 0 && (
                <span
                  className={`absolute bottom-1 size-1 rounded-full ${
                    isSelected ? 'bg-white' : 'bg-rose-500'
                  }`}
                />
              )}
            </button>
          )
        })}
      </div>
      <p className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-rose-500" />
        Deadlines · select a date to filter
      </p>
      {selectedDate && (
        <button
          className="mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-indigo-300"
          onClick={() => onSelectDate('')}
          type="button"
        >
          Clear date filter
        </button>
      )}
    </section>
  )
}
