export function StatSkeletons() {
  return (
    <div aria-label="Loading assessment statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 7 }, (_, index) => (
        <div className={`animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${index === 6 ? 'col-span-2' : ''}`} key={index}>
          <div className="size-10 rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="mt-4 h-7 w-16 rounded bg-slate-100 dark:bg-slate-800" />
          <div className="mt-2 h-4 w-28 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  )
}

export function ListSkeleton() {
  return (
    <div aria-label="Loading assessments" className="space-y-3 p-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div className="animate-pulse rounded-xl border border-slate-100 p-4 dark:border-slate-800" key={index}>
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-slate-100 dark:bg-slate-800" />
            <div className="space-y-2">
              <div className="h-4 w-36 rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-3 w-24 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
          <div className="mt-4 h-12 rounded-lg bg-slate-100 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  )
}
