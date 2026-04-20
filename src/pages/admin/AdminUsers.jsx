import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

// ─── Role config ─────────────────────────────────────────────────────────────
const ROLE_CONFIG = {
  admin: { label: 'Admin', bg: '#fee2e2', text: '#dc2626' },
  organizer: { label: 'Organizer', bg: '#dbeafe', text: '#2563eb' },
  talent: { label: 'Talent', bg: '#dcfce7', text: '#16a34a' },
  user: { label: 'User', bg: '#f1f5f9', text: '#64748b' },
}

const AVATAR_COLORS = [
  '#6366f1', '#ec4899', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6',
]
const avatarColor = (name = '') =>
  AVATAR_COLORS[(name.charCodeAt(0) || 0) % AVATAR_COLORS.length]

const AdminUsers = () => {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loadingId, setLoadingId] = useState(null)

  const getUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users')
      setUsers((res.data?.data || []).filter(u => u._id))
    } catch {
      toast.error('Failed to fetch users')
    }
  }

  const deleteUser = async (id) => {
    const user = users.find(u => u._id === id)
    if (!window.confirm(`Delete ${user?.name}?`)) return
    try {
      setLoadingId(id)
      const toastId = toast.loading(`Deleting ${user?.name}…`)
      const res = await axios.delete(`http://localhost:5000/api/users/${id}`)
      if (res.status === 200) {
        toast.update(toastId, { render: `${user?.name} deleted`, type: 'success', isLoading: false, autoClose: 2000 })
        setUsers(prev => prev.filter(u => u._id !== id))
      }
    } catch {
      toast.error('Delete failed')
    } finally {
      setLoadingId(null)
    }
  }

  useEffect(() => { getUsers() }, [])

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Inter', 'Segoe UI', sans-serif", padding: '2rem 2.5rem' }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .au-search:focus {
          border-color: #6366f1 !important;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.12) !important;
          outline: none;
        }

        .au-row:hover {
          background: #f1f5f9 !important;
        }

        .au-row:hover .au-row-name {
          color: #6366f1;
        }

        .au-del-btn {
          padding: 0.35rem 1rem;
          border-radius: 8px;
          border: 1px solid #fecaca;
          background: #fff;
          color: #dc2626;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s, color 0.15s, box-shadow 0.15s, transform 0.15s, border-color 0.15s;
        }
        .au-del-btn:hover:not(:disabled) {
          background: #dc2626;
          color: #fff;
          border-color: #dc2626;
          box-shadow: 0 4px 14px rgba(220,38,38,0.25);
          transform: translateY(-1px);
        }
        .au-del-btn:disabled {
          background: #f1f5f9;
          color: #94a3b8;
          border-color: #e2e8f0;
          cursor: not-allowed;
        }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.3px' }}>
          User Management
        </h1>
        <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
          Manage all registered users across the platform
        </p>
      </div>

      {/* Card */}
      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 8px rgba(15,23,42,0.06)', overflow: 'hidden' }}>

        {/* Card top bar */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 600, fontSize: '0.95rem', color: '#0f172a' }}>
            <svg width="16" height="16" fill="none" stroke="#6366f1" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Users List
            <span style={{ background: '#eef2ff', color: '#6366f1', borderRadius: '20px', padding: '1px 10px', fontSize: '0.72rem', fontWeight: 700 }}>
              {filtered.length}
            </span>
          </div>

          {/* Search */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <svg style={{ position: 'absolute', left: '11px', pointerEvents: 'none' }} width="14" height="14" fill="none" stroke="#94a3b8" strokeWidth="2.5" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              className="au-search"
              type="text"
              placeholder="Search name or email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '0.48rem 1rem 0.48rem 2.2rem',
                color: '#0f172a',
                fontSize: '0.84rem',
                width: '230px',
                transition: 'border 0.2s, box-shadow 0.2s',
              }}
            />
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['#', 'User', 'Email', 'Role', 'Joined', 'Action'].map((h, i) => (
                  <th key={h} style={{
                    padding: '0.7rem 1.3rem',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    color: '#94a3b8',
                    textAlign: i === 5 ? 'center' : 'left',
                    borderBottom: '1px solid #f1f5f9',
                    whiteSpace: 'nowrap',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? filtered.map((user, index) => {
                const role = ROLE_CONFIG[user.role] || ROLE_CONFIG.user
                const color = avatarColor(user.name)
                const isDeleting = loadingId === user._id

                return (
                  <tr key={user._id} className="au-row" style={{ transition: 'background 0.15s' }}>

                    {/* # */}
                    <td style={{ padding: '0.9rem 1.3rem', fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1', borderBottom: '1px solid #f8fafc' }}>
                      {index + 1}
                    </td>

                    {/* User */}
                    <td style={{ padding: '0.9rem 1.3rem', borderBottom: '1px solid #f8fafc' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '50%',
                          background: color, color: '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: '0.9rem', flexShrink: 0,
                          boxShadow: `0 2px 8px ${color}44`,
                        }}>
                          {user.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <span className="au-row-name" style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b', transition: 'color 0.15s' }}>
                          {user.name}
                        </span>
                      </div>
                    </td>

                    {/* Email */}
                    <td style={{ padding: '0.9rem 1.3rem', fontSize: '0.83rem', color: '#64748b', borderBottom: '1px solid #f8fafc' }}>
                      {user.email}
                    </td>

                    {/* Role */}
                    <td style={{ padding: '0.9rem 1.3rem', borderBottom: '1px solid #f8fafc' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        background: role.bg,
                        color: role.text,
                        textTransform: 'capitalize',
                      }}>
                        {role.label}
                      </span>
                    </td>

                    {/* Joined */}
                    <td style={{ padding: '0.9rem 1.3rem', fontSize: '0.8rem', color: '#94a3b8', borderBottom: '1px solid #f8fafc' }}>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                        : '—'}
                    </td>

                    {/* Action */}
                    <td style={{ padding: '0.9rem 1.3rem', textAlign: 'center', borderBottom: '1px solid #f8fafc' }}>
                      <button
                        className="au-del-btn"
                        onClick={() => deleteUser(user._id)}
                        disabled={isDeleting}
                      >
                        {isDeleting ? 'Deleting…' : 'Delete'}
                      </button>
                    </td>

                  </tr>
                )
              }) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: '#cbd5e1', fontSize: '0.9rem' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔍</div>
                    No users found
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

export default AdminUsers