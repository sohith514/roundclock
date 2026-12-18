import {
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react'

const selectClass =
  'min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-indigo-500 dark:focus:ring-indigo-950'

export default function FilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  urgency,
  onUrgencyChange,
  sort,
  onSortChange,
  selectedDate,
  onClear,
  viewMode,
  onViewModeChange,
}) {
  return (
    <section aria-label="Assessment filters" className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm shadow-slate-900/[0.025] dark:border-slate-800 dark:bg-slate-900 sm:p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search company or role</span>
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
          <input
            className="min-h-10 w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-950"
            onChange={event => onSearchChange(event.target.value)}
            placeholder="Search company or role"
            type="search"
            value={search}
          />
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:flex">
          <label>
            <span className="sr-only">Filter by status</span>
            <select className={`${selectClass} w-full xl:w-auto`} onChange={event => onStatusChange(event.target.value)} value={status}>
              <option value="">All statuses</option>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Submitted</option>
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by urgency</span>
            <select className={`${selectClass} w-full xl:w-auto`} onChange={event => onUrgencyChange(event.target.value)} value={urgency}>
              <option value="">All urgency</option>
              <option>Upcoming</option>
              <option>Due Soon</option>
              <option>Overdue</option>
              <option>Submitted</option>
            </select>
          </label>
          <label>
            <span className="sr-only">Sort assessments</span>
            <select className={`${selectClass} w-full xl:w-auto`} onChange={event => onSortChange(event.target.value)} value={sort}>
              <option value="deadline">Nearest deadline</option>
              <option value="recent">Recently received</option>
              <option value="company">Company A–Z</option>
            </select>
          </label>
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            onClick={onClear}
            type="button"
          >
            <RotateCcw aria-hidden="true" size={15} />
            <span className="sm:hidden xl:inline">Clear</span>
          </button>
        </div>
      </div>
      {(selectedDate || search || status || urgency) && (
        <p className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <SlidersHorizontal aria-hidden="true" size={14} />
          {selectedDate ? `Showing deadlines for ${new Date(`${selectedDate}T12:00:00`).toLocaleDateString()}` : 'Filters are active'}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
        <span className="text-xs font-medium text-slate-400">Display</span>
        <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          <button
            aria-label="Table view"
            aria-pressed={viewMode === 'table'}
            className={`rounded-md p-1.5 transition ${viewMode === 'table' ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300' : 'text-slate-500'}`}
            onClick={() => onViewModeChange('table')}
            type="button"
          >
            <List aria-hidden="true" size={16} />
          </button>
          <button
            aria-label="Card view"
            aria-pressed={viewMode === 'cards'}
            className={`rounded-md p-1.5 transition ${viewMode === 'cards' ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300' : 'text-slate-500'}`}
            onClick={() => onViewModeChange('cards')}
            type="button"
          >
            <LayoutGrid aria-hidden="true" size={16} />
          </button>
        </div>
      </div>
    </section>
  )
}
