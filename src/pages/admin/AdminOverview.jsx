import { useEffect, useState, useCallback } from 'react'

// ── Sparkline ──────────────────────────────────────────────────────────────
function SparklineChart({ data }) {
  if (!data || data.length === 0) return null
  const max = Math.max(...data, 1)
  return (
    <div className="sparkline">
      {data.map((v, i) => (
        <div key={i} className="sparkline-bar" style={{ height: `${(v / max) * 100}%` }} />
      ))}
    </div>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────
const BASE = 'http://localhost:5000/api'

async function apiFetch(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`${path} → ${res.status}`)
  return res.json()
}

/** Build a 7-item daily-count sparkline from an array of objects with a date field */
function buildSpark(items, dateField = 'createdAt') {
  const counts = Array(7).fill(0)
  const now = Date.now()
  items.forEach(item => {
    const d = new Date(item[dateField] || item.date || item.createdAt || now)
    const daysAgo = Math.floor((now - d.getTime()) / 86_400_000)
    if (daysAgo >= 0 && daysAgo < 7) counts[6 - daysAgo]++
  })
  return counts
}

// ── Component ──────────────────────────────────────────────────────────────
export default function AdminOverview() {
  const [data, setData] = useState({
    talents: [],
    events: [],
    bookings: [],
    reviews: [],
    users: [],
    stats: null,   // from /api/users/stats if it exists
  })
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState([])

  const loadAll = useCallback(async () => {
    setLoading(true)
    const errs = []

    const safe = async (key, path) => {
      try {
        const result = await apiFetch(path)
        // Normalise: some endpoints return { data: [...] }, some return plain array
        return Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
            ? result.data
            : Array.isArray(result?.bookings)
              ? result.bookings
              : Array.isArray(result?.events)
                ? result.events
                : Array.isArray(result?.talents)
                  ? result.talents
                  : Array.isArray(result?.reviews)
                    ? result.reviews
                    : Array.isArray(result?.users)
                      ? result.users
                      : []
      } catch (err) {
        errs.push(`${key}: ${err.message}`)
        return []
      }
    }

    // /api/users/stats may return a plain object, handle separately
    let stats = null
    try {
      const r = await apiFetch('/users/stats')
      if (r && typeof r === 'object' && !Array.isArray(r)) stats = r
    } catch (_) { /* optional endpoint */ }

    const [talents, events, bookings, reviews, users] = await Promise.all([
      safe('talents', '/talents'),
      safe('events', '/events'),
      safe('bookings', '/bookings'),
      safe('reviews', '/reviews'),
      safe('users', '/users'),
    ])

    setData({ talents, events, bookings, reviews, users, stats })
    setErrors(errs)
    setLoading(false)
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  // ── Derived metrics ────────────────────────────────────────────────────
  const { talents, events, bookings, reviews, users, stats } = data

  const activeEvents = events.filter(e =>
    e.status === 'Open' || e.status === 'Active' || e.status === 'active')
  const confirmedBookings = bookings.filter(b =>
    b.status === 'Confirmed' || b.status === 'confirmed')
  const totalRevenue = confirmedBookings.reduce((s, b) => s + (Number(b.amount) || 0), 0)
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
    : '—'

  const statCards = [
    {
      icon: '🌟', label: 'Total Talents',
      value: stats?.totalTalents ?? talents.length,
      sub: `${talents.filter(t => t.status === 'active' || t.isActive).length} active`,
      color: '#C4622D', spark: buildSpark(talents),
    },
    {
      icon: '📅', label: 'Active Events',
      value: stats?.activeEvents ?? activeEvents.length,
      sub: `${events.length} total events`,
      color: '#2E7D32', spark: buildSpark(events),
    },
    {
      icon: '📋', label: 'Total Bookings',
      value: stats?.totalBookings ?? bookings.length,
      sub: `${confirmedBookings.length} confirmed`,
      color: '#1565C0', spark: buildSpark(bookings),
    },
    {
      icon: '💰', label: 'Revenue (₹)',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      sub: 'Confirmed bookings only',
      color: '#6A1FA0', spark: buildSpark(confirmedBookings),
    },
    {
      icon: '👥', label: 'Registered Users',
      value: stats?.totalUsers ?? users.length,
      sub: `${users.filter(u => u.status === 'suspended' || u.isSuspended).length} suspended`,
      color: '#B45309', spark: buildSpark(users),
    },
    {
      icon: '⭐', label: 'Total Reviews',
      value: stats?.totalReviews ?? reviews.length,
      sub: `Avg ${avgRating} ★`,
      color: '#E8A730', spark: buildSpark(reviews),
    },
  ]

  // Group talents by category
  const categoryMap = {}
  talents.forEach(t => {
    const cat = t.category || t.type || 'Other'
    categoryMap[cat] = (categoryMap[cat] || 0) + 1
  })
  const categories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1])
  const maxCatCount = categories[0]?.[1] || 1

  // Recent 4 bookings (newest first)
  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0))
    .slice(0, 4)

  // ── Render ─────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: 'center', color: '#7A4020', fontFamily: "'Playfair Display', serif", fontSize: 20 }}>
        Loading dashboard…
      </div>
    )
  }

  return (
    <div>
      <div className="admin-section-title">Dashboard Overview</div>
      <div className="admin-section-sub">
        Welcome back, Admin · Last updated just now
      </div>

      {/* API errors (dev-only notice) */}
      {errors.length > 0 && (
        <div style={{ background: '#FFF3CD', border: '1px solid #FFEEBA', borderRadius: 8, padding: '10px 16px', marginBottom: 16, fontSize: 12, color: '#856404' }}>
          ⚠️ Some endpoints returned errors — check your backend:
          <ul style={{ margin: '6px 0 0 16px', padding: 0 }}>
            {errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      {/* Stat Cards */}
      <div className="admin-stat-grid">
        {statCards.map(s => (
          <div key={s.label} className="admin-stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 11, color: '#7A4020', textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: 700, marginBottom: 4 }}>
                  {s.label}
                </div>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 900, color: s.color }}>
                  {s.value}
                </div>
              </div>
              <div style={{ fontSize: 24 }}>{s.icon}</div>
            </div>
            <SparklineChart data={s.spark} />
            <div style={{ fontSize: 11, color: '#9A6040', marginTop: 6 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Recent Bookings */}
        <div className="admin-card">
          <div style={{ fontWeight: 800, fontSize: 15, color: '#2C1A0E', marginBottom: 16 }}>Recent Bookings</div>
          {recentBookings.length === 0 && (
            <div style={{ color: '#9A6040', fontSize: 13 }}>No bookings found.</div>
          )}
          {recentBookings.map(b => (
            <div key={b._id || b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid #F2E8DB' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{b.talent?.name || b.talentName || b.talent || 'Unknown Talent'}</div>
                <div style={{ fontSize: 11, color: '#7A4020' }}>
                  {b.client?.name || b.clientName || b.client || 'Unknown Client'} · {b.date || b.eventDate || '—'}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, color: '#C4622D', fontSize: 14 }}>
                  ₹{Number(b.amount || 0).toLocaleString('en-IN')}
                </div>
                <span
                  className="admin-badge"
                  style={{
                    background:
                      b.status === 'Confirmed' || b.status === 'confirmed' ? '#D4EDDA'
                        : b.status === 'Pending' || b.status === 'pending' ? '#FFF3CD'
                          : '#F8D7DA',
                    color:
                      b.status === 'Confirmed' || b.status === 'confirmed' ? '#155724'
                        : b.status === 'Pending' || b.status === 'pending' ? '#856404'
                          : '#721c24',
                  }}
                >
                  {b.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Talent by Category (real) */}
        <div className="admin-card">
          <div style={{ fontWeight: 800, fontSize: 15, color: '#2C1A0E', marginBottom: 16 }}>Talent by Category</div>
          {categories.length === 0 && (
            <div style={{ color: '#9A6040', fontSize: 13 }}>No talent data found.</div>
          )}
          {categories.map(([cat, count]) => (
            <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{cat}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 80, height: 6, background: '#F2E8DB', borderRadius: 10, overflow: 'hidden' }}>
                  <div style={{ width: `${(count / maxCatCount) * 100}%`, height: '100%', background: '#C4622D', borderRadius: 10 }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#C4622D', minWidth: 16 }}>{count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick reload */}
      <div style={{ textAlign: 'right', marginTop: 8 }}>
        <button
          onClick={loadAll}
          style={{ background: 'none', border: '1px solid #C4622D', color: '#C4622D', borderRadius: 6, padding: '4px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 700 }}
        >
          ↻ Refresh
        </button>
      </div>
    </div>
  )
}