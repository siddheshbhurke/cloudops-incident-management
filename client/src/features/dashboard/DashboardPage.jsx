import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ArrowUpRight, CheckCircle2, CircleDot, Clock3, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Badge from '../../components/ui/Badge.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import { dashboardService } from './dashboardService.js'
import { severityGroups, statusGroups, zeroFilledSeries } from './dashboardUtils.js'

const severityTone = { Critical: 'red', High: 'amber', Medium: 'blue', Low: 'slate' }
const statusTone = { Open: 'red', 'In Progress': 'blue', Resolved: 'green', Closed: 'slate' }

function formatDate(value) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
}

function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [recentIncidents, setRecentIncidents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const loadDashboard = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [statsResponse, incidentsResponse] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRecentIncidents(),
      ])
      setStats(statsResponse.stats)
      setRecentIncidents(incidentsResponse.incidents || [])
    } catch (requestError) {
      setError(requestError)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => loadDashboard(), 0)
    return () => window.clearTimeout(timer)
  }, [loadDashboard, reloadKey])

  const severityData = useMemo(() => zeroFilledSeries(severityGroups, stats?.bySeverity), [stats])
  const statusData = useMemo(() => zeroFilledSeries(statusGroups, stats?.byStatus), [stats])
  const retry = () => setReloadKey((current) => current + 1)

  if (isLoading) return <DashboardSkeleton />
  if (error) return <ErrorState title="Dashboard unavailable" description={error.message || 'We could not load the latest incident data.'} onRetry={retry} />

  const total = stats?.total || 0

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Operations overview</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Good morning, stay ahead.</h1>
          <p className="mt-2 text-sm text-slate-500">A current view of incidents across your cloud environment.</p>
        </div>
        <Link to="/incidents" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700">View all incidents <ArrowUpRight size={16} /></Link>
      </header>

      <section aria-label="Incident totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard label="Total incidents" value={stats?.total || 0} icon={CircleDot} tone="blue" />
        <KpiCard label="Open incidents" value={stats?.open || 0} icon={AlertTriangle} tone="red" />
        <KpiCard label="In progress" value={stats?.inProgress || 0} icon={Clock3} tone="amber" />
        <KpiCard label="Resolved" value={stats?.resolved || 0} icon={CheckCircle2} tone="green" />
        <KpiCard label="Critical" value={stats?.critical || 0} icon={ShieldAlert} tone="red" />
      </section>

      <section className="grid gap-6 xl:grid-cols-2" aria-label="Incident trends">
        <ChartCard title="Incidents by severity" description="Current distribution across impact levels." data={severityData} color="#dc2626" empty={total === 0} />
        <ChartCard title="Incidents by status" description="Where incidents are in the response lifecycle." data={statusData} color="#2563eb" empty={total === 0} />
      </section>

      <RecentIncidents incidents={recentIncidents} />
    </div>
  )
}

function KpiCard({ label, value, icon: Icon, tone }) {
  const iconStyles = { blue: 'bg-blue-50 text-blue-600', red: 'bg-rose-50 text-rose-600', amber: 'bg-amber-50 text-amber-600', green: 'bg-emerald-50 text-emerald-600' }
  return <Card className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p></div><div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconStyles[tone]}`}><Icon size={19} /></div></div></Card>
}

function ChartCard({ title, description, data, color, empty }) {
  return <Card className="p-5 sm:p-6"><div><h2 className="text-base font-bold text-slate-900">{title}</h2><p className="mt-1 text-sm text-slate-500">{description}</p></div>{empty ? <div className="flex h-64 items-center justify-center text-center text-sm text-slate-400">No incident activity yet.</div> : <div className="mt-5 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: -20 }}><CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} /><Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)' }} /><Bar dataKey="count" name="Incidents" fill={color} radius={[5, 5, 0, 0]} maxBarSize={42} /></BarChart></ResponsiveContainer></div>}</Card>
}

function RecentIncidents({ incidents }) {
  return <Card><div className="flex items-center justify-between border-b border-slate-200 px-5 py-5 sm:px-6"><div><h2 className="text-base font-bold text-slate-900">Recent incidents</h2><p className="mt-1 text-sm text-slate-500">The latest activity across your response queue.</p></div><Link to="/incidents" className="text-sm font-semibold text-blue-600 hover:text-blue-700">View all</Link></div>{incidents.length === 0 ? <EmptyState eyebrow="Incident queue" title="No incidents yet" description="New incidents will appear here once your team starts tracking operational work." /> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-6 py-3 font-semibold">Title</th><th className="px-4 py-3 font-semibold">Severity</th><th className="px-4 py-3 font-semibold">Priority</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Assignee</th><th className="px-6 py-3 font-semibold">Created</th></tr></thead><tbody className="divide-y divide-slate-100">{incidents.map((incident) => <tr key={incident._id} className="group transition hover:bg-slate-50"><td className="px-6 py-4"><Link to={`/incidents/${incident._id}`} className="font-semibold text-slate-800 group-hover:text-blue-600">{incident.title}</Link><p className="mt-1 max-w-xs truncate text-xs text-slate-400">{incident.description}</p></td><td className="px-4 py-4"><Badge tone={severityTone[incident.severity] || 'slate'}>{incident.severity}</Badge></td><td className="px-4 py-4 font-semibold text-slate-600">{incident.priority}</td><td className="px-4 py-4"><Badge tone={statusTone[incident.status] || 'slate'}>{incident.status}</Badge></td><td className="px-4 py-4 text-slate-600">{incident.assignedTo?.name || 'Unassigned'}</td><td className="px-6 py-4 whitespace-nowrap text-slate-500">{formatDate(incident.createdAt)}</td></tr>)}</tbody></table></div>}</Card>
}

function DashboardSkeleton() {
  return <div className="space-y-8" aria-label="Loading dashboard"><div><Skeleton className="h-3 w-32" /><Skeleton className="mt-3 h-9 w-80 max-w-full" /><Skeleton className="mt-3 h-4 w-96 max-w-full" /></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }, (_, index) => <Card key={index} className="p-5"><Skeleton className="h-4 w-28" /><Skeleton className="mt-4 h-9 w-16" /></Card>)}</div><div className="grid gap-6 xl:grid-cols-2">{Array.from({ length: 2 }, (_, index) => <Card key={index} className="p-6"><Skeleton className="h-5 w-48" /><Skeleton className="mt-2 h-4 w-64" /><Skeleton className="mt-6 h-56 w-full" /></Card>)}</div><Card className="p-6"><Skeleton className="h-5 w-40" /><Skeleton className="mt-6 h-52 w-full" /></Card></div>
}

export default DashboardPage
