import { AlertCircle, RefreshCw } from 'lucide-react'
import Button from './Button.jsx'

function ErrorState({ title = 'Unable to load this view', description, onRetry }) {
  return (
    <div role="alert" className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 px-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600"><AlertCircle size={21} /></div>
      <h2 className="mt-4 text-base font-bold text-slate-900">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{description}</p>
      {onRetry && <Button variant="secondary" size="sm" className="mt-5" onClick={onRetry}><RefreshCw size={15} /> Retry</Button>}
    </div>
  )
}

export default ErrorState
