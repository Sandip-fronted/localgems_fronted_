import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

const STATUS_CONFIG = {
  Pending: { bg: '#FFF3CD', text: '#856404' },
  Confirmed: { bg: '#D4EDDA', text: '#155724' },
  Cancelled: { bg: '#F8D7DA', text: '#721c24' },
  Completed: { bg: '#D0E8FF', text: '#0D47A1' },
}

const TYPE_CONFIG = {
  talent: { bg: '#EEF2FF', text: '#4338CA', label: 'Talent' },
  event: { bg: '#ECFDF5', text: '#065F46', label: 'Event' },
}

const actionBtn = {
  padding: '0.4rem 0.9rem',
  borderRadius: '8px',
  border: 'none',
  fontSize: '0.78rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: '0.2s',
}
const confirmBtn = { ...actionBtn, background: '#dcfce7', color: '#16a34a' }
const completeBtn = { ...actionBtn, background: '#dbeafe', color: '#2563eb' }
const cancelBtn = { ...actionBtn, background: '#fee2e2', color: '#dc2626' }

/* ── Detect booking type from record ── */
function detectType(booking) {
  if (booking.bookingType) return booking.bookingType  // explicit field if backend sends it
  if (booking.eventId) return 'event'
  if (booking.talentId) return 'talent'
  // fallback: if talentName is populated and eventId is absent → talent
  return booking.talentName ? 'talent' : 'event'
}

/* ── Remove talent booking entries from DiscoverPage localStorage (per-date keys) ── */
function clearTalentFromStorage(talentId, bookingDate) {
  try {
    if (!talentId) return

    const bookingKey = bookingDate
      ? `${String(talentId)}__${String(bookingDate).trim().slice(0, 10)}`
      : ''

    const raw = localStorage.getItem('bookedTalentBookings')
    const ids = raw ? JSON.parse(raw) : []
    const updated = bookingKey
      ? ids.filter(id => id !== bookingKey)
      : ids.filter(id => !String(id).startsWith(`${String(talentId)}__`))

    localStorage.setItem('bookedTalentBookings', JSON.stringify(updated))
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'bookedTalentBookings',
      newValue: JSON.stringify(updated),
      storageArea: localStorage,
    }))
  } catch { }
}

/* ── Remove eventId from EventsPage localStorage registered list ── */
function clearEventFromStorage(eventId, bookingDate) {
  try {
    if (!eventId) return

    const bookingKey = bookingDate
      ? `${String(eventId)}__${String(bookingDate).trim().slice(0, 10)}`
      : ''

    const raw = localStorage.getItem('registeredEventBookings')
    const ids = raw ? JSON.parse(raw) : []
    const updated = bookingKey
      ? ids.filter(id => id !== bookingKey)
      : ids.filter(id => !String(id).startsWith(`${String(eventId)}__`))

    localStorage.setItem('registeredEventBookings', JSON.stringify(updated))
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'registeredEventBookings',
      newValue: JSON.stringify(updated),
      storageArea: localStorage,
    }))
  } catch { }
}

/* ── Avatar circle ── */
function Avatar({ name, avatar, type }) {
  const colors = type === 'event'
    ? { bg: '#ECFDF5', text: '#065F46' }
    : { bg: '#EEF2FF', text: '#4338CA' }
  const initials = (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div style={{
      width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
      background: colors.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 12, fontWeight: 700, color: colors.text,
      border: `1.5px solid ${colors.text}22`,
      overflow: 'hidden',
    }}>
      {avatar && typeof avatar === 'string' && avatar.startsWith('http')
        ? <img src={avatar} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : (avatar && avatar.length <= 2 ? avatar : initials)
      }
    </div>
  )
}

const AdminBookings = () => {
  const [bookings, setBookings] = useState([])
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')    // 'all' | 'talent' | 'event'
  const [loadingId, setLoadingId] = useState(null)

  const getBookings = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/bookings')
      setBookings((res.data?.data || []).filter(b => b._id))
    } catch {
      toast.error('Failed to fetch bookings')
    }
  }

  const updateStatus = async (id, status, booking) => {
    const type = detectType(booking)
    try {
      setLoadingId(id)
      const toastId = toast.loading('Updating booking...')
      const res = await axios.put(`http://localhost:5000/api/bookings/${id}`, { status })
      if (res.status === 200) {
        setBookings(prev => prev.map(b => b._id === id ? { ...b, status } : b))
        if (status === 'Cancelled' || status === 'Completed') {
          if (type === 'talent') clearTalentFromStorage(booking.talentId, booking.date)
          if (type === 'event') clearEventFromStorage(booking.eventId, booking.date)
        }
        toast.update(toastId, {
          render: `Booking ${status.toLowerCase()}`,
          type: 'success', isLoading: false, autoClose: 2000,
        })
      }
    } catch {
      toast.error('Failed to update booking')
    } finally {
      setLoadingId(null)
    }
  }

  useEffect(() => { getBookings() }, [])

  const filtered = bookings.filter(b => {
    const matchType = typeFilter === 'all' || detectType(b) === typeFilter
    const q = search.toLowerCase()
    const matchSearch = !q ||
      b.talentName?.toLowerCase().includes(q) ||
      b.clientName?.toLowerCase().includes(q) ||
      b.eventName?.toLowerCase().includes(q) ||
      b.eventTitle?.toLowerCase().includes(q) ||
      b.status?.toLowerCase().includes(q)
    return matchType && matchSearch
  })

  const counts = {
    all: bookings.length,
    talent: bookings.filter(b => detectType(b) === 'talent').length,
    event: bookings.filter(b => detectType(b) === 'event').length,
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f8fafc',
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      padding: '2rem 2.5rem',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .ab-search:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.12) !important; outline: none; }
        .ab-row:hover { background: #f1f5f9 !important; }
        .ab-action-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(15,23,42,0.10); }
        .ab-action-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none !important; box-shadow: none !important; }
        .type-tab { padding: 6px 16px; border-radius: 20px; border: 1px solid #e2e8f0; background: #fff; font-size: 0.78rem; font-weight: 600; cursor: pointer; transition: all 0.18s; color: #64748b; }
        .type-tab.active-talent { background: #EEF2FF; color: #4338CA; border-color: #C7D2FE; }
        .type-tab.active-event  { background: #ECFDF5; color: #065F46; border-color: #6EE7B7; }
        .type-tab.active-all    { background: #0f172a; color: #fff; border-color: #0f172a; }
      `}</style>

      {/* ── Page Header ── */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.3px' }}>
          Booking Management
        </h1>
        <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
          Manage all talent bookings and event registrations
        </p>
      </div>

      {/* ── Summary Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Bookings', value: bookings.length, bg: '#f8fafc', accent: '#6366f1' },
          { label: 'Talent Bookings', value: counts.talent, bg: '#EEF2FF', accent: '#4338CA' },
          { label: 'Event Registrations', value: counts.event, bg: '#ECFDF5', accent: '#065F46' },
          { label: 'Pending', value: bookings.filter(b => b.status === 'Pending').length, bg: '#FFFBEB', accent: '#B45309' },
          { label: 'Confirmed', value: bookings.filter(b => b.status === 'Confirmed').length, bg: '#F0FDF4', accent: '#16a34a' },
        ].map(card => (
          <div key={card.label} style={{
            background: card.bg,
            border: '1px solid #e2e8f0',
            borderRadius: 12, padding: '14px 16px',
          }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
              {card.label}
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: card.accent, lineHeight: 1 }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* ── Table Card ── */}
      <div style={{
        background: '#fff', borderRadius: '16px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 8px rgba(15,23,42,0.06)',
        overflow: 'hidden',
      }}>
        {/* Table toolbar */}
        <div style={{
          padding: '1rem 1.5rem', borderBottom: '1px solid #f1f5f9',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '0.75rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 600, fontSize: '0.95rem', color: '#0f172a' }}>All Bookings</span>
            <span style={{ background: '#eef2ff', color: '#6366f1', borderRadius: '20px', padding: '1px 10px', fontSize: '0.72rem', fontWeight: 700 }}>
              {filtered.length}
            </span>

            {/* Type filter tabs */}
            <div style={{ display: 'flex', gap: 6, marginLeft: 8 }}>
              <button className={`type-tab${typeFilter === 'all' ? ' active-all' : ''}`} onClick={() => setTypeFilter('all')}>
                All ({counts.all})
              </button>
              <button className={`type-tab${typeFilter === 'talent' ? ' active-talent' : ''}`} onClick={() => setTypeFilter('talent')}>
                🎭 Talents ({counts.talent})
              </button>
              <button className={`type-tab${typeFilter === 'event' ? ' active-event' : ''}`} onClick={() => setTypeFilter('event')}>
                🎪 Events ({counts.event})
              </button>
            </div>
          </div>

          <input
            className="ab-search"
            type="text"
            placeholder="Search name, event, status..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px',
              padding: '0.48rem 1rem', color: '#0f172a', fontSize: '0.84rem',
              width: '260px', transition: 'border 0.2s, box-shadow 0.2s',
            }}
          />
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '950px' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['#', 'Type', 'Booking For', 'Client', 'Event / Note', 'Date', 'Amount', 'Status', 'Actions'].map((h, i) => (
                  <th key={h} style={{
                    padding: '0.7rem 1.1rem',
                    fontSize: '0.68rem', fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.07em', color: '#94a3b8',
                    textAlign: i === 8 ? 'center' : 'left',
                    borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? filtered.map((booking, index) => {
                const type = detectType(booking)
                const typeCfg = TYPE_CONFIG[type] || TYPE_CONFIG.talent
                const statusSty = STATUS_CONFIG[booking.status] || {}
                const isLoading = loadingId === booking._id

                /* ── Resolved display fields based on type ── */
                const bookingForName = type === 'talent' ? (booking.talentName || '—') : (booking.eventTitle || booking.eventName || '—')
                const bookingForAvatar = type === 'talent' ? (booking.talentAvatar || null) : null
                const noteField = type === 'talent' ? (booking.eventName || '—') : (booking.notes || '—')

                return (
                  <tr key={booking._id} className="ab-row" style={{ transition: 'background 0.15s' }}>

                    {/* # */}
                    <td style={{ padding: '0.85rem 1.1rem', fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1', borderBottom: '1px solid #f8fafc' }}>
                      {index + 1}
                    </td>

                    {/* Type badge */}
                    <td style={{ padding: '0.85rem 1.1rem', borderBottom: '1px solid #f8fafc' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '3px 10px', borderRadius: 20,
                        fontSize: '0.68rem', fontWeight: 700,
                        background: typeCfg.bg, color: typeCfg.text,
                      }}>
                        {type === 'talent' ? '🎭' : '🎪'} {typeCfg.label}
                      </span>
                    </td>

                    {/* Booking For (talent name or event title) */}
                    <td style={{ padding: '0.85rem 1.1rem', borderBottom: '1px solid #f8fafc' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <Avatar name={bookingForName} avatar={bookingForAvatar} type={type} />
                        <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.85rem' }}>
                          {bookingForName}
                        </span>
                      </div>
                    </td>

                    {/* Client */}
                    <td style={{ padding: '0.85rem 1.1rem', fontSize: '0.83rem', color: '#64748b', borderBottom: '1px solid #f8fafc' }}>
                      <div style={{ fontWeight: 600, color: '#1e293b' }}>{booking.clientName || '—'}</div>
                      {booking.clientEmail && (
                        <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: 2 }}>{booking.clientEmail}</div>
                      )}
                    </td>

                    {/* Event/Note field */}
                    <td style={{ padding: '0.85rem 1.1rem', fontSize: '0.8rem', color: '#64748b', borderBottom: '1px solid #f8fafc', maxWidth: 180 }}>
                      <span style={{
                        display: '-webkit-box', WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical', overflow: 'hidden',
                      }}>
                        {noteField}
                      </span>
                    </td>

                    {/* Date */}
                    <td style={{ padding: '0.85rem 1.1rem', fontSize: '0.8rem', color: '#94a3b8', borderBottom: '1px solid #f8fafc', whiteSpace: 'nowrap' }}>
                      {booking.date || '—'}
                    </td>

                    {/* Amount */}
                    <td style={{ padding: '0.85rem 1.1rem', fontWeight: 700, color: '#C4622D', borderBottom: '1px solid #f8fafc', whiteSpace: 'nowrap' }}>
                      ₹{Number(booking.amount || 0).toLocaleString('en-IN')}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '0.85rem 1.1rem', borderBottom: '1px solid #f8fafc' }}>
                      <span style={{
                        display: 'inline-block', padding: '4px 10px', borderRadius: '20px',
                        fontSize: '0.72rem', fontWeight: 700,
                        background: statusSty.bg, color: statusSty.text,
                      }}>
                        {booking.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '0.85rem 1.1rem', textAlign: 'center', borderBottom: '1px solid #f8fafc' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                        {booking.status === 'Pending' && (
                          <>
                            <button className="ab-action-btn" style={confirmBtn} disabled={isLoading}
                              onClick={() => updateStatus(booking._id, 'Confirmed', booking)}>
                              {isLoading ? '...' : 'Confirm'}
                            </button>
                            <button className="ab-action-btn" style={cancelBtn} disabled={isLoading}
                              onClick={() => updateStatus(booking._id, 'Cancelled', booking)}>
                              {isLoading ? '...' : 'Cancel'}
                            </button>
                          </>
                        )}
                        {booking.status === 'Confirmed' && (
                          <>
                            <button className="ab-action-btn" style={completeBtn} disabled={isLoading}
                              onClick={() => updateStatus(booking._id, 'Completed', booking)}>
                              {isLoading ? '...' : 'Complete'}
                            </button>
                            <button className="ab-action-btn" style={cancelBtn} disabled={isLoading}
                              onClick={() => updateStatus(booking._id, 'Cancelled', booking)}>
                              {isLoading ? '...' : 'Cancel'}
                            </button>
                          </>
                        )}
                        {(booking.status === 'Completed' || booking.status === 'Cancelled') && (
                          <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontStyle: 'italic' }}>—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              }) : (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '3rem', color: '#cbd5e1', fontSize: '0.9rem' }}>
                    No bookings found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminBookings
