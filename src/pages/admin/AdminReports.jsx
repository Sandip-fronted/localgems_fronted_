import { useEffect, useState, useCallback } from 'react'

const BASE = 'http://localhost:5000/api'

async function apiFetch(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`${path} → ${res.status}`)
  return res.json()
}

function normalise(result) {
  if (Array.isArray(result)) return result
  for (const key of ['data', 'bookings', 'events', 'talents', 'reviews', 'users']) {
    if (Array.isArray(result?.[key])) return result[key]
  }
  return []
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Returns last 6 calendar months as { label, monthIndex, year }[]
function getLast6Months() {
  const result = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    result.push({ label: MONTH_LABELS[d.getMonth()], month: d.getMonth(), year: d.getFullYear() })
  }
  return result
}

function groupByMonth(items, dateField = 'createdAt') {
  const map = {}
  items.forEach(item => {
    const d = new Date(item[dateField] || item.date || item.createdAt)
    if (isNaN(d)) return
    const key = `${d.getFullYear()}-${d.getMonth()}`
    map[key] = (map[key] || 0) + 1
  })
  return map
}

function revenueByMonth(bookings) {
  const map = {}
  bookings.forEach(b => {
    if (b.status !== 'Confirmed' && b.status !== 'confirmed') return
    const d = new Date(b.createdAt || b.date)
    if (isNaN(d)) return
    const key = `${d.getFullYear()}-${d.getMonth()}`
    map[key] = (map[key] || 0) + (Number(b.amount) || 0)
  })
  return map
}

// Mini bar chart — pure CSS, no library
function BarChart({ data, months, color1, color2, formatLabel }) {
  const max = Math.max(...data, 1)
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 120 }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: color1 }}>{formatLabel(v)}</div>
          <div style={{
            width: '100%',
            background: `linear-gradient(to top, ${color1}, ${color2})`,
            borderRadius: '4px 4px 0 0',
            height: `${Math.max((v / max) * 80, v > 0 ? 4 : 0)}px`,
            transition: 'height .3s ease',
          }} />
          <div style={{ fontSize: 10, color: '#9A6040' }}>{months[i]}</div>
        </div>
      ))}
    </div>
  )
}

export default function AdminReports() {
  const [raw, setRaw] = useState({ bookings: [], events: [], talents: [], reviews: [], users: [] })
  const [loading, setLoading] = useState(true)

  const loadAll = useCallback(async () => {
    setLoading(true)
    const safe = async (path) => { try { return normalise(await apiFetch(path)) } catch { return [] } }
    const [bookings, events, talents, reviews, users] = await Promise.all([
      safe('/bookings'), safe('/events'), safe('/talents'), safe('/reviews'), safe('/users'),
    ])
    setRaw({ bookings, events, talents, reviews, users })
    setLoading(false)
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  const { bookings, events, talents, reviews, users } = raw
  const last6 = getLast6Months()
  const monthLabels = last6.map(m => m.label)

  // ── Monthly booking counts
  const bookMap = groupByMonth(bookings)
  const bookData = last6.map(m => bookMap[`${m.year}-${m.month}`] || 0)

  // ── Monthly revenue (confirmed only)
  const revMap = revenueByMonth(bookings)
  const revData = last6.map(m => revMap[`${m.year}-${m.month}`] || 0)

  // ── Derived metrics
  const confirmed = bookings.filter(b => b.status === 'Confirmed' || b.status === 'confirmed')
  const totalRev = confirmed.reduce((s, b) => s + (Number(b.amount) || 0), 0)
  const avgBookVal = confirmed.length ? Math.round(totalRev / confirmed.length) : 0

  // Top performer by total booking amount
  const talentRevMap = {}
  confirmed.forEach(b => {
    const name = b.talent?.name || b.talentName || b.talent || 'Unknown'
    talentRevMap[name] = (talentRevMap[name] || 0) + (Number(b.amount) || 0)
  })
  const topTalentEntry = Object.entries(talentRevMap).sort((a, b) => b[1] - a[1])[0]
  const topTalent = topTalentEntry?.[0] || '—'
  const topTalentAmt = topTalentEntry ? `₹${topTalentEntry[1].toLocaleString('en-IN')}` : '—'

  // Conversion: confirmed / total bookings
  const convRate = bookings.length ? Math.round((confirmed.length / bookings.length) * 100) : 0

  // Avg rating
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
    : '—'

  // Active event fill rate: in_progress or closed out of total
  const filledEvents = events.filter(e => e.status === 'in_progress' || e.status === 'closed').length
  const fillRate = events.length ? Math.round((filledEvents / events.length) * 100) : 0

  // Repeat clients: users with 2+ bookings
  const clientBookCount = {}
  bookings.forEach(b => {
    const id = b.client?._id || b.clientId || b.client || null
    if (id) clientBookCount[id] = (clientBookCount[id] || 0) + 1
  })
  const repeatClients = Object.values(clientBookCount).filter(c => c >= 2).length
  const totalClients = Object.keys(clientBookCount).length
  const repeatClientRate = totalClients ? Math.round((repeatClients / totalClients) * 100) : 0

  const metrics = [
    ['Avg. Booking Value', avgBookVal ? `₹${avgBookVal.toLocaleString('en-IN')}` : '—', `${confirmed.length} confirmed bookings`],
    ['Top Performer', topTalent, topTalentAmt],
    ['Booking Conversion', `${convRate}%`, `${confirmed.length} of ${bookings.length} bookings`],
    ['Avg. Review Rating', `${avgRating} ★`, `${reviews.length} total reviews`],
    ['Event Fill Rate', `${fillRate}%`, `${filledEvents} of ${events.length} events filled`],
    ['Repeat Clients', `${repeatClientRate}%`, `${repeatClients} of ${totalClients} clients`],
  ]

  return (
    <div>
      <div className="admin-section-title">Reports & Analytics</div>
      <div className="admin-section-sub" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Platform performance · last 6 months · live data</span>
        <button
          onClick={loadAll}
          style={{ background: 'none', border: '1px solid #C4622D', color: '#C4622D', borderRadius: 6, padding: '3px 12px', fontSize: 12, cursor: 'pointer', fontWeight: 700 }}
        >↻ Refresh</button>
      </div>

      {loading ? (
        <div style={{ padding: 48, textAlign: 'center', color: '#7A4020', fontSize: 15 }}>Loading data…</div>
      ) : (
        <>
          {/* ── Bar charts ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 16 }}>
            <div className="admin-card">
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 20 }}>Monthly Bookings</div>
              <BarChart
                data={bookData} months={monthLabels}
                color1="#C4622D" color2="#FFBE8A"
                formatLabel={v => v}
              />
            </div>

            <div className="admin-card">
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 20 }}>Revenue ₹ (Confirmed)</div>
              <BarChart
                data={revData} months={monthLabels}
                color1="#6A1FA0" color2="#C490E0"
                formatLabel={v => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : v ? `₹${v}` : '₹0'}
              />
            </div>
          </div>

          {/* ── Key metrics ── */}
          <div className="admin-card" style={{ marginTop: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 16 }}>Key Metrics Summary</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
              {metrics.map(([label, val, sub]) => (
                <div key={label} style={{ padding: '14px 16px', background: '#F7F0E8', borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: '#7A4020', textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: 700, marginBottom: 4 }}>{label}</div>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 800, color: '#2C1A0E', wordBreak: 'break-word' }}>{val}</div>
                  <div style={{ fontSize: 11, color: '#9A6040', marginTop: 2 }}>{sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Booking status breakdown ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 0 }}>
            <div className="admin-card">
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 14 }}>Booking Status Breakdown</div>
              {(() => {
                const statusMap = {}
                bookings.forEach(b => { statusMap[b.status] = (statusMap[b.status] || 0) + 1 })
                const statusColors = { Confirmed: '#2E7D32', confirmed: '#2E7D32', Pending: '#B45309', pending: '#B45309', Cancelled: '#B91C1C', cancelled: '#B91C1C' }
                const total = bookings.length || 1
                return Object.entries(statusMap).map(([status, count]) => (
                  <div key={status} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, color: '#2C1A0E', marginBottom: 4 }}>
                      <span style={{ textTransform: 'capitalize' }}>{status}</span>
                      <span>{count} ({Math.round((count / total) * 100)}%)</span>
                    </div>
                    <div style={{ height: 7, background: '#F2E8DB', borderRadius: 10, overflow: 'hidden' }}>
                      <div style={{ width: `${(count / total) * 100}%`, height: '100%', background: statusColors[status] || '#C4622D', borderRadius: 10 }} />
                    </div>
                  </div>
                ))
              })()}
            </div>

            <div className="admin-card">
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 14 }}>Talent Categories</div>
              {(() => {
                const catMap = {}
                talents.forEach(t => { const c = t.category || t.type || 'Other'; catMap[c] = (catMap[c] || 0) + 1 })
                const maxCount = Math.max(...Object.values(catMap), 1)
                return Object.entries(catMap).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
                  <div key={cat} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, color: '#2C1A0E', marginBottom: 4 }}>
                      <span>{cat}</span><span>{count}</span>
                    </div>
                    <div style={{ height: 7, background: '#F2E8DB', borderRadius: 10, overflow: 'hidden' }}>
                      <div style={{ width: `${(count / maxCount) * 100}%`, height: '100%', background: '#C4622D', borderRadius: 10 }} />
                    </div>
                  </div>
                ))
              })()}
            </div>
          </div>
        </>
      )}
    </div>
  )
}