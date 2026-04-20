import { useEffect, useState } from 'react'
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'

import Navbar from './components/Navbar'
import Toast from './components/Toast'
import LoginModal from './components/LoginModal'

import HomePage from './pages/HomePage'
import DiscoverPage from './pages/DiscoverPage'
import EventsPage from './pages/EventsPage'
import BookingsPage from './pages/BookingsPage'
import MessagesPage from './pages/MessagesPage'
import AdminPanel from './pages/admin/AdminPanel'
import ProfilePage from './components/ProfilePage'
import ForgetPassword from './components/ForgetPassword'
import ResetPassword from './components/ResetPassword'
import Footer from './pages/Footer'

export default function App() {
  const navigate = useNavigate()
  const location = useLocation()

  const {
    user,
    isLoggedIn,
    loading: authLoading,
    error: authError,
    login,
    register,
    logout,
  } = useAuth()

  const [loginOpen, setLoginOpen] = useState(false)
  const [registerMode, setRegisterMode] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (msg) => setToast(msg)

  const goToPage = (p) => {
    // map simple page keys to routes
    const map = {
      home: '/',
      discover: '/discover',
      events: '/events',
      bookings: '/bookings',
      messages: '/messages',
      profile: '/profile',
      admin: '/admin',
    }
    const to = map[p] || p || '/'
    navigate(to)
  }

  useEffect(() => {
    if (location.pathname === '/login') {
      setLoginOpen(true)
      setRegisterMode(false)
    } else if (location.pathname === '/register') {
      setLoginOpen(true)
      setRegisterMode(true)
    } else {
      setLoginOpen(false)
    }
  }, [location.pathname])

  return (
    <div>
      <Navbar
        isLoggedIn={isLoggedIn}
        userName={user?.name}
        userEmail={user?.email}
        userRole={user?.role}
        userAvatar={user?.avatar}
        onLogin={() => navigate('/login')}
        onRegister={() => navigate('/register')}
        onLogout={() => {
          logout()
          navigate('/login')
        }}
      />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/events" element={<EventsPage />} />

        {/* Modal routes */}
        <Route path="/login" element={<HomePage />} />
        <Route path="/register" element={<HomePage />} />

        {/* Password routes */}
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route path="/resetpassword/:token" element={<ResetPassword />} />

        <Route
          path="/bookings"
          element={isLoggedIn ? <BookingsPage /> : <Navigate to="/login" replace />}
        />

        <Route
          path="/messages"
          element={isLoggedIn ? <MessagesPage /> : <Navigate to="/login" replace />}
        />

        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/admin" element={<AdminPanel />} />

      </Routes>

      {/* LOGIN MODAL */}
      {loginOpen && (
        <LoginModal
          onClose={() => navigate(-1)}
          onForgotPassword={() => navigate('/forgot-password')}
          onSubmit={async (data) => {
            try {
              if (registerMode) {
                const u = await register(data)
                showToast(`Welcome ${u.name}`)
              } else {
                const u = await login(data)
                showToast(`Welcome back ${u.name}`)
              }
              navigate('/')
            } catch (err) {
              console.error(err)
            }
          }}
          registerMode={registerMode}
          setRegisterMode={setRegisterMode}
          loading={authLoading}
          error={authError}
        />
      )}

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      {!location.pathname.startsWith('/admin') && <Footer setPage={goToPage} />}
    </div>
  )
}