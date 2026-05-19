import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { HomePage } from './pages/HomePage'

const ModeSelectPage = lazy(() => import('./pages/ModeSelectPage'))
const VirtualLabPage = lazy(() => import('./pages/VirtualLabPage'))
const ArLabPage = lazy(() => import('./pages/ArLabPage'))

function LoadingFallback() {
  return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/practical/:id/mode" element={<Suspense fallback={<LoadingFallback />}><ModeSelectPage /></Suspense>} />
        <Route path="/practical/:id/virtual" element={<Suspense fallback={<LoadingFallback />}><VirtualLabPage /></Suspense>} />
        <Route path="/practical/:id/ar" element={<Suspense fallback={<LoadingFallback />}><ArLabPage /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
