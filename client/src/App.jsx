import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthLayout from './components/auth/AuthLayout.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import PublicOnlyRoute from './components/auth/PublicOnlyRoute.jsx'
import AppShell from './components/layout/AppShell.jsx'
import LoginPage from './features/auth/LoginPage.jsx'
import RegisterPage from './features/auth/RegisterPage.jsx'
import DashboardPage from './features/dashboard/DashboardPage.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import EmptyState from './components/ui/EmptyState.jsx'

function FoundationPage({ title, description }) {
  return <EmptyState eyebrow="CloudOps workspace" title={title} description={description} />
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/incidents" element={<FoundationPage title="Incident workspace" description="Incident search, triage, and workflows are coming next." />} />
              <Route path="/incidents/:incidentId" element={<FoundationPage title="Incident detail" description="Incident detail and activity history will be added next." />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
