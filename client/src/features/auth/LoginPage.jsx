import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import { useAuth } from '../../context/useAuth.js'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const update = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!values.email.trim()) nextErrors.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = 'Enter a valid email address'
    if (!values.password) nextErrors.password = 'Password is required'
    setErrors(nextErrors)
    setApiError('')
    if (Object.keys(nextErrors).length) return

    setIsSubmitting(true)
    try {
      await login(values)
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (error) {
      setApiError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">Welcome back</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">Sign in to CloudOps</h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">Use your operations account to access incident control.</p>
      <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
        {apiError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{apiError}</div>}
        <Field label="Work email" name="email" type="email" value={values.email} onChange={update} error={errors.email} autoComplete="email" />
        <Field label="Password" name="password" type="password" value={values.password} onChange={update} error={errors.password} autoComplete="current-password" />
        <Button className="w-full" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'}</Button>
      </form>
      <p className="mt-7 text-center text-sm text-slate-500">Need an account? <Link className="font-semibold text-blue-600 hover:text-blue-700" to="/register">Create one</Link></p>
    </section>
  )
}

function Field({ label, name, error, ...props }) {
  return <label className="block text-sm font-medium text-slate-700"><span>{label}</span><input name={name} {...props} className={`mt-2 block h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${error ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} />{error && <span id={`${name}-error`} className="mt-1.5 block text-xs text-rose-600">{error}</span>}</label>
}

export default LoginPage
