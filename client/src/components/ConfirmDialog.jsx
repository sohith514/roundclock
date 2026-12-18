import { AlertTriangle, LoaderCircle, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { getApiErrorMessage } from '../utils/apiError.js'
import ModalShell from './ModalShell.jsx'

export default function ConfirmDialog({ assessment, onClose, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')

  async function handleConfirm() {
    if (isDeleting) return
    setIsDeleting(true)
    setError('')
    try {
      await onConfirm()
      onClose()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ModalShell
      closeDisabled={isDeleting}
      onClose={onClose}
      size="max-w-md"
      title="Delete assessment?"
    >
      <div className="p-6 sm:p-7">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
          <AlertTriangle aria-hidden="true" size={22} />
        </div>
        <p className="mt-4 text-center text-sm leading-6 text-slate-600 dark:text-slate-300">
          This will permanently delete the assessment for{' '}
          <strong className="font-semibold text-slate-900 dark:text-white">{assessment.company}</strong>.
          This action cannot be undone.
        </p>
        {error && <p className="mt-3 text-center text-sm text-rose-600 dark:text-rose-300" role="alert">{error}</p>}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <button
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            disabled={isDeleting}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:opacity-60"
            disabled={isDeleting}
            onClick={handleConfirm}
            type="button"
          >
            {isDeleting
              ? <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
              : <Trash2 aria-hidden="true" size={16} />}
            {isDeleting ? 'Deleting…' : 'Delete assessment'}
          </button>
        </div>
      </div>
    </ModalShell>
  )
}
