import { useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowDownWideNarrow,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
} from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AssessmentDetailModal from '../components/AssessmentDetailModal.jsx'
import AssessmentFormModal from '../components/AssessmentFormModal.jsx'
import AssessmentList from '../components/AssessmentList.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import FilterBar from '../components/FilterBar.jsx'
import { ListSkeleton, StatSkeletons } from '../components/LoadingState.jsx'
import Sidebar from '../components/Sidebar.jsx'
import StatisticsGrid from '../components/StatisticsGrid.jsx'
import { useDashboardData } from '../hooks/useDashboardData.js'
import { assessmentService } from '../services/assessmentService.js'
import {
  getUrgency,
} from '../utils/assessmentTime.js'
import { filterAndSortAssessments } from '../utils/assessmentFilters.js'
import { getApiErrorMessage } from '../utils/apiError.js'

const PAGE_SIZE = 8

const ROUTE_VIEWS = {
  '/': { title: 'Dashboard', subtitle: 'A clear view of your recruitment assessment pipeline.' },
  '/assessments': { title: 'All assessments', subtitle: 'Manage every assessment and stay ahead of deadlines.' },
  '/upcoming': { title: 'Upcoming', subtitle: 'Assessments with deadlines more than 24 hours away.' },
  '/due-soon': { title: 'Due soon', subtitle: 'Assessments due within the next 24 hours.' },
  '/overdue': { title: 'Overdue', subtitle: 'Assessments that have passed their deadline.' },
  '/submitted': { title: 'Submitted', subtitle: 'Completed recruitment assessments.' },
}

function EmptyState({ hasFilters, onClear, onAdd }) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
        {hasFilters ? <Search aria-hidden="true" size={25} /> : <Clock3 aria-hidden="true" size={25} />}
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
        {hasFilters ? 'No assessments match these filters' : 'Your assessment list is clear'}
      </h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
        {hasFilters
          ? 'Try adjusting your search or clearing the active filters.'
          : 'Add your first assessment to keep its timeline and deadline in view.'}
      </p>
      <button
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        onClick={hasFilters ? onClear : onAdd}
        type="button"
      >
        {hasFilters ? <ArrowDownWideNarrow aria-hidden="true" size={16} /> : <Plus aria-hidden="true" size={16} />}
        {hasFilters ? 'Clear filters' : 'Add assessment'}
      </button>
    </div>
  )
}

function ApiErrorState({ error, onRetry }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
        <AlertCircle aria-hidden="true" size={25} />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">We couldn’t load your dashboard</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">{error}</p>
      <p className="mt-2 text-xs text-slate-400">Confirm the API is running and VITE_API_URL points to its /api base.</p>
      <button
        className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        onClick={onRetry}
        type="button"
      >
        Retry connection
      </button>
    </div>
  )
}

function Pagination({ page, pages, total, onPageChange }) {
  if (pages <= 1) return null
  const firstItem = (page - 1) * PAGE_SIZE + 1
  const lastItem = Math.min(page * PAGE_SIZE, total)

  return (
    <nav aria-label="Assessment pages" className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{firstItem}–{lastItem}</span> of{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{total}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          aria-label="Previous page"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          type="button"
        >
          <ChevronLeft aria-hidden="true" size={16} />
        </button>
        <span className="min-w-16 text-center text-xs font-medium text-slate-600 dark:text-slate-300">
          Page {page} of {pages}
        </span>
        <button
          aria-label="Next page"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          disabled={page === pages}
          onClick={() => onPageChange(page + 1)}
          type="button"
        >
          <ChevronRight aria-hidden="true" size={16} />
        </button>
      </div>
    </nav>
  )
}

export default function DashboardPage({ theme, toggleTheme }) {
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = ROUTE_VIEWS[location.pathname] ? location.pathname : '/'
  const view = ROUTE_VIEWS[pathname]
  const {
    assessments,
    stats,
    now,
    loading,
    error,
    hasLoaded,
    refresh,
    retry,
  } = useDashboardData()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [urgencyFilter, setUrgencyFilter] = useState('')
  const [sort, setSort] = useState('deadline')
  const [selectedDate, setSelectedDate] = useState('')
  const [viewMode, setViewMode] = useState('table')
  const [page, setPage] = useState(1)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [modal, setModal] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const liveStats = useMemo(() => {
    if (!stats) return null
    const liveUrgencies = assessments.map(assessment => getUrgency(assessment, now))
    return {
      ...stats,
      dueSoonAssessments: liveUrgencies.filter(value => value === 'Due Soon').length,
      overdueAssessments: liveUrgencies.filter(value => value === 'Overdue').length,
    }
  }, [assessments, now, stats])

  const counts = useMemo(() => {
    const result = {
      total: assessments.length,
      upcoming: 0,
      dueSoon: 0,
      overdue: 0,
      submitted: 0,
    }
    for (const assessment of assessments) {
      const urgency = getUrgency(assessment, now)
      if (urgency === 'Upcoming') result.upcoming += 1
      if (urgency === 'Due Soon') result.dueSoon += 1
      if (urgency === 'Overdue') result.overdue += 1
      if (assessment.status === 'Submitted') result.submitted += 1
    }
    return result
  }, [assessments, now])

  const scopedUrgency =
    pathname === '/upcoming'
      ? 'Upcoming'
      : pathname === '/due-soon'
        ? 'Due Soon'
        : pathname === '/overdue'
          ? 'Overdue'
          : ''
  const scope = pathname === '/submitted' ? 'Submitted' : scopedUrgency
  const filteredAssessments = useMemo(
    () =>
      filterAndSortAssessments(
        assessments,
        {
          search: query,
          status: statusFilter,
          urgency: urgencyFilter,
          deadlineDate: selectedDate,
          scope,
          sort,
        },
        now
      ),
    [
      assessments,
      now,
      query,
      scope,
      selectedDate,
      sort,
      statusFilter,
      urgencyFilter,
    ]
  )

  const pageCount = Math.max(1, Math.ceil(filteredAssessments.length / PAGE_SIZE))
  const pageAssessments = filteredAssessments.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = Boolean(query || statusFilter || urgencyFilter || selectedDate)
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(now)

  function clearFilters() {
    setQuery('')
    setStatusFilter('')
    setUrgencyFilter('')
    setSelectedDate('')
    setPage(1)
    if (pathname !== '/' && pathname !== '/assessments') navigate('/assessments')
  }

  function openForm(assessment = null) {
    setModal({ type: 'form', assessment })
  }

  async function openDetails(assessment) {
    setDetailLoading(true)
    try {
      const details = await assessmentService.get(assessment._id)
      setModal({ type: 'details', assessment: details })
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError))
    } finally {
      setDetailLoading(false)
    }
  }

  async function saveAssessment(payload) {
    const editing = modal?.assessment
    try {
      if (editing) {
        await assessmentService.update(editing._id, payload)
        toast.success('Assessment updated.')
      } else {
        await assessmentService.create(payload)
        toast.success('Assessment added.')
      }
      try {
        await refresh()
      } catch {
        toast.error('Your change was saved, but the latest list could not be loaded.')
      }
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError))
      throw requestError
    }
  }

  async function deleteAssessment() {
    const assessment = modal?.assessment
    try {
      await assessmentService.remove(assessment._id)
      toast.success('Assessment deleted.')
      try {
        await refresh()
      } catch {
        toast.error('The assessment was deleted, but the latest list could not be loaded.')
      }
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError))
      throw requestError
    }
  }

  async function markSubmitted(assessment) {
    try {
      await assessmentService.update(assessment._id, { status: 'Submitted' })
      toast.success(`${assessment.company} marked as submitted.`)
      try {
        await refresh()
      } catch {
        toast.error('The update was saved, but the latest list could not be loaded.')
      }
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError))
    }
  }

  const actionHandlers = {
    onView: openDetails,
    onEdit: assessment => openForm(assessment),
    onDelete: assessment => setModal({ type: 'delete', assessment }),
    onSubmit: markSubmitted,
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {mobileOpen && (
        <button
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          type="button"
        />
      )}
      <div className="flex min-h-screen">
        <Sidebar
          assessments={assessments}
          collapsed={collapsed}
          counts={counts}
          now={now}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          onSelectDate={date => {
            setSelectedDate(date)
            setPage(1)
          }}
          onToggleCollapse={() => setCollapsed(current => !current)}
          onToggleTheme={toggleTheme}
          selectedDate={selectedDate}
          theme={theme}
        />

        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-[1600px] px-4 pb-10 sm:px-6 lg:px-8">
            <header className="flex flex-col gap-5 border-b border-slate-200 py-5 dark:border-slate-800 sm:py-6 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-start gap-3">
                <button
                  aria-label="Open navigation"
                  className="mt-1 rounded-lg p-2 text-slate-500 hover:bg-white focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-900 lg:hidden"
                  onClick={() => setMobileOpen(true)}
                  type="button"
                >
                  <Menu aria-hidden="true" size={20} />
                </button>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{dateLabel}</p>
                  <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[28px]">
                    {view.title}
                  </h1>
                  <p className="mt-1 hidden text-sm text-slate-500 dark:text-slate-400 sm:block">{view.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <label className="relative min-w-0 flex-1 xl:w-64 xl:flex-none">
                  <span className="sr-only">Search assessments by company or role</span>
                  <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-950"
                    onChange={event => {
                      setQuery(event.target.value)
                      setPage(1)
                    }}
                    placeholder="Search assessments"
                    type="search"
                    value={query}
                  />
                </label>
                <button
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  onClick={toggleTheme}
                  type="button"
                >
                  {theme === 'dark' ? <Sun aria-hidden="true" size={17} /> : <Moon aria-hidden="true" size={17} />}
                </button>
                <button
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-4"
                  onClick={() => openForm()}
                  type="button"
                >
                  <Plus aria-hidden="true" size={17} />
                  <span className="hidden sm:inline">Add assessment</span>
                  <span className="sm:hidden">Add</span>
                </button>
              </div>
            </header>

            {error && hasLoaded && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200" role="status">
                <span>{error} Showing the last loaded data.</span>
                <button className="font-semibold underline underline-offset-2" onClick={retry} type="button">
                  Retry
                </button>
              </div>
            )}

            {!hasLoaded && loading ? (
              <div className="space-y-6 pt-6">
                <StatSkeletons />
                <div className="h-16 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
                <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <ListSkeleton />
                </div>
              </div>
            ) : !hasLoaded ? (
              <ApiErrorState error={error} onRetry={retry} />
            ) : (
              <div className="space-y-6 pt-5 sm:pt-6">
                {liveStats && <StatisticsGrid stats={liveStats} />}

                <FilterBar
                  onClear={clearFilters}
                  onSearchChange={value => {
                    setQuery(value)
                    setPage(1)
                  }}
                  onSortChange={value => {
                    setSort(value)
                    setPage(1)
                  }}
                  onStatusChange={value => {
                    setStatusFilter(value)
                    setPage(1)
                  }}
                  onUrgencyChange={value => {
                    setUrgencyFilter(value)
                    setPage(1)
                  }}
                  onViewModeChange={setViewMode}
                  search={query}
                  selectedDate={selectedDate}
                  sort={sort}
                  status={statusFilter}
                  urgency={urgencyFilter}
                  viewMode={viewMode}
                />

                <section aria-label="Assessment list" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.025] dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:px-5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                        <CalendarDays aria-hidden="true" size={17} />
                      </span>
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Assessment timeline</h2>
                        <p className="text-xs text-slate-400">{filteredAssessments.length} result{filteredAssessments.length === 1 ? '' : 's'}</p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-400">
                      <CheckCircle2 aria-hidden="true" className="mr-1 inline text-emerald-500 dark:text-emerald-300" size={14} />
                      Synced with your assessment records
                    </span>
                  </div>

                  {loading && (
                    <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400" role="status">
                      <span className="size-1.5 animate-pulse rounded-full bg-indigo-500" />
                      Updating records…
                    </div>
                  )}

                  {filteredAssessments.length === 0 ? (
                    <EmptyState
                      hasFilters={hasFilters || pathname !== '/'}
                      onAdd={() => openForm()}
                      onClear={clearFilters}
                    />
                  ) : (
                    <>
                      <AssessmentList
                        actions={actionHandlers}
                        assessments={pageAssessments}
                        now={now}
                        viewMode={viewMode}
                      />
                      <Pagination
                        onPageChange={setPage}
                        page={page}
                        pages={pageCount}
                        total={filteredAssessments.length}
                      />
                    </>
                  )}
                </section>
              </div>
            )}
          </div>
        </main>
      </div>

      {modal?.type === 'form' && (
        <AssessmentFormModal
          assessment={modal.assessment}
          onClose={() => setModal(null)}
          onSubmit={saveAssessment}
        />
      )}
      {modal?.type === 'details' && (
        <AssessmentDetailModal
          assessment={modal.assessment}
          now={now}
          onClose={() => setModal(null)}
          onEdit={() => openForm(modal.assessment)}
        />
      )}
      {modal?.type === 'delete' && (
        <ConfirmDialog
          assessment={modal.assessment}
          onClose={() => setModal(null)}
          onConfirm={deleteAssessment}
        />
      )}
      {detailLoading && (
        <div className="sr-only" role="status">Loading assessment details…</div>
      )}
    </div>
  )
}
