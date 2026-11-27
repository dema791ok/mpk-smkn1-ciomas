import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import HalamanPublik from './components/HalamanPublik'
import LoginAdmin from './components/LoginAdmin'
import ProtectedRoute from './components/ProtectedRoute'

// Dashboard dimuat terpisah agar halaman publik tetap ringan.
const DashboardAdmin = lazy(() => import('./components/DashboardAdmin'))

const Loading = () => (
  <div className="flex min-h-screen items-center justify-center">
    <Loader2 className="animate-spin text-violet-600" />
  </div>
)

export default function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = pathname === '/admin'
      ? 'Admin MPK SMKN 1 Ciomas'
      : pathname === '/secret-admin-login'
        ? 'Login Admin | MPK SMKN 1 Ciomas'
        : 'MPK SMKN 1 Ciomas'
  }, [pathname])

  return (
    <Routes>
      <Route path="/" element={<HalamanPublik />} />
      <Route path="/secret-admin-login" element={<LoginAdmin />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <Suspense fallback={<Loading />}>
              <DashboardAdmin />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
