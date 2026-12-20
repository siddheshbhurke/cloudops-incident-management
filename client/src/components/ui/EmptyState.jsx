import { Inbox } from 'lucide-react'

function EmptyState({ eyebrow = 'Nothing here yet', title, description, action }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Inbox size={25} /></div>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">{eyebrow}</p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export default EmptyState
