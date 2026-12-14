import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import AppShell from './components/AppShell'
import { getStoredUser } from './utils/api'

const CustomerPageList = lazy(() => import('./pages/CustomerPageList'))
const CustomerProfilePage = lazy(() => import('./pages/CustomerProfilePage'))
const CustomerNotesPage = lazy(() => import('./pages/CustomerNotesPage'))
const CustomerAddPage = lazy(() => import('./pages/CustomerAddPage'))
const CustomerEditPage = lazy(() => import('./pages/CustomerEditPage'))
const CustomerAddNotePage = lazy(() => import('./pages/CustomerAddNotePage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const HomePage = lazy(() => import('./pages/HomePage'))
const JualanSabun = lazy(() => import('./pages/JualanSabunMinimal'))
const JualanSabunList = lazy(() => import('./pages/JualanSabunList'))
const JualanSabunReport = lazy(() => import('./pages/JualanSabunReport'))
const CompanyManagementList = lazy(() => import('./pages/CompanyManagementList'))
const CompanyManagementDetail = lazy(() => import('./pages/CompanyManagementDetail'))
const CompanyManagementDashboard = lazy(() => import('./pages/CompanyManagementDashboard'))
const CompanyManagementStaffList = lazy(() => import('./pages/CompanyManagementStaffList'))
const CompanyManagementPlanList = lazy(() => import('./pages/CompanyManagementPlanList'))
const MembersList = lazy(() => import('./pages/MembersList'))
const MemberDetail = lazy(() => import('./pages/MemberDetail'))
const MemberAddPage = lazy(() => import('./pages/MemberAddPage'))
const TodoList = lazy(() => import('./pages/TodoList'))
const ProjectList = lazy(() => import('./pages/ProjectList'))
const ProjectEdit = lazy(() => import('./pages/ProjectEdit'))
const UserManagementPage = lazy(() => import('./pages/UserManagementPage'))

function PageFallback() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
      <CircularProgress size={32} />
    </Box>
  )
}

function ProtectedRoute() {
  const token = localStorage.getItem('token')
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return <AppShell />
}

function PublicOnlyRoute({ children }) {
  const token = localStorage.getItem('token')
  if (token) {
    return <Navigate to="/home" replace />
  }
  return children
}

function AdminRoute({ children }) {
  const user = getStoredUser()
  if (!user || user.role !== 'admin') {
    return <Navigate to="/home" replace />
  }
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route
            path="/"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />

          <Route element={<ProtectedRoute />}>
            <Route path="/home" element={<HomePage />} />

            {/* Customer CRM */}
            <Route path="/customer" element={<CustomerPageList />} />
            <Route path="/customer-profile/:id" element={<CustomerProfilePage />} />
            <Route path="/customer-notes/:id" element={<CustomerNotesPage />} />
            <Route path="/customer-add" element={<CustomerAddPage />} />
            <Route path="/customer-edit/:id" element={<CustomerEditPage />} />
            <Route path="/customer-add-note/:id" element={<CustomerAddNotePage />} />

            {/* Jualan Sabun */}
            <Route path="/jualan-sabun" element={<JualanSabun />} />
            <Route path="/jualan-sabun-list" element={<JualanSabunList />} />
            <Route path="/jualan-sabun-report" element={<JualanSabunReport />} />

            {/* Company Management */}
            <Route path="/company-management-dashboard" element={<CompanyManagementDashboard />} />
            <Route path="/company-management" element={<CompanyManagementList />} />
            <Route path="/company-management-staff" element={<CompanyManagementStaffList />} />
            <Route path="/company-management-plans" element={<CompanyManagementPlanList />} />
            <Route path="/company-management/:id" element={<CompanyManagementDetail />} />

            {/* Members Management */}
            <Route path="/members" element={<MembersList />} />
            <Route path="/members/add" element={<MemberAddPage />} />
            <Route path="/member-detail/:id" element={<MemberDetail />} />

            {/* Todo List */}
            <Route path="/todo-list" element={<TodoList />} />

            {/* Projects */}
            <Route path="/projects" element={<ProjectList />} />
            <Route path="/projects/:id/edit" element={<ProjectEdit />} />

            {/* User Management (Admin Only) */}
            <Route
              path="/users"
              element={
                <AdminRoute>
                  <UserManagementPage />
                </AdminRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
