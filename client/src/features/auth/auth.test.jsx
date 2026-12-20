
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import App from '../../App.jsx'
import { authService } from './authService.js'
import { dashboardService } from '../dashboard/dashboardService.js'

vi.mock('./authService.js', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    getCurrentUser: vi.fn(),
  },
}))

vi.mock('../dashboard/dashboardService.js', () => ({
  dashboardService: {
    getStats: vi.fn(),
    getRecentIncidents: vi.fn(),
  },
}))

const user = {
  _id: 'user-1',
  name: 'Ada Engineer',
  email: 'ada@example.com',
  role: 'Engineer',
}

const admin = {
  _id: 'admin-1',
  name: 'Admin User',
  email: 'admin@example.com',
  role: 'Admin',
}

function renderAt(path) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

beforeEach(() => {
  sessionStorage.clear()
  vi.clearAllMocks()

  dashboardService.getStats.mockResolvedValue({
    stats: {
      total: 0,
      open: 0,
      inProgress: 0,
      resolved: 0,
      critical: 0,
      bySeverity: [],
      byStatus: [],
    },
  })

  dashboardService.getRecentIncidents.mockResolvedValue({
    incidents: [],
  })
})

test('redirects unauthenticated users to login and does not render protected content', async () => {
  renderAt('/dashboard')

  expect(
    await screen.findByRole('heading', {
      name: 'Sign in to CloudOps',
    })
  ).toBeInTheDocument()

  expect(
    screen.queryByText('Dashboard foundation')
  ).not.toBeInTheDocument()
})

test('logs in, stores the token, and redirects to the requested page', async () => {
  authService.login.mockResolvedValue({
    token: 'login-token',
    user,
  })

  renderAt('/incidents')

  fireEvent.change(
    await screen.findByLabelText('Work email'),
    { target: { value: 'ada@example.com' } }
  )

  fireEvent.change(
    screen.getByLabelText('Password'),
    { target: { value: 'password123' } }
  )

  fireEvent.click(
    screen.getByRole('button', { name: 'Sign in' })
  )

  await waitFor(() => {
    expect(
      screen.getByRole('heading', {
        name: 'Incident Management',
      })
    ).toBeInTheDocument()
  })

  expect(authService.login).toHaveBeenCalledWith({
    email: 'ada@example.com',
    password: 'password123',
  })

  expect(
    sessionStorage.getItem('cloudops_token')
  ).toBe('login-token')
})

test('shows failed authentication errors without exposing credentials', async () => {
  authService.login.mockRejectedValue(
    new Error('Invalid email or password')
  )

  renderAt('/login')

  fireEvent.change(
    await screen.findByLabelText('Work email'),
    { target: { value: 'ada@example.com' } }
  )

  fireEvent.change(
    screen.getByLabelText('Password'),
    { target: { value: 'wrong-password' } }
  )

  fireEvent.click(
    screen.getByRole('button', { name: 'Sign in' })
  )

  expect(
    await screen.findByRole('alert')
  ).toHaveTextContent('Invalid email or password')

  expect(
    screen.queryByText('wrong-password')
  ).not.toBeInTheDocument()
})

test('registers an Engineer without exposing a role selector', async () => {
  authService.register.mockResolvedValue({
    token: 'registration-token',
    user,
  })

  renderAt('/register')

  expect(
    await screen.findByRole('heading', {
      name: 'Create your account',
    })
  ).toBeInTheDocument()

  expect(
    screen.queryByLabelText(/role/i)
  ).not.toBeInTheDocument()

  fireEvent.change(
    screen.getByLabelText('Full name'),
    { target: { value: 'Ada Engineer' } }
  )

  fireEvent.change(
    screen.getByLabelText('Work email'),
    { target: { value: 'ada@example.com' } }
  )

  fireEvent.change(
    screen.getByLabelText('Password'),
    { target: { value: 'password123' } }
  )

  fireEvent.change(
    screen.getByLabelText('Confirm password'),
    { target: { value: 'password123' } }
  )

  fireEvent.click(
    screen.getByRole('button', { name: 'Create account' })
  )

  await waitFor(() => {
    expect(
      screen.getByText('Good morning, stay ahead.')
    ).toBeInTheDocument()
  })

  expect(authService.register).toHaveBeenCalledWith({
    name: 'Ada Engineer',
    email: 'ada@example.com',
    password: 'password123',
  })
})

test('restores a valid session before rendering protected content', async () => {
  let resolveCurrentUser

  authService.getCurrentUser.mockReturnValue(
    new Promise((resolve) => {
      resolveCurrentUser = resolve
    })
  )

  sessionStorage.setItem('cloudops_token', 'restored-token')

  renderAt('/dashboard')

  expect(
    await screen.findByText('Restoring your session')
  ).toBeInTheDocument()

  expect(
    screen.queryByText('Dashboard foundation')
  ).not.toBeInTheDocument()

  resolveCurrentUser({ user: admin })

  await waitFor(() => {
    expect(
      screen.getByText('Good morning, stay ahead.')
    ).toBeInTheDocument()
  })

  expect(
    authService.getCurrentUser
  ).toHaveBeenCalledTimes(1)
})

test('clears an invalid restored session and redirects to login', async () => {
  authService.getCurrentUser.mockRejectedValue(
    new Error('Invalid or expired token')
  )

  sessionStorage.setItem('cloudops_token', 'expired-token')

  renderAt('/dashboard')

  expect(
    await screen.findByRole('heading', {
      name: 'Sign in to CloudOps',
    })
  ).toBeInTheDocument()

  expect(
    sessionStorage.getItem('cloudops_token')
  ).toBeNull()
})

test('logout clears the session and expired-token events return to login', async () => {
  authService.getCurrentUser.mockResolvedValue({ user })

  sessionStorage.setItem('cloudops_token', 'active-token')

  renderAt('/dashboard')

  await waitFor(() => {
    expect(
      screen.getByText('Good morning, stay ahead.')
    ).toBeInTheDocument()
  })

  fireEvent.click(
    screen.getByRole('button', { name: 'Log out' })
  )

  expect(
    await screen.findByRole('heading', {
      name: 'Sign in to CloudOps',
    })
  ).toBeInTheDocument()

  expect(
    sessionStorage.getItem('cloudops_token')
  ).toBeNull()

  authService.getCurrentUser.mockResolvedValue({ user })

  sessionStorage.setItem('cloudops_token', 'active-token')

  renderAt('/dashboard')

  await waitFor(() => {
    expect(
      screen.getAllByText('Good morning, stay ahead.').length
    ).toBeGreaterThan(0)
  })

  window.dispatchEvent(
    new Event('cloudops:auth-expired')
  )

  await waitFor(() => {
    expect(
      screen.getAllByRole('heading', {
        name: 'Sign in to CloudOps',
      }).length
    ).toBeGreaterThan(0)
  })

  expect(
    sessionStorage.getItem('cloudops_token')
  ).toBeNull()
})
