
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ClipboardPlus,
  LoaderCircle,
} from 'lucide-react'
import { incidentService } from './incidentService.js'

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'Application',
  severity: 'Medium',
  priority: 'P3',
}

const CATEGORIES = [
  'Infrastructure',
  'Network',
  'Application',
  'Security',
  'Other',
]

const SEVERITIES = [
  'Critical',
  'High',
  'Medium',
  'Low',
]

const PRIORITIES = ['P1', 'P2', 'P3', 'P4']

function CreateIncidentPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))

    setErrors((current) => ({
      ...current,
      [field]: '',
    }))

    setApiError('')
  }

  const validateForm = () => {
    const nextErrors = {}

    const title = form.title.trim()
    const description = form.description.trim()

    if (!title) {
      nextErrors.title = 'Incident title is required.'
    } else if (title.length < 5) {
      nextErrors.title = 'Title must contain at least 5 characters.'
    } else if (title.length > 150) {
      nextErrors.title = 'Title cannot exceed 150 characters.'
    }

    if (!description) {
      nextErrors.description = 'Description is required.'
    } else if (description.length < 10) {
      nextErrors.description =
        'Description must contain at least 10 characters.'
    } else if (description.length > 2000) {
      nextErrors.description =
        'Description cannot exceed 2000 characters.'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (submitting || !validateForm()) {
      return
    }

    setSubmitting(true)
    setApiError('')

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      severity: form.severity,
      priority: form.priority,
    }

    try {
      const response = await incidentService.create(payload)

      const createdIncident = response.incident

      if (!createdIncident?._id) {
        throw new Error(
          'Incident was submitted, but the server did not return its ID.'
        )
      }

      navigate(`/incidents/${createdIncident._id}`, {
        state: {
          notification: 'Incident created successfully.',
        },
      })
    } catch (error) {
      setApiError(
        error.message || 'Unable to create incident. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = (field) =>
    `w-full rounded-xl border ${
      errors[field]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
        : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
    } bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:ring-2`

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Navigation */}
      <Link
        to="/incidents"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
      >
        <ArrowLeft size={16} />
        Back to incidents
      </Link>

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <ClipboardPlus size={17} />
          Operations / Incidents / Create
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Create Incident
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Report an operational issue for investigation and resolution.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="space-y-6 p-5 sm:p-7">
          {apiError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p>{apiError}</p>
            </div>
          )}

          {/* Incident title */}
          <div>
            <label
              htmlFor="incident-title"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Incident title <span className="text-red-500">*</span>
            </label>

            <input
              id="incident-title"
              type="text"
              value={form.title}
              onChange={(event) =>
                updateField('title', event.target.value)
              }
              maxLength={150}
              placeholder="e.g. Production API experiencing high latency"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={
                errors.title ? 'title-error' : undefined
              }
              className={inputClass('title')}
              disabled={submitting}
            />

            {errors.title && (
              <p
                id="title-error"
                className="mt-1.5 text-xs text-red-600"
              >
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="incident-description"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Description <span className="text-red-500">*</span>
            </label>

            <textarea
              id="incident-description"
              value={form.description}
              onChange={(event) =>
                updateField('description', event.target.value)
              }
              rows={5}
              maxLength={2000}
              placeholder="Describe the incident, its impact, affected systems and any relevant observations..."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'description-error' : undefined
              }
              className={`${inputClass('description')} resize-y`}
              disabled={submitting}
            />

            <div className="mt-1.5 flex items-center justify-between">
              {errors.description ? (
                <p
                  id="description-error"
                  className="text-xs text-red-600"
                >
                  {errors.description}
                </p>
              ) : (
                <p className="text-xs text-slate-400">
                  Provide enough detail to support investigation.
                </p>
              )}

              <span className="text-xs text-slate-400">
                {form.description.length}/2000
              </span>
            </div>
          </div>

          {/* Classification */}
          <div>
            <h2 className="mb-4 text-sm font-semibold text-slate-900">
              Incident classification
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="incident-category"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Category
                </label>

                <select
                  id="incident-category"
                  value={form.category}
                  onChange={(event) =>
                    updateField('category', event.target.value)
                  }
                  className={inputClass('category')}
                  disabled={submitting}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="incident-severity"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Severity
                </label>

                <select
                  id="incident-severity"
                  value={form.severity}
                  onChange={(event) =>
                    updateField('severity', event.target.value)
                  }
                  className={inputClass('severity')}
                  disabled={submitting}
                >
                  {SEVERITIES.map((severity) => (
                    <option key={severity} value={severity}>
                      {severity}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="incident-priority"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Priority
                </label>

                <select
                  id="incident-priority"
                  value={form.priority}
                  onChange={(event) =>
                    updateField('priority', event.target.value)
                  }
                  className={inputClass('priority')}
                  disabled={submitting}
                >
                  {PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            New incidents are created with Open status and assigned to the
            reporting user by default, according to the backend rules.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:px-7">
          <Link
            to="/incidents"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Creating incident...
              </>
            ) : (
              <>
                <ClipboardPlus size={17} />
                Create Incident
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateIncidentPage
