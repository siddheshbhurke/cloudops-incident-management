
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import AuthLayout from './components/auth/AuthLayout.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import PublicOnlyRoute from './components/auth/PublicOnlyRoute.jsx'

import AppShell from './components/layout/AppShell.jsx'

import LoginPage from './features/auth/LoginPage.jsx'
import RegisterPage from './features/auth/RegisterPage.jsx'
import DashboardPage from './features/dashboard/DashboardPage.jsx'

import IncidentListPage from './features/incidents/IncidentListPage.jsx'
import CreateIncidentPage from './features/incidents/CreateIncidentPage.jsx'
import IncidentDetailPage from './features/incidents/IncidentDetailPage.jsx'

import { AuthProvider } from './context/AuthContext.jsx'
import EmptyState from './components/ui/EmptyState.jsx'

function FoundationPage({ title, description }) {
  return (
    <EmptyState
      eyebrow="CloudOps workspace"
      title={title}
      description={description}
    />
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicOnlyRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>
          </Route>

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route
                path="/dashboard"
                element={<DashboardPage />}
              />

              <Route
                path="/incidents"
                element={<IncidentListPage />}
              />

              <Route
                path="/incidents/new"
                element={<CreateIncidentPage />}
              />

              <Route
                path="/incidents/:incidentId"
                element={<IncidentDetailPage />}
              />

              <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
              />

              <Route
                path="/users"
                element={
                  <FoundationPage
                    title="User management"
                    description="User management will be implemented in a future module."
                  />
                }
              />
            </Route>
          </Route>

          {/* Fallback */}
          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
