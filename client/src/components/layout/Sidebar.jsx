import { Activity, BarChart3, ClipboardList, LogOut, Settings } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/useAuth.js'

const navigation = [
  { label: 'Overview', to: '/dashboard', icon: BarChart3, roles: ['Admin', 'Engineer'] },
  { label: 'Incidents', to: '/incidents', icon: ClipboardList, roles: ['Admin', 'Engineer'] },
]

function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth()

  return (
    <div className="flex h-full min-h-screen flex-col bg-[#111c2d] px-4 py-5 text-slate-300 shadow-2xl shadow-slate-950/10">
      <div className="flex items-center gap-3 px-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-lg font-bold text-white shadow-lg shadow-blue-950/30">C</div>
        <div>
          <p className="font-semibold tracking-tight text-white">CloudOps</p>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">Incident control</p>
        </div>
      </div>

      <div className="mt-10 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Workspace</div>
      <nav className="mt-3 space-y-1" aria-label="Primary navigation">
        {navigation.filter(({ roles }) => roles.includes(user?.role)).map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive ? 'bg-blue-500/15 text-blue-200' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? 'text-blue-300' : 'text-slate-500 group-hover:text-slate-300'} />
                <span>{label}</span>
                {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-300" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <Activity size={15} className="text-emerald-400" />
            Systems operational
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">The control plane is ready for your next incident.</p>
        </div>
        <div className="border-t border-white/10 px-3 pt-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-slate-200">{user?.name?.slice(0, 1).toUpperCase()}</div>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-200">{user?.name}</p><p className="text-[11px] text-slate-500">{user?.role}</p></div>
            <button type="button" onClick={logout} className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white" aria-label="Log out" title="Log out"><LogOut size={16} /></button>
          </div>
          <div className="mt-4 flex items-center justify-between text-slate-500"><span className="text-xs">Operations console</span><Settings size={16} aria-label="Settings" /></div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
