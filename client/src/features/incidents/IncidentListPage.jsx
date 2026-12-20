
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Filter,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import { incidentService } from './incidentService.js'

const PAGE_SIZE = 10

const statusStyles = {
  Open: 'bg-blue-50 text-blue-700 ring-blue-200',
  'In Progress': 'bg-amber-50 text-amber-700 ring-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Closed: 'bg-slate-100 text-slate-600 ring-slate-200',
}

const severityStyles = {
  Critical: 'bg-red-50 text-red-700 ring-red-200',
  High: 'bg-orange-50 text-orange-700 ring-orange-200',
  Medium: 'bg-yellow-50 text-yellow-700 ring-yellow-200',
  Low: 'bg-slate-100 text-slate-600 ring-slate-200',
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function getIncidentId(id) {
  return id ? `INC-${String(id).slice(-6).toUpperCase()}` : '—'
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        statusStyles[status] || statusStyles.Open
      }`}
    >
      {status || 'Open'}
    </span>
  )
}

function SeverityBadge({ severity }) {
  const Icon =
    severity === 'Critical'
      ? AlertCircle
      : severity === 'High'
        ? AlertTriangle
        : null

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        severityStyles[severity] || severityStyles.Medium
      }`}
    >
      {Icon && <Icon size={13} />}
      {severity || 'Medium'}
    </span>
  )
}

function IncidentListPage() {
  const [incidents, setIncidents] = useState([])

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 0,
  })

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    severity: '',
    priority: '',
  })

  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshVersion, setRefreshVersion] = useState(0)

  useEffect(() => {
    let active = true

    const fetchIncidents = async () => {
      const params = {
        page: pagination.page,
        limit: PAGE_SIZE,
      }

      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params[key] = value
        }
      })

      try {
        const response = await incidentService.list(params)

        if (!active) return

        setIncidents(response.incidents || [])

        setPagination((current) => ({
          ...current,
          ...(response.pagination || {}),
        }))

        setError('')
      } catch (err) {
        if (!active) return

        setError(err.message || 'Unable to load incidents.')
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchIncidents()

    return () => {
      active = false
    }
  }, [pagination.page, filters, refreshVersion])

  const updateFilter = (key, value) => {
    setLoading(true)
    setError('')

    setPagination((current) => ({
      ...current,
      page: 1,
    }))

    setFilters((current) => ({
      ...current,
      [key]: value,
    }))
  }

  const handleSearch = (event) => {
    event.preventDefault()

    setLoading(true)
    setError('')

    setPagination((current) => ({
      ...current,
      page: 1,
    }))

    setFilters((current) => ({
      ...current,
      search: searchInput.trim(),
    }))
  }

  const clearFilters = () => {
    setLoading(true)
    setError('')
    setSearchInput('')

    setFilters({
      search: '',
      status: '',
      severity: '',
      priority: '',
    })

    setPagination((current) => ({
      ...current,
      page: 1,
    }))
  }

  const refreshIncidents = () => {
    setLoading(true)
    setError('')
    setRefreshVersion((current) => current + 1)
  }

  const changePage = (nextPage) => {
    setLoading(true)
    setError('')

    setPagination((current) => ({
      ...current,
      page: nextPage,
    }))
  }

  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <ClipboardList size={16} />
            Operations / Incidents
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Incident Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor, investigate and manage operational incidents.
          </p>
        </div>

        <Link
          to="/incidents/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={17} />
          Create Incident
        </Link>
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Total incidents
            </p>

            <p className="mt-1 text-3xl font-bold text-slate-900">
              {pagination.total}
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ClipboardList size={23} />
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={17} className="text-slate-500" />

          <h2 className="text-sm font-semibold text-slate-800">
            Search and filters
          </h2>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 lg:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search incidents by title or description..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Search
          </button>
        </form>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={filters.status}
            onChange={(event) =>
              updateFilter('status', event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="">All statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>

          <select
            value={filters.severity}
            onChange={(event) =>
              updateFilter('severity', event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="">All severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={filters.priority}
            onChange={(event) =>
              updateFilter('priority', event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="">All priorities</option>
            <option value="P1">P1</option>
            <option value="P2">P2</option>
            <option value="P3">P3</option>
            <option value="P4">P4</option>
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            <X size={14} />
            Clear all filters
          </button>
        )}
      </section>

      {/* Incident table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              All incidents
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Showing {incidents.length} of {pagination.total} incidents
            </p>
          </div>

          <button
            type="button"
            onClick={refreshIncidents}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {error ? (
          <div className="p-10 text-center">
            <AlertCircle size={28} className="mx-auto text-red-500" />

            <p className="mt-3 font-semibold text-slate-800">
              Failed to load incidents
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={refreshIncidents}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : incidents.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList
              size={34}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-3 font-semibold text-slate-800">
              No incidents found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {hasFilters
                ? 'Try changing your search or filters.'
                : 'Create your first incident to get started.'}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-blue-600"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Incident</th>
                    <th className="px-4 py-3">Severity</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Assignee</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {incidents.map((incident) => (
                    <tr
                      key={incident._id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="max-w-[300px] px-5 py-4">
                        <p className="text-xs font-semibold text-blue-600">
                          {getIncidentId(incident._id)}
                        </p>

                        <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                          {incident.title}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {incident.category}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <SeverityBadge severity={incident.severity} />
                      </td>

                      <td className="px-4 py-4">
                        <span className="text-sm font-semibold text-slate-700">
                          {incident.priority || '—'}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={incident.status} />
                      </td>

                      <td className="px-4 py-4">
                        <span className="text-sm text-slate-600">
                          {incident.assignedTo?.name || 'Unassigned'}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                        {formatDate(incident.createdAt)}
                      </td>

                      <td className="px-4 py-4">
                        <Link
                          to={`/incidents/${incident._id}`}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                        >
                          View details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Page {pagination.page} of{' '}
                {Math.max(1, pagination.totalPages)}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1 || loading}
                  onClick={() => changePage(pagination.page - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    pagination.page >= pagination.totalPages || loading
                  }
                  onClick={() => changePage(pagination.page + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

export default IncidentListPage
