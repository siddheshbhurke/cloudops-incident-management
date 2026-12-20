import { AlertTriangle, X } from 'lucide-react'
import Button from './Button.jsx'

function ConfirmDialog({ open, title = 'Confirm action', description, confirmLabel = 'Confirm', onConfirm, onCancel, busy = false }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4" role="presentation" onMouseDown={onCancel}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><AlertTriangle size={20} /></div>
          <Button variant="ghost" size="icon" label="Close dialog" onClick={onCancel}><X size={18} /></Button>
        </div>
        <h2 id="confirm-dialog-title" className="mt-5 text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
