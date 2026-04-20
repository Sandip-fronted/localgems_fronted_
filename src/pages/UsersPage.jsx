import { useState } from 'react'
import { MOCK_USERS } from '../data/users'

export default function UsersPage({ openMessage }) {
  const [search, setSearch] = useState('')
  const activeUsers = MOCK_USERS.filter(u => u.status === 'Active')
  const filtered = activeUsers.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '44px 32px' }}>
      <p className="section-label">COMMUNITY</p>
      <h1 className="display" style={{ fontSize: 38, fontWeight: 900, marginBottom: 6 }}>Members</h1>
      <p style={{ color: '#7A4020', fontSize: 15, marginBottom: 28 }}>Connect with organizers, talent, and community members</p>

      <div style={{ marginBottom: 24 }}>
        <input
          placeholder="🔍  Search members..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 360 }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {filtered.map(u => (
          <div key={u.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, #F2E8DB, #E8D9C8)', padding: '24px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>{u.avatar}</div>
              <h3 style={{ fontWeight: 800, fontSize: 17, marginBottom: 6 }}>{u.name}</h3>
              <span
                className="admin-badge"
                style={{ background: '#C4622D', color: 'white', fontSize: 11 }}
              >
                {u.role}
              </span>
            </div>
            <div style={{ padding: '14px 20px 18px' }}>
              <div style={{ fontSize: 12, color: '#7A4020', marginBottom: 6 }}>
                <span>✉️ {u.email}</span>
              </div>
              <div style={{ fontSize: 12, color: '#7A4020', marginBottom: 14, display: 'flex', gap: 12 }}>
                <span>📅 Joined {u.joined}</span>
                {u.bookings > 0 && <span>📋 {u.bookings} bookings</span>}
              </div>
              <button
                className="btn-outline"
                style={{ width: '100%', fontSize: 13 }}
                onClick={() => openMessage && openMessage({
                  id: 900 + u.id,
                  name: u.name,
                  avatar: u.avatar,
                  skill: u.role,
                  location: 'Ahmedabad',
                  color: '#E8D9C8',
                })}
              >
                💬 Message
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
