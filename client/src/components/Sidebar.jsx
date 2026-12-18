import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  LayoutDashboard,
  ListChecks,
  Menu,
  Moon,
  Sun,
  Timer,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import CalendarWidget from './CalendarWidget.jsx'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, count: 'total' },
  { label: 'All Assessments', to: '/assessments', icon: ListChecks, count: 'total' },
  { label: 'Upcoming', to: '/upcoming', icon: CalendarDays, count: 'upcoming' },
  { label: 'Due Soon', to: '/due-soon', icon: Timer, count: 'dueSoon' },
  { label: 'Overdue', to: '/overdue', icon: AlertCircle, count: 'overdue' },
  { label: 'Submitted', to: '/submitted', icon: CheckCircle2, count: 'submitted' },
]

export default function Sidebar({
  counts,
  assessments,
  now,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  selectedDate,
  onSelectDate,
  theme,
  onToggleTheme,
}) {
  return (
    <aside
      aria-label="Main navigation"
      className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-[#111827] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      } ${collapsed ? 'lg:w-[5.25rem]' : 'lg:w-72'}`}
    >
      <div className={`flex h-[76px] items-center border-b border-slate-100 px-5 dark:border-slate-800 ${collapsed ? 'lg:justify-center lg:px-0' : 'justify-between'}`}>
        <NavLink
          aria-label="RoundClock dashboard"
          className="flex items-center gap-3 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-indigo-500"
          onClick={onCloseMobile}
          to="/"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-900/15">
            <Clock3 aria-hidden="true" size={22} />
          </span>
          <span className={collapsed ? 'lg:hidden' : ''}>
            <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-white">
              RoundClock
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">
              Assessment tracker
            </span>
          </span>
        </NavLink>
        <button
          aria-label="Close navigation"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800 lg:hidden"
          onClick={onCloseMobile}
          type="button"
        >
          <ChevronLeft aria-hidden="true" size={18} />
        </button>
        <button
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:hover:bg-slate-800 lg:block"
          onClick={onToggleCollapse}
          type="button"
        >
          {collapsed ? <Menu aria-hidden="true" size={18} /> : <ChevronLeft aria-hidden="true" size={18} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-5">
        <p className={`px-5 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 ${collapsed ? 'lg:hidden' : ''}`}>
          Workspace
        </p>
        <div className="space-y-1 px-3">
          {NAV_ITEMS.map(({ label, to, icon: Icon, count }, index) => (
            <NavLink
              aria-label={`${label}${Number.isFinite(counts[count]) ? `, ${counts[count]}` : ''}`}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                } ${collapsed ? 'lg:justify-center lg:px-0' : ''}`
              }
              end={index < 2}
              key={to}
              onClick={onCloseMobile}
              title={collapsed ? label : undefined}
              to={to}
            >
              <Icon aria-hidden="true" className="shrink-0" size={18} />
              <span className={collapsed ? 'lg:hidden' : 'min-w-0 flex-1'}>{label}</span>
              <span className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold text-slate-500 group-[.active]:bg-white/70 group-[.active]:text-indigo-700 dark:text-slate-400 dark:group-[.active]:text-indigo-200 ${collapsed ? 'lg:hidden' : ''}`}>
                {counts[count] || 0}
              </span>
            </NavLink>
          ))}
        </div>

        {!collapsed && (
          <>
            <div className="mx-5 my-5 border-t border-slate-100 dark:border-slate-800" />
            <CalendarWidget
              assessments={assessments}
              now={now}
              onSelectDate={onSelectDate}
              selectedDate={selectedDate}
            />
          </>
        )}
      </nav>

      <div className={`border-t border-slate-100 p-3 dark:border-slate-800 ${collapsed ? 'lg:px-2' : ''}`}>
        <button
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800 ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
          onClick={onToggleTheme}
          type="button"
        >
          {theme === 'dark' ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
          <span className={collapsed ? 'lg:hidden' : ''}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
        {!collapsed && (
          <p className="px-3 pb-1 pt-3 text-[11px] text-slate-400">
            Stay ahead of every deadline.
          </p>
        )}
      </div>
    </aside>
  )
}
