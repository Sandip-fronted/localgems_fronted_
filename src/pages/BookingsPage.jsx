import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

const STATUS_CONFIG = {
  Pending: { bg: '#FFF3CD', text: '#856404' },
  Confirmed: { bg: '#D4EDDA', text: '#155724' },
  Cancelled: { bg: '#F8D7DA', text: '#721c24' },
  Completed: { bg: '#D0E8FF', text: '#0D47A1' },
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

const confirmBtn = {
  ...actionBtn,
  background: '#dcfce7',
  color: '#16a34a',
}

const completeBtn = {
  ...actionBtn,
  background: '#dbeafe',
  color: '#2563eb',
}

const cancelBtn = {
  ...actionBtn,
  background: '#fee2e2',
  color: '#dc2626',
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState([])
  const [search, setSearch] = useState('')
  const [loadingId, setLoadingId] = useState(null)

  const getBookings = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/bookings')
      setBookings(res.data?.data || [])
    } catch (error) {
      toast.error('Failed to fetch bookings')
    }
  }

  const updateStatus = async (id, status) => {
    try {
      setLoadingId(id)

      const res = await axios.put(`http://localhost:5000/api/bookings/${id}`, { status })

      if (res.status === 200) {
        setBookings(prev =>
          prev.map(item =>
            item._id === id ? { ...item, status } : item
          )
        )
        toast.success(`Booking updated to ${status}`)
      }
    } catch (error) {
      toast.error('Failed to update booking')
    } finally {
      setLoadingId(null)
    }
  }

  useEffect(() => {
    getBookings()
  }, [])

  const filtered = bookings.filter(item =>
    item.talentName?.toLowerCase().includes(search.toLowerCase()) ||
    item.clientName?.toLowerCase().includes(search.toLowerCase()) ||
    item.eventName?.toLowerCase().includes(search.toLowerCase()) ||
    item.status?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '2rem 2.5rem' }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 700, color: '#0f172a' }}>
          Booking Management
        </h1>
        <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
          Original bookings from backend API
        </p>
      </div>

      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#0f172a' }}>
            Bookings List
            <span style={{ marginLeft: '10px', background: '#eef2ff', color: '#6366f1', borderRadius: '20px', padding: '1px 10px', fontSize: '0.72rem', fontWeight: 700 }}>
              {filtered.length}
            </span>
          </div>

          <input
            type="text"
            placeholder="Search talent, client, event..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '0.48rem 1rem',
              color: '#0f172a',
              fontSize: '0.84rem',
              width: '260px',
            }}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['#', 'Talent', 'Client', 'Event', 'Date', 'Amount', 'Status', 'Actions'].map((h, i) => (
                  <th
                    key={h}
                    style={{
                      padding: '0.7rem 1.3rem',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: '#94a3b8',
                      textAlign: i === 7 ? 'center' : 'left',
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.length > 0 ? (
                filtered.map((booking, index) => {
                  const statusStyle = STATUS_CONFIG[booking.status] || {}
                  const isLoading = loadingId === booking._id

                  return (
                    <tr key={booking._id}>
                      <td style={{ padding: '0.9rem 1.3rem', color: '#cbd5e1', borderBottom: '1px solid #f8fafc' }}>
                        {index + 1}
                      </td>

                      <td style={{ padding: '0.9rem 1.3rem', fontWeight: 600, color: '#1e293b', borderBottom: '1px solid #f8fafc' }}>
                        {booking.talentAvatar} {booking.talentName}
                      </td>

                      <td style={{ padding: '0.9rem 1.3rem', color: '#64748b', borderBottom: '1px solid #f8fafc' }}>
                        {booking.clientName}
                      </td>

                      <td style={{ padding: '0.9rem 1.3rem', color: '#64748b', borderBottom: '1px solid #f8fafc' }}>
                        {booking.eventName}
                      </td>

                      <td style={{ padding: '0.9rem 1.3rem', color: '#94a3b8', borderBottom: '1px solid #f8fafc' }}>
                        {booking.date}
                      </td>

                      <td style={{ padding: '0.9rem 1.3rem', fontWeight: 700, color: '#C4622D', borderBottom: '1px solid #f8fafc' }}>
                        ₹{booking.amount?.toLocaleString()}
                      </td>

                      <td style={{ padding: '0.9rem 1.3rem', borderBottom: '1px solid #f8fafc' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            background: statusStyle.bg,
                            color: statusStyle.text,
                          }}
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td style={{ padding: '0.9rem 1.3rem', textAlign: 'center', borderBottom: '1px solid #f8fafc' }}>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                          {booking.status === 'Pending' && (
                            <>
                              <button
                                style={confirmBtn}
                                onClick={() => updateStatus(booking._id, 'Confirmed')}
                                disabled={isLoading}
                              >
                                {isLoading ? 'Updating...' : 'Confirm'}
                              </button>

                              <button
                                style={cancelBtn}
                                onClick={() => updateStatus(booking._id, 'Cancelled')}
                                disabled={isLoading}
                              >
                                {isLoading ? 'Updating...' : 'Cancel'}
                              </button>
                            </>
                          )}

                          {booking.status === 'Confirmed' && (
                            <>
                              <button
                                style={completeBtn}
                                onClick={() => updateStatus(booking._id, 'Completed')}
                                disabled={isLoading}
                              >
                                {isLoading ? 'Updating...' : 'Complete'}
                              </button>

                              <button
                                style={cancelBtn}
                                onClick={() => updateStatus(booking._id, 'Cancelled')}
                                disabled={isLoading}
                              >
                                {isLoading ? 'Updating...' : 'Cancel'}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '3rem', color: '#cbd5e1' }}>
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
