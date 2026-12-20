import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import DashboardPage from './DashboardPage.jsx'
import { dashboardService } from './dashboardService.js'

vi.mock('./dashboardService.js', () => ({
  dashboardService: {
    getStats: vi.fn(),
    getRecentIncidents: vi.fn(),
  },
}))

const stats = {
  total: 7,
  open: 2,
  inProgress: 2,
  resolved: 2,
  critical: 1,
  bySeverity: [{ _id: 'Critical', count: 1 }, { _id: 'High', count: 2 }],
  byStatus: [{ _id: 'Open', count: 2 }, { _id: 'Resolved', count: 2 }],
}

const incidents = [{
  _id: 'incident-1',
  title: 'API latency elevated',
  description: 'Requests are slower than expected',
  severity: 'High',
  priority: 'P2',
  status: 'In Progress',
  assignedTo: { name: 'Ada Engineer' },
  createdAt: '2026-12-18T10:00:00.000Z',
}]

function renderDashboard() {
  return render(<MemoryRouter><DashboardPage /></MemoryRouter>)
}

beforeEach(() => vi.clearAllMocks())

test('renders KPI data, zero-filled chart groups, recent incidents, and detail links', async () => {
  dashboardService.getStats.mockResolvedValue({ stats })
  dashboardService.getRecentIncidents.mockResolvedValue({ incidents })

  renderDashboard()

  expect(await screen.findByText('API latency elevated')).toBeInTheDocument()
  expect(screen.getByText('7')).toBeInTheDocument()
  expect(screen.getByText('Critical')).toBeInTheDocument()
  expect(screen.queryByText('Unassigned')).not.toBeInTheDocument()
  expect(screen.getByText('Ada Engineer')).toBeInTheDocument()
  expect(screen.getByText('Incidents by severity')).toBeInTheDocument()
  expect(screen.getByText('Incidents by status')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'API latency elevated' })).toHaveAttribute('href', '/incidents/incident-1')
  expect(dashboardService.getRecentIncidents).toHaveBeenCalledTimes(1)
  expect(dashboardService.getStats).toHaveBeenCalledTimes(1)
})

test('shows zero KPIs and empty states when statistics and recent incidents are empty', async () => {
  dashboardService.getStats.mockResolvedValue({ stats: { total: 0, open: 0, inProgress: 0, resolved: 0, critical: 0, bySeverity: [], byStatus: [] } })
  dashboardService.getRecentIncidents.mockResolvedValue({ incidents: [] })

  renderDashboard()

  expect((await screen.findAllByText('No incident activity yet.'))).toHaveLength(2)
  expect(screen.getByText('No incidents yet')).toBeInTheDocument()
  expect(screen.getAllByText('0')).toHaveLength(5)
  expect(screen.getByText('Incidents by severity')).toBeInTheDocument()
  expect(screen.getByText('Incidents by status')).toBeInTheDocument()
})

test('shows an API error and retries both dashboard requests', async () => {
  dashboardService.getStats.mockRejectedValueOnce(new Error('Dashboard service unavailable'))
    .mockResolvedValueOnce({ stats })
  dashboardService.getRecentIncidents.mockResolvedValue({ incidents })

  renderDashboard()

  expect(await screen.findByRole('alert')).toHaveTextContent('Dashboard service unavailable')
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  await waitFor(() => expect(screen.getByText('API latency elevated')).toBeInTheDocument())
  expect(dashboardService.getStats).toHaveBeenCalledTimes(2)
  expect(dashboardService.getRecentIncidents).toHaveBeenCalledTimes(2)
})
