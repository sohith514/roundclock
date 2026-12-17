import { Clock3 } from 'lucide-react'

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100">
      <section className="max-w-xl text-center">
        <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">
          <Clock3 aria-hidden="true" size={28} />
        </div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
          RoundClock
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Your assessment timeline, in one place.
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-400">
          The project foundation is ready. Assessment tracking and deadline
          management will be built in the next phase.
        </p>
      </section>
    </main>
  )
}

export default App
