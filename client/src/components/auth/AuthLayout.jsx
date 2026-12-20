import { ShieldCheck } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'

function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#111c2d] lg:grid lg:grid-cols-[minmax(360px,0.9fr)_1.1fr]">
      <aside className="hidden flex-col justify-between bg-[#111c2d] p-10 text-white lg:flex xl:p-16">
        <Link to="/login" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-lg font-bold">C</div>
          <div><p className="font-semibold">CloudOps</p><p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Incident control</p></div>
        </Link>
        <div className="max-w-md">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-300">Operational clarity</p>
          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight xl:text-5xl">Keep every incident moving forward.</h1>
          <p className="mt-6 max-w-sm text-base leading-7 text-slate-400">A focused workspace for triage, ownership, and resolution across your cloud operations.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={15} className="text-emerald-400" /> Secure operations workspace</div>
      </aside>
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 sm:px-6">
        <div className="w-full max-w-md"><div className="mb-8 flex items-center gap-3 lg:hidden"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">C</div><span className="font-semibold text-slate-900">CloudOps</span></div><Outlet /></div>
      </main>
    </div>
  )
}

export default AuthLayout
