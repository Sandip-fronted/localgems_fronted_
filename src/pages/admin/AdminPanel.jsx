import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TALENTS } from '../../data/talents'
import { EVENTS } from '../../data/events'
import AdminOverview from './AdminOverview'
import AdminTalents from './AdminTalents'
import AdminEvents from './AdminEvents'
import AdminBookings from './AdminBookings'
import AdminReviews from './AdminReviews'
import AdminUsers from './AdminUsers'
import AdminReports from './AdminReports'
import AdminSettings from './AdminSettings'

const ADMIN_NAV = [
  { id: 'overview', icon: '📊', label: 'Overview' },
  { id: 'talents', icon: '🌟', label: 'Talent Profiles' },
  { id: 'events', icon: '📅', label: 'Event Requests' },
  { id: 'bookings', icon: '📋', label: 'Bookings' },
  // { id: 'reviews', icon: '⭐', label: 'Reviews' },
  { id: 'users', icon: '👥', label: 'Users' },
  { id: 'reports', icon: '📈', label: 'Reports' },
  { id: 'settings', icon: '⚙️', label: 'Settings' },
]

export default function AdminPanel({ onExit, showToast, bookings, setBookings, reviews, setReviews }) {
  const navigate = useNavigate()
  const [adminPage, setAdminPage] = useState('overview')
  const [talentList, setTalentList] = useState(TALENTS)
  const [eventList, setEventList] = useState(EVENTS)

  // Use onExit prop if provided, otherwise navigate back to home
  const handleExit = () => {
    if (typeof onExit === 'function') {
      onExit()
    } else {
      navigate('/')
    }
  }

  const renderContent = () => {
    switch (adminPage) {
      case 'overview': return <AdminOverview talentList={talentList} eventList={eventList} bookings={bookings} reviews={reviews} />
      case 'talents': return <AdminTalents talentList={talentList} setTalentList={setTalentList} showToast={showToast} />
      case 'events': return <AdminEvents eventList={eventList} setEventList={setEventList} showToast={showToast} />
      case 'bookings': return <AdminBookings bookings={bookings} setBookings={setBookings} showToast={showToast} />
      case 'reviews': return <AdminReviews reviews={reviews} setReviews={setReviews} showToast={showToast} talents={talentList} />
      case 'users': return <AdminUsers showToast={showToast} />
      case 'reports': return <AdminReports />
      case 'settings': return <AdminSettings showToast={showToast} />
      default: return null
    }
  }

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div style={{ padding: '24px 22px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 14 }}>
            <div style={{ height: 3, background: '#FFBE8A', borderRadius: 3, width: 28 }} />
            <div style={{ height: 3, background: '#C4622D', borderRadius: 3, width: 20 }} />
            <div style={{ height: 3, background: '#FFBE8A', borderRadius: 3, width: 28 }} />
          </div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 800, color: '#FFBE8A' }}>Admin Dashboard</div>
          <div style={{ fontSize: 10, color: 'rgba(253,246,238,0.35)', letterSpacing: 1.5, marginTop: 2, textTransform: 'uppercase' }}>LocalGems Platform</div>
        </div>

        <div style={{ flex: 1, paddingTop: 10 }}>
          <div style={{ fontSize: 9, color: 'rgba(253,246,238,0.25)', letterSpacing: 2.5, textTransform: 'uppercase', fontWeight: 700, padding: '10px 22px 6px' }}>Management</div>
          {ADMIN_NAV.map(n => (
            <div
              key={n.id}
              className={`admin-nav-item ${adminPage === n.id ? 'active' : ''}`}
              onClick={() => setAdminPage(n.id)}
            >
              <span className="admin-nav-icon">{n.icon}</span>
              {n.label}
            </div>
          ))}
        </div>

        <div style={{ padding: '16px 22px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ fontSize: 11, color: 'rgba(253,246,238,0.3)', marginBottom: 10 }}>
            Signed in as <span style={{ color: '#FFBE8A', fontWeight: 700 }}>Admin</span>
          </div>
          <button
            onClick={handleExit}
            style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(253,246,238,0.6)', borderRadius: 8, padding: '8px 0', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
          >
            ← Back to Site
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-content">{renderContent()}</div>
    </div>
  )
}