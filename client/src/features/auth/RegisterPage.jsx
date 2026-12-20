import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import { useAuth } from '../../context/useAuth.js'
import { validateRegistration } from './authValidation.js'

function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const update = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = validateRegistration(values)
    setErrors(nextErrors)
    setApiError('')
    if (Object.keys(nextErrors).length) return

    setIsSubmitting(true)
    try {
      await register({ name: values.name.trim(), email: values.email.trim(), password: values.password })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setApiError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">Join the team</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">Create your account</h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">Register as an Engineer and start managing incidents with your team.</p>
      <form className="mt-8 space-y-4" onSubmit={submit} noValidate>
        {apiError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{apiError}</div>}
        <Field label="Full name" name="name" value={values.name} onChange={update} error={errors.name} autoComplete="name" />
        <Field label="Work email" name="email" type="email" value={values.email} onChange={update} error={errors.email} autoComplete="email" />
        <Field label="Password" name="password" type="password" value={values.password} onChange={update} error={errors.password} autoComplete="new-password" />
        <Field label="Confirm password" name="confirmPassword" type="password" value={values.confirmPassword} onChange={update} error={errors.confirmPassword} autoComplete="new-password" />
        <Button className="w-full" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Create account'}</Button>
      </form>
      <p className="mt-7 text-center text-sm text-slate-500">Already have an account? <Link className="font-semibold text-blue-600 hover:text-blue-700" to="/login">Sign in</Link></p>
    </section>
  )
}

function Field({ label, name, error, ...props }) {
  return <label className="block text-sm font-medium text-slate-700"><span>{label}</span><input name={name} {...props} className={`mt-2 block h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 outline-none transition focus:ring-2 ${error ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} />{error && <span id={`${name}-error`} className="mt-1.5 block text-xs text-rose-600">{error}</span>}</label>
}

export default RegisterPage
