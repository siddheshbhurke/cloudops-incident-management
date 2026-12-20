
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  LoaderCircle,
  Save,
  ShieldAlert,
  Trash2,
  UserRound,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth.js'
import { incidentService } from './incidentService.js'
import { userService } from '../users/userService.js'

const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed']
const SEVERITIES = ['Critical', 'High', 'Medium', 'Low']
const PRIORITIES = ['P1', 'P2', 'P3', 'P4']
const CATEGORIES = [
  'Infrastructure',
  'Network',
  'Application',
  'Security',
  'Other',
]

const INITIAL_EDIT = {
  title: '',
  description: '',
  category: 'Other',
  severity: 'Medium',
  priority: 'P3',
  status: 'Open',
}

const statusStyles = {
  Open: 'bg-blue-50 text-blue-700',
  'In Progress': 'bg-amber-50 text-amber-700',
  Resolved: 'bg-emerald-50 text-emerald-700',
  Closed: 'bg-slate-100 text-slate-700',
}

const severityStyles = {
  Critical: 'bg-red-50 text-red-700',
  High: 'bg-orange-50 text-orange-700',
  Medium: 'bg-yellow-50 text-yellow-700',
  Low: 'bg-slate-100 text-slate-700',
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
    </div>
  )
}

function IncidentDetailPage() {
  const { incidentId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [incident, setIncident] = useState(null)
  const [engineers, setEngineers] = useState([])
  const [selectedAssignee, setSelectedAssignee] = useState('')
  const [editForm, setEditForm] = useState(INITIAL_EDIT)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [editing, setEditing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [formErrors, setFormErrors] = useState({})

  const isAdmin = user?.role === 'Admin'

  const isAssignedEngineer =
    user?.role === 'Engineer' &&
    incident?.assignedTo?._id === user?._id

  const canUpdate = isAdmin || isAssignedEngineer

  const loadIncident = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await incidentService.getById(incidentId)
      const data = response.incident

      if (!data) {
        throw new Error('Incident data was not returned by the server.')
      }

      setIncident(data)

      setSelectedAssignee(data.assignedTo?._id || '')

      setEditForm({
        title: data.title || '',
        description: data.description || '',
        category: data.category || 'Other',
        severity: data.severity || 'Medium',
        priority: data.priority || 'P3',
        status: data.status || 'Open',
      })
    } catch (err) {
      setError(err.message || 'Unable to load incident.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    const fetchIncident = async () => {
      try {
        const response = await incidentService.getById(incidentId)

        if (!active) return

        const data = response.incident

        if (!data) {
          throw new Error('Incident data was not returned by the server.')
        }

        setIncident(data)
        setSelectedAssignee(data.assignedTo?._id || '')

        setEditForm({
          title: data.title || '',
          description: data.description || '',
          category: data.category || 'Other',
          severity: data.severity || 'Medium',
          priority: data.priority || 'P3',
          status: data.status || 'Open',
        })
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load incident.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchIncident()

    return () => {
      active = false
    }
  }, [incidentId])

  useEffect(() => {
    if (!isAdmin) return

    let active = true

    userService.getEngineers()
      .then((response) => {
        if (active) {
          setEngineers(response.engineers || [])
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.message || 'Unable to load the engineer directory.'
          )
        }
      })

    return () => {
      active = false
    }
  }, [isAdmin])

  const updateEditField = (field, value) => {
    setEditForm((current) => ({
      ...current,
      [field]: value,
    }))

    setFormErrors((current) => ({
      ...current,
      [field]: '',
    }))
  }

  const validateEditForm = () => {
    const nextErrors = {}

    if (!editForm.title.trim()) {
      nextErrors.title = 'Title is required.'
    } else if (editForm.title.trim().length > 150) {
      nextErrors.title = 'Title cannot exceed 150 characters.'
    }

    if (!editForm.description.trim()) {
      nextErrors.description = 'Description is required.'
    }

    setFormErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSave = async (event) => {
    event.preventDefault()

    if (!canUpdate || !validateEditForm()) return

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload = {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        category: editForm.category,
        severity: editForm.severity,
        priority: editForm.priority,
        status: editForm.status,
      }

      const response = await incidentService.update(
        incidentId,
        payload
      )

      setIncident(response.incident)
      setEditing(false)
      setSuccess('Incident updated successfully.')
    } catch (err) {
      setError(err.message || 'Unable to update incident.')
    } finally {
      setSaving(false)
    }
  }

  const handleAssignment = async () => {
    if (!isAdmin) return

    try {
      setAssigning(true)
      setError('')
      setSuccess('')

      const response = await incidentService.assign(
        incidentId,
        selectedAssignee || null
      )

      setIncident(response.incident)
      setSuccess('Incident assignment updated successfully.')
    } catch (err) {
      setError(err.message || 'Unable to update assignment.')
    } finally {
      setAssigning(false)
    }
  }

  const handleDelete = async () => {
    if (!isAdmin) return

    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this incident? This action cannot be undone.'
    )

    if (!confirmed) return

    try {
      setDeleting(true)
      setError('')

      await incidentService.remove(incidentId)

      navigate('/incidents', {
        replace: true,
        state: {
          notification: 'Incident deleted successfully.',
        },
      })
    } catch (err) {
      setError(err.message || 'Unable to delete incident.')
      setDeleting(false)
    }
  }

  const cancelEditing = () => {
    setEditForm({
      title: incident.title || '',
      description: incident.description || '',
      category: incident.category || 'Other',
      severity: incident.severity || 'Medium',
      priority: incident.priority || 'P3',
      status: incident.status || 'Open',
    })

    setFormErrors({})
    setEditing(false)
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    )
  }

  if (error && !incident) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
        <AlertCircle className="mx-auto text-red-500" size={32} />

        <h2 className="mt-3 font-semibold text-slate-900">
          Unable to load incident
        </h2>

        <p className="mt-2 text-sm text-slate-500">{error}</p>

        <button
          type="button"
          onClick={loadIncident}
          className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    )
  }

  if (!incident) return null

  const activity = [...(incident.activity || [])].sort(
    (a, b) =>
      new Date(b.timestamp).getTime() -
      new Date(a.timestamp).getTime()
  )

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Breadcrumb */}
      <Link
        to="/incidents"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft size={16} />
        Back to incidents
      </Link>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <ClipboardList size={16} />
            Operations / Incidents / Detail
          </div>

          <p className="mt-3 text-xs font-semibold text-blue-600">
            INC-{String(incident._id).slice(-6).toUpperCase()}
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {incident.title}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Created {formatDate(incident.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canUpdate && !editing && (
            <button
              type="button"
              onClick={() => {
                setError('')
                setSuccess('')
                setEditing(true)
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Edit incident
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 size={16} />
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          )}
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {/* Status and severity */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            statusStyles[incident.status] || statusStyles.Open
          }`}
        >
          {incident.status}
        </span>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            severityStyles[incident.severity] || severityStyles.Medium
          }`}
        >
          {incident.severity} severity
        </span>

        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
          Priority {incident.priority}
        </span>

        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
          {incident.category}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Incident information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">
                Incident information
              </h2>

              {editing && (
                <span className="text-xs font-medium text-blue-600">
                  Editing mode
                </span>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="space-y-5">
                <Field label="Incident title">
                  <input
                    value={editForm.title}
                    onChange={(event) =>
                      updateEditField('title', event.target.value)
                    }
                    maxLength={150}
                    className={inputClass}
                    disabled={saving}
                  />

                  {formErrors.title && (
                    <p className="mt-1 text-xs text-red-600">
                      {formErrors.title}
                    </p>
                  )}
                </Field>

                <Field label="Description">
                  <textarea
                    value={editForm.description}
                    onChange={(event) =>
                      updateEditField('description', event.target.value)
                    }
                    rows={6}
                    className={`${inputClass} resize-y`}
                    disabled={saving}
                  />

                  {formErrors.description && (
                    <p className="mt-1 text-xs text-red-600">
                      {formErrors.description}
                    </p>
                  )}
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Category">
                    <select
                      value={editForm.category}
                      onChange={(event) =>
                        updateEditField('category', event.target.value)
                      }
                      className={inputClass}
                      disabled={saving}
                    >
                      {CATEGORIES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Severity">
                    <select
                      value={editForm.severity}
                      onChange={(event) =>
                        updateEditField('severity', event.target.value)
                      }
                      className={inputClass}
                      disabled={saving}
                    >
                      {SEVERITIES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Priority">
                    <select
                      value={editForm.priority}
                      onChange={(event) =>
                        updateEditField('priority', event.target.value)
                      }
                      className={inputClass}
                      disabled={saving}
                    >
                      {PRIORITIES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Status">
                    <select
                      value={editForm.status}
                      onChange={(event) =>
                        updateEditField('status', event.target.value)
                      }
                      className={inputClass}
                      disabled={saving}
                    >
                      {STATUSES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={cancelEditing}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    {saving ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Description
                  </p>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {incident.description}
                  </p>
                </div>

                <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-400">Category</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {incident.category}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Priority</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {incident.priority}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Created</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {formatDate(incident.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Last updated</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {formatDate(incident.updatedAt)}
                    </p>
                  </div>

                  {incident.resolvedAt && (
                    <div>
                      <p className="text-xs text-slate-400">Resolved at</p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {formatDate(incident.resolvedAt)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Activity timeline */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center gap-2">
              <Clock3 size={18} className="text-slate-500" />
              <h2 className="font-semibold text-slate-900">
                Activity timeline
              </h2>
            </div>

            {activity.length === 0 ? (
              <p className="text-sm text-slate-500">
                No activity has been recorded.
              </p>
            ) : (
              <div className="space-y-6">
                {activity.map((item, index) => (
                  <div key={item._id || index} className="relative flex gap-4">
                    <div className="relative flex flex-col items-center">
                      <div className="z-10 flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                        <Clock3 size={16} />
                      </div>

                      {index !== activity.length - 1 && (
                        <div className="absolute top-9 h-full w-px bg-slate-200" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 pb-1">
                      <p className="text-sm font-semibold text-slate-800">
                        {item.action}
                      </p>

                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {item.description}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span>
                          {item.performedBy?.name || 'Unknown user'}
                        </span>

                        <span>{formatDate(item.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Assignment */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <UserRound size={18} className="text-slate-500" />
              <h2 className="font-semibold text-slate-900">
                Assignment
              </h2>
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Currently assigned to
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {incident.assignedTo?.name || 'Unassigned'}
              </p>

              {incident.assignedTo?.email && (
                <p className="mt-1 text-xs text-slate-500">
                  {incident.assignedTo.email}
                </p>
              )}
            </div>

            {isAdmin && (
              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                <Field label="Assign to engineer">
                  <select
                    value={selectedAssignee}
                    onChange={(event) =>
                      setSelectedAssignee(event.target.value)
                    }
                    className={inputClass}
                    disabled={assigning}
                  >
                    <option value="">Unassigned</option>

                    {engineers.map((engineer) => (
                      <option key={engineer._id} value={engineer._id}>
                        {engineer.name} ({engineer.email})
                      </option>
                    ))}
                  </select>
                </Field>

                <button
                  type="button"
                  onClick={handleAssignment}
                  disabled={
                    assigning ||
                    selectedAssignee === (incident.assignedTo?._id || '')
                  }
                  className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {assigning ? 'Updating...' : 'Update assignment'}
                </button>
              </div>
            )}

            {!canUpdate && !isAdmin && (
              <p className="mt-4 text-xs leading-5 text-slate-500">
                Only an administrator or the assigned engineer can edit this incident.
              </p>
            )}
          </section>

          {/* Ownership */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <ShieldAlert size={18} className="text-slate-500" />
              <h2 className="font-semibold text-slate-900">
                Ownership
              </h2>
            </div>

            <p className="text-xs text-slate-400">Reported by</p>

            <p className="mt-1 text-sm font-semibold text-slate-800">
              {incident.createdBy?.name || 'Unknown user'}
            </p>

            {incident.createdBy?.email && (
              <p className="mt-1 text-xs text-slate-500">
                {incident.createdBy.email}
              </p>
            )}
          </section>

          {/* Dates */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays size={18} className="text-slate-500" />
              <h2 className="font-semibold text-slate-900">
                Timeline
              </h2>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-400">Created</p>
                <p className="mt-1 text-sm text-slate-700">
                  {formatDate(incident.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Last modified</p>
                <p className="mt-1 text-sm text-slate-700">
                  {formatDate(incident.updatedAt)}
                </p>
              </div>

              {incident.resolvedAt && (
                <div>
                  <p className="text-xs text-slate-400">Resolved</p>
                  <p className="mt-1 text-sm text-slate-700">
                    {formatDate(incident.resolvedAt)}
                  </p>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

export default IncidentDetailPage
