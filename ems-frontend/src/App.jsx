import './App.css'
import FooterComponent from './Component/FooterComponent'
import HeaderComponent from './Component/HeaderComponent'
import ListEmployeeComponent from './Component/ListEmployeeComponent'
import EmployeeComponent from './Component/EmployeeComponent'
import ListDepartmentComponent from './Component/ListDepartmentComponent'
import DepartmentComponent from './Component/DepartmentComponent'
import DepartmentEmployeesComponent from './Component/DepartmentEmployeesComponent'
import DashboardComponent from './Component/DashboardComponent'
import LoginComponent from './Component/LoginComponent'
import RegisterComponent from './Component/RegisterComponent'
import UserManagementComponent from './Component/UserManagementComponent'
import ProtectedRoute from './Component/ProtectedRoute'
import { AuthProvider } from './Context/AuthContext'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

const ALL_ROLES = ['ADMIN', 'HR_MANAGER', 'EMPLOYEE']
const MANAGER_ROLES = ['ADMIN', 'HR_MANAGER']
const ADMIN_ONLY = ['ADMIN']

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className='d-flex flex-column min-vh-100'>
          <HeaderComponent />
          <main className='flex-grow-1'>
            <Routes>
              <Route path='/login' element={<LoginComponent />} />
              <Route path='/register' element={<RegisterComponent />} />

              <Route
                path='/'
                element={
                  <ProtectedRoute allowedRoles={ALL_ROLES}>
                    <DashboardComponent />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/dashboard'
                element={
                  <ProtectedRoute allowedRoles={ALL_ROLES}>
                    <DashboardComponent />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/employees'
                element={
                  <ProtectedRoute allowedRoles={ALL_ROLES}>
                    <ListEmployeeComponent />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/add-employee'
                element={
                  <ProtectedRoute allowedRoles={MANAGER_ROLES}>
                    <EmployeeComponent />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/update-employee/:id'
                element={
                  <ProtectedRoute allowedRoles={MANAGER_ROLES}>
                    <EmployeeComponent />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/departments'
                element={
                  <ProtectedRoute allowedRoles={ALL_ROLES}>
                    <ListDepartmentComponent />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/add-department'
                element={
                  <ProtectedRoute allowedRoles={MANAGER_ROLES}>
                    <DepartmentComponent />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/update-department/:id'
                element={
                  <ProtectedRoute allowedRoles={MANAGER_ROLES}>
                    <DepartmentComponent />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/departments/:id/employees'
                element={
                  <ProtectedRoute allowedRoles={ALL_ROLES}>
                    <DepartmentEmployeesComponent />
                  </ProtectedRoute>
                }
              />
              <Route
                path='/users'
                element={
                  <ProtectedRoute allowedRoles={ADMIN_ONLY}>
                    <UserManagementComponent />
                  </ProtectedRoute>
                }
              />
              <Route path='*' element={<Navigate to='/dashboard' replace />} />
            </Routes>
          </main>
          <FooterComponent />
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
