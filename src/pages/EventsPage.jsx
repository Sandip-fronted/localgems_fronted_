import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'

const API_BASE = 'http://localhost:5000/api'

/* ─── Helpers ─── */
const normalizeEvent = (e) => ({
  ...e,
  _id: e._id || e.id,
  title: e.title || 'Untitled Event',
  skill: e.skill || 'General',
  description: e.description || 'No description provided.',
  location: e.location || 'TBD',
  date: e.date || null,
  budget: Number(e.budget || 0),
  status: e.status || 'open',
  organizer: typeof e.organizer === 'object'
    ? (e.organizer?.name || e.organizer?.email || 'Unknown')
    : (e.organizerName || e.organizer || 'Unknown'),
  tags: Array.isArray(e.tags) ? e.tags : [],
  slots: Number(e.slots || 0),
})

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const text = await res.text()
  const json = text ? JSON.parse(text) : {}
  if (!res.ok) throw new Error(json.message || 'API error')
  return json.data ?? json
}

/* ─── Module-level store ─── */
let _eventsStore = []
let _fetchedOnce = false

/* ─── localStorage helpers for registered event bookings (per-date) ─── */
const STORAGE_KEY = 'registeredEventBookings'

function sanitizeDate(date) {
  return String(date || '').trim().slice(0, 10)
}

function buildEventBookingKey(eventId, date) {
  const d = sanitizeDate(date)
  return eventId && d ? `${String(eventId)}__${d}` : ''
}

function loadRegisteredBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : []
  } catch { return [] }
}

function saveRegisteredBookings(arr) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)) } catch { }
}

/* ─── Color palette per skill (deterministic) ─── */
const PALETTES = [
  { bg: 'linear-gradient(145deg,#0F2027,#203A43,#2C5364)', accent: '#38BDF8', soft: '#0EA5E920' },
  { bg: 'linear-gradient(145deg,#1A0533,#3B0764,#6B21A8)', accent: '#C084FC', soft: '#A855F720' },
  { bg: 'linear-gradient(145deg,#052e16,#166534,#15803d)', accent: '#4ADE80', soft: '#22C55E20' },
  { bg: 'linear-gradient(145deg,#431407,#9A3412,#C2410C)', accent: '#FB923C', soft: '#F9731620' },
  { bg: 'linear-gradient(145deg,#0c1445,#1e3a8a,#1d4ed8)', accent: '#60A5FA', soft: '#3B82F620' },
  { bg: 'linear-gradient(145deg,#3f0011,#881337,#BE123C)', accent: '#FB7185', soft: '#F4365220' },
  { bg: 'linear-gradient(145deg,#1c1003,#78350f,#B45309)', accent: '#FCD34D', soft: '#F59E0B20' },
  { bg: 'linear-gradient(145deg,#052830,#0E7490,#0891B2)', accent: '#22D3EE', soft: '#06B6D420' },
]

function getPalette(str) {
  let h = 0
  for (let i = 0; i < (str?.length || 0); i++) h = str.charCodeAt(i) + ((h << 5) - h)
  return PALETTES[Math.abs(h) % PALETTES.length]
}

const STATUS_CONFIG = {
  open: { label: 'Open', bg: '#052e16', color: '#4ADE80', dot: '#4ADE80' },
  in_progress: { label: 'In Progress', bg: '#1c1003', color: '#FCD34D', dot: '#FCD34D' },
  closed: { label: 'Closed', bg: '#3f0011', color: '#FB7185', dot: '#FB7185' },
}

const formatDate = (d) => {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

/* ─── Stars ─── */
function Stars({ rating, size = 11 }) {
  return (
    <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ fontSize: size, color: i <= Math.round(rating) ? '#FBBF24' : '#374151' }}>★</span>
      ))}
      <span style={{ fontSize: size, color: '#9CA3AF', marginLeft: '4px' }}>{Number(rating).toFixed(1)}</span>
    </div>
  )
}

/* ─── MetaPill ─── */
function MetaPill({ icon, label }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 9px', borderRadius: 6,
      background: '#1F2937', color: '#9CA3AF',
      fontSize: 11, fontWeight: 500,
    }}>
      {icon} {label}
    </span>
  )
}

/* ─── FilterChip ─── */
function FilterChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '7px 16px', borderRadius: 20,
        border: active ? 'none' : '1px solid #374151',
        background: active ? 'linear-gradient(135deg,#38BDF8,#6366F1)' : '#1F2937',
        color: active ? '#000' : '#9CA3AF',
        fontWeight: active ? 800 : 500, fontSize: 12,
        cursor: 'pointer', transition: 'all 0.18s',
        boxShadow: active ? '0 4px 14px rgba(56,189,248,0.35)' : 'none',
        letterSpacing: '0.01em', whiteSpace: 'nowrap',
      }}
    >
      {label}
    </button>
  )
}

/* ══════════════════════════════════════════
   DETAIL MODAL
══════════════════════════════════════════ */
function DetailModal({ event, onClose, onBook, booked }) {
  const palette = getPalette(event.skill)
  const statusCfg = STATUS_CONFIG[event.status] || STATUS_CONFIG.open
  const initials = event.title.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleBackdrop = (e) => { if (e.target === e.currentTarget) onClose() }

  return (
    <div
      onClick={handleBackdrop}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px', animation: 'fadeIn 0.2s ease',
      }}
    >
      <div style={{
        width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto',
        background: '#111827', borderRadius: 24,
        border: `1px solid ${palette.accent}33`,
        boxShadow: `0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px ${palette.accent}22`,
        animation: 'slideUp 0.3s cubic-bezier(0.22,1,0.36,1)',
        position: 'relative',
      }}>
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 16, right: 16, zIndex: 10,
            width: 36, height: 36, borderRadius: '50%',
            background: '#1F2937', border: '1px solid #374151',
            color: '#9CA3AF', fontSize: 18, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >✕</button>

        {/* Banner */}
        <div style={{
          background: palette.bg, padding: '36px 28px 28px',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: `${palette.accent}15` }} />
          <div style={{ position: 'absolute', bottom: -20, left: 40, width: 80, height: 80, borderRadius: '50%', background: `${palette.accent}10` }} />

          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            background: statusCfg.bg, color: statusCfg.color,
            padding: '4px 12px', borderRadius: 20,
            fontSize: 10, fontWeight: 700, letterSpacing: '0.06em',
            marginBottom: 16,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusCfg.dot }} />
            {statusCfg.label.toUpperCase()}
          </span>

          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%', flexShrink: 0,
              background: `${palette.accent}33`,
              border: `3px solid ${palette.accent}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 26, fontWeight: 800, color: palette.accent,
              boxShadow: `0 0 30px ${palette.accent}44`,
            }}>
              {initials}
            </div>
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: 26, fontWeight: 800, color: '#F9FAFB', letterSpacing: '-0.5px' }}>
                {event.title}
              </h2>
              <div style={{ fontSize: 13, color: palette.accent, fontWeight: 700, letterSpacing: '0.08em', marginBottom: 8 }}>
                {event.skill.toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{
              fontSize: 20, fontWeight: 900, color: palette.accent,
              background: palette.soft, padding: '6px 16px', borderRadius: 10,
            }}>
              ₹{Number(event.budget).toLocaleString('en-IN')}
            </span>
            <MetaPill icon="📍" label={event.location} />
            <MetaPill icon="📅" label={formatDate(event.date)} />
            <MetaPill icon="👤" label={event.organizer} />
            {event.slots > 0 && <MetaPill icon="🎟" label={`${event.slots} slots`} />}
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>About</div>
            <p style={{ margin: 0, fontSize: 14, color: '#D1D5DB', lineHeight: 1.7 }}>{event.description}</p>
          </div>

          {event.tags.length > 0 && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Tags</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {event.tags.map(tag => (
                  <span key={tag} style={{
                    padding: '5px 12px', borderRadius: 8,
                    background: `${palette.accent}18`, color: palette.accent,
                    fontSize: 12, fontWeight: 600,
                  }}>#{tag}</span>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button
              onClick={onClose}
              style={{
                flex: 1, padding: '13px 0',
                background: 'transparent', border: '1.5px solid #374151',
                borderRadius: 12, color: '#9CA3AF',
                fontSize: 14, fontWeight: 700, cursor: 'pointer',
              }}
            >
              ← Back
            </button>
            <button
              onClick={onBook}
              disabled={booked || event.status === 'closed'}
              style={{
                flex: 2, padding: '13px 0',
                background: (booked || event.status === 'closed') ? '#1F2937' : palette.accent,
                border: 'none', borderRadius: 12,
                color: (booked || event.status === 'closed') ? '#6B7280' : '#000',
                fontSize: 14, fontWeight: 800,
                cursor: (booked || event.status === 'closed') ? 'default' : 'pointer',
                boxShadow: (booked || event.status === 'closed') ? 'none' : `0 6px 20px ${palette.accent}44`,
              }}
            >
              {booked ? '✓ Already Registered' : event.status === 'closed' ? 'Event Closed' : `Register — ₹${Number(event.budget).toLocaleString('en-IN')}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════
   BOOKING MODAL
══════════════════════════════════════════ */
const BOOKING_STEPS = ['Details', 'Schedule', 'Confirm']

function EventBookingModal({ event, onClose, onConfirm, registeredBookings = [] }) {
  const palette = getPalette(event.skill)
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', time: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const serverBookedDates = Array.isArray(event?._serverBookedDates) ? event._serverBookedDates.map(d => sanitizeDate(d)).filter(Boolean) : []

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleBackdrop = (e) => { if (e.target === e.currentTarget && !submitting) onClose() }
  const update = (field, val) => setForm(prev => ({ ...prev, [field]: val }))

  const selectedBookingKey = buildEventBookingKey(event?._id, form.date)
  const alreadyBookedForDate = Boolean(selectedBookingKey) && registeredBookings.includes(selectedBookingKey)

  const canNext = () => {
    if (step === 0) return form.name.trim() && form.email.trim()
    if (step === 1) {
      if (!form.date || !form.time) return false
      // disallow progressing if date is already booked on server (active) or locally registered
      if (serverBookedDates.includes(sanitizeDate(form.date))) return false
      if (selectedBookingKey && registeredBookings.includes(selectedBookingKey)) return false
      return true
    }
    return true
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      // Create Razorpay order on backend (amount in paise)
      const amountPaise = Math.round((Number(event.budget) || 0) * 100)
      const order = await apiFetch('/payments/razorpay/order', { method: 'POST', body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt: `event_${event._id}_${Date.now()}` }) })

      // Load Razorpay SDK if needed
      await new Promise((resolve, reject) => {
        if (window.Razorpay) return resolve()
        const s = document.createElement('script')
        s.src = 'https://checkout.razorpay.com/v1/checkout.js'
        s.onload = () => resolve()
        s.onerror = () => reject(new Error('Failed to load Razorpay SDK'))
        document.body.appendChild(s)
      })

      // Prepare booking payload to send to verify endpoint
      const bookingPayload = {
        bookingType: 'event',
        eventId: event._id || null,
        eventTitle: event.title || '',
        talentId: null,
        talentName: null,
        talentAvatar: null,
        clientName: form.name,
        clientEmail: form.email,
        clientPhone: form.phone,
        eventName: `Registration for ${event.title}`,
        date: form.date ? `${form.date} ${form.time}`.trim() : 'TBD',
        amount: event.budget,
        notes: form.message || 'Paid via Razorpay',
      }

      const options = {
        key: order.key || order.key_id || process.env.VITE_RAZORPAY_KEY,
        amount: order.amount || amountPaise,
        currency: order.currency || 'INR',
        name: 'LocalGems',
        description: `Registration for ${event.title}`,
        order_id: order.id || order.orderId,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        handler: async function (paymentResult) {
          try {
            const verifyRes = await apiFetch('/payments/razorpay/verify', { method: 'POST', body: JSON.stringify({ ...paymentResult, booking: bookingPayload }) })
            if (verifyRes && verifyRes.success) {
              onConfirm(event._id, form.date)
              setSuccess(true)
            } else {
              throw new Error((verifyRes && verifyRes.message) || 'Payment verification failed')
            }
          } catch (err) {
            console.error(err)
            toast.error(err.message || 'Payment verification or registration failed.')
          }
        },
        modal: { ondismiss: () => { setSubmitting(false); toast.info('Payment cancelled') } },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      console.error(err)
      toast.error(err.message || 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.80)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      animation: 'fadeIn 0.2s ease',
    }}>
      <div style={{
        width: '100%', maxWidth: 440, background: '#111827',
        borderRadius: 24, border: `1px solid ${palette.accent}44`,
        boxShadow: '0 30px 80px rgba(0,0,0,0.7)',
        padding: '48px 36px', textAlign: 'center',
        animation: 'slideUp 0.35s cubic-bezier(0.22,1,0.36,1)',
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%', margin: '0 auto 20px',
          background: `${palette.accent}22`, border: `2px solid ${palette.accent}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 32, boxShadow: `0 0 30px ${palette.accent}44`,
        }}>✓</div>
        <h2 style={{ margin: '0 0 10px', fontSize: 24, fontWeight: 800, color: '#F9FAFB' }}>Registration Confirmed!</h2>
        <p style={{ margin: '0 0 8px', color: '#9CA3AF', fontSize: 14, lineHeight: 1.6 }}>
          You've registered for <strong style={{ color: palette.accent }}>{event.title}</strong>.
        </p>
        <p style={{ margin: '0 0 32px', color: '#6B7280', fontSize: 13 }}>📅 {form.date} at {form.time}</p>
        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '14px 0', background: palette.accent,
            border: 'none', borderRadius: 12, color: '#000',
            fontSize: 14, fontWeight: 800, cursor: 'pointer',
            boxShadow: `0 6px 20px ${palette.accent}44`,
          }}
        >
          Done — Back to Events
        </button>
      </div>
    </div>
  )

  return (
    <div
      onClick={handleBackdrop}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        animation: 'fadeIn 0.2s ease',
      }}
    >
      <div style={{
        width: '100%', maxWidth: 480, background: '#111827', borderRadius: 24,
        border: `1px solid ${palette.accent}33`,
        boxShadow: '0 30px 80px rgba(0,0,0,0.7)', overflow: 'hidden',
        animation: 'slideUp 0.3s cubic-bezier(0.22,1,0.36,1)',
      }}>
        {/* Header */}
        <div style={{ background: palette.bg, padding: '24px 28px 20px', position: 'relative' }}>
          <button
            onClick={onClose}
            style={{
              position: 'absolute', top: 16, right: 16,
              width: 32, height: 32, borderRadius: '50%',
              background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)',
              color: '#fff', fontSize: 14, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >✕</button>
          <div style={{ fontSize: 11, color: palette.accent, fontWeight: 700, letterSpacing: '0.1em', marginBottom: 4 }}>
            EVENT REGISTRATION
          </div>
          <h2 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 800, color: '#F9FAFB' }}>
            {event.title}
          </h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {BOOKING_STEPS.map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: i <= step ? palette.accent : 'rgba(255,255,255,0.15)',
                  color: i <= step ? '#000' : 'rgba(255,255,255,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontWeight: 800, transition: 'all 0.3s',
                }}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, color: i === step ? '#F9FAFB' : 'rgba(255,255,255,0.4)' }}>{s}</span>
                {i < BOOKING_STEPS.length - 1 && (
                  <div style={{ width: 20, height: 1, background: 'rgba(255,255,255,0.15)' }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <div style={{ padding: '28px' }}>
          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>Enter your contact details to register.</p>
              <BookingField label="Full Name *" value={form.name} onChange={v => update('name', v)} placeholder="Your full name" accent={palette.accent} />
              <BookingField label="Email *" value={form.email} onChange={v => update('email', v)} placeholder="you@example.com" type="email" accent={palette.accent} />
              <BookingField label="Phone" value={form.phone} onChange={v => update('phone', v)} placeholder="+91 98765 43210" type="tel" accent={palette.accent} />
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>Pick your preferred attendance slot.</p>
              <BookingField label="Date *" value={form.date} onChange={v => update('date', v)} type="date" accent={palette.accent} />
              <BookingField label="Time *" value={form.time} onChange={v => update('time', v)} type="time" accent={palette.accent} />
              {(serverBookedDates.includes(sanitizeDate(form.date)) || alreadyBookedForDate) && (
                <div style={{
                  background: '#3f0011',
                  border: '1px solid #7f1d1d',
                  borderRadius: 10,
                  padding: '11px 14px',
                  fontSize: 12,
                  color: '#FCA5A5',
                }}>
                  This date is already booked for this event. If the booking is later cancelled or completed, the date will become available again.
                </div>
              )}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#9CA3AF', marginBottom: 6, letterSpacing: '0.05em' }}>
                  Message (optional)
                </label>
                <textarea
                  value={form.message}
                  onChange={e => update('message', e.target.value)}
                  placeholder="Any special requirements or questions..."
                  rows={3}
                  style={{
                    width: '100%', padding: '11px 14px',
                    background: '#1F2937', border: '1.5px solid #374151',
                    borderRadius: 10, color: '#F9FAFB', fontSize: 13,
                    fontFamily: 'inherit', resize: 'vertical', outline: 'none',
                    transition: 'border-color 0.15s', boxSizing: 'border-box',
                  }}
                  onFocus={e => e.target.style.borderColor = palette.accent}
                  onBlur={e => e.target.style.borderColor = '#374151'}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>Review your registration before confirming.</p>
              <div style={{ background: '#1F2937', borderRadius: 12, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  ['Event', event.title],
                  ['Skill', event.skill],
                  ['Fee', `₹${Number(event.budget).toLocaleString('en-IN')}`],
                  ['Name', form.name],
                  ['Email', form.email],
                  ...(form.phone ? [['Phone', form.phone]] : []),
                  ['Date', form.date],
                  ['Time', form.time],
                  ...(form.message ? [['Note', form.message]] : []),
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ fontSize: 12, color: '#6B7280', fontWeight: 600, minWidth: 60 }}>{k}</span>
                    <span style={{ fontSize: 12, color: '#D1D5DB', fontWeight: 500, textAlign: 'right' }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{
                background: `${palette.accent}12`, border: `1px solid ${palette.accent}33`,
                borderRadius: 10, padding: '11px 14px',
                fontSize: 12, color: palette.accent,
              }}>
                💡 By confirming, you agree to participate in this event. Fees are handled separately.
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
            {step > 0 && (
              <button
                onClick={() => setStep(s => s - 1)}
                style={{
                  flex: 1, padding: '12px 0',
                  background: 'transparent', border: '1.5px solid #374151',
                  borderRadius: 10, color: '#9CA3AF',
                  fontSize: 13, fontWeight: 700, cursor: 'pointer',
                }}
              >← Back</button>
            )}
            <button
              onClick={step === BOOKING_STEPS.length - 1 ? handleSubmit : () => setStep(s => s + 1)}
              disabled={!canNext() || submitting}
              style={{
                flex: 2, padding: '12px 0',
                background: canNext() && !submitting ? palette.accent : '#1F2937',
                border: 'none', borderRadius: 10,
                color: canNext() && !submitting ? '#000' : '#4B5563',
                fontSize: 13, fontWeight: 800,
                cursor: canNext() && !submitting ? 'pointer' : 'default',
                boxShadow: canNext() && !submitting ? `0 4px 16px ${palette.accent}44` : 'none',
              }}
            >
              {submitting ? 'Registering...' : step === BOOKING_STEPS.length - 1 ? '✓ Confirm Registration' : 'Continue →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function BookingField({ label, value, onChange, placeholder, type = 'text', accent }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#9CA3AF', marginBottom: 6, letterSpacing: '0.05em' }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%', padding: '11px 14px',
          background: '#1F2937', border: '1.5px solid #374151',
          borderRadius: 10, color: '#F9FAFB', fontSize: 13,
          fontFamily: 'inherit', outline: 'none',
          transition: 'border-color 0.15s', boxSizing: 'border-box',
        }}
        onFocus={e => e.target.style.borderColor = accent}
        onBlur={e => e.target.style.borderColor = '#374151'}
      />
    </div>
  )
}

/* ══════════════════════════════════════════
   EVENT CARD
══════════════════════════════════════════ */
function EventCard({ event, onView, onBook, booked, index }) {
  const palette = getPalette(event.skill)
  const statusCfg = STATUS_CONFIG[event.status] || STATUS_CONFIG.open
  const initials = event.title.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div
      style={{
        borderRadius: 20, overflow: 'hidden',
        background: '#111827', border: '1px solid #1F2937',
        boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        display: 'flex', flexDirection: 'column',
        animation: 'cardIn 0.5s cubic-bezier(0.22,1,0.36,1) both',
        animationDelay: `${index * 0.06}s`,
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-8px) scale(1.01)'
        e.currentTarget.style.boxShadow = `0 20px 50px rgba(0,0,0,0.55), 0 0 0 1px ${palette.accent}44`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)'
        e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.4)'
      }}
    >
      {/* Banner */}
      <div style={{ background: palette.bg, padding: '28px 24px 20px', position: 'relative', minHeight: 130 }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 90, height: 90, borderRadius: '50%', background: `${palette.accent}18`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -15, right: 30, width: 50, height: 50, borderRadius: '50%', background: `${palette.accent}12`, pointerEvents: 'none' }} />

        <span style={{
          position: 'absolute', top: 14, right: 14,
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: statusCfg.bg, color: statusCfg.color,
          padding: '3px 10px', borderRadius: 20,
          fontSize: 10, fontWeight: 700, letterSpacing: '0.05em',
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: statusCfg.dot }} />
          {statusCfg.label.toUpperCase()}
        </span>

        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: `${palette.accent}33`, border: `2.5px solid ${palette.accent}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, fontWeight: 800, color: palette.accent,
          marginBottom: 12, boxShadow: `0 0 20px ${palette.accent}44`,
        }}>
          {initials}
        </div>

        <h3 style={{ margin: '0 0 3px', fontSize: 17, fontWeight: 800, color: '#F9FAFB', letterSpacing: '-0.3px' }}>
          {event.title}
        </h3>
        <div style={{ fontSize: 12, color: palette.accent, fontWeight: 700, letterSpacing: '0.05em' }}>
          {event.skill.toUpperCase()}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '18px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <MetaPill icon="📅" label={formatDate(event.date)} />
          <span style={{
            fontSize: 14, fontWeight: 800, color: palette.accent,
            background: palette.soft, padding: '3px 10px', borderRadius: 8,
          }}>
            ₹{Number(event.budget).toLocaleString('en-IN')}
          </span>
        </div>

        <p style={{
          margin: 0, fontSize: 13, color: '#9CA3AF', lineHeight: 1.6,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {event.description}
        </p>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <MetaPill icon="📍" label={event.location} />
          <MetaPill icon="👤" label={event.organizer} />
          {event.slots > 0 && <MetaPill icon="🎟" label={`${event.slots} slots`} />}
        </div>

        {event.tags.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {event.tags.slice(0, 4).map(tag => (
              <span key={tag} style={{
                padding: '3px 9px', borderRadius: 6,
                background: `${palette.accent}18`, color: palette.accent,
                fontSize: 11, fontWeight: 600,
              }}>#{tag}</span>
            ))}
            {event.tags.length > 4 && <span style={{ fontSize: 11, color: '#6B7280', alignSelf: 'center' }}>+{event.tags.length - 4}</span>}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
          <button
            onClick={onView}
            style={{
              flex: 1, padding: '10px 0',
              background: 'transparent', border: `1.5px solid ${palette.accent}66`,
              borderRadius: 10, color: palette.accent,
              fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = `${palette.accent}18`; e.currentTarget.style.borderColor = palette.accent }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = `${palette.accent}66` }}
          >
            View Details
          </button>
          <button
            onClick={onBook}
            disabled={booked || event.status === 'closed'}
            style={{
              flex: 1, padding: '10px 0',
              background: (booked || event.status === 'closed') ? '#1F2937' : palette.accent,
              border: (booked || event.status === 'closed') ? '1.5px solid #374151' : 'none',
              borderRadius: 10,
              color: (booked || event.status === 'closed') ? '#6B7280' : '#000',
              fontSize: 13, fontWeight: 800,
              cursor: (booked || event.status === 'closed') ? 'default' : 'pointer',
              transition: 'opacity 0.15s, transform 0.15s',
              boxShadow: (booked || event.status === 'closed') ? 'none' : `0 4px 16px ${palette.accent}44`,
            }}
            onMouseEnter={e => { if (!booked && event.status !== 'closed') { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'scale(1.03)' } }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'scale(1)' }}
          >
            {booked ? '✓ Registered' : event.status === 'closed' ? 'Closed' : 'Register'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════ */
export default function EventsPage() {
  const [events, setEvents] = useState(() => _eventsStore)
  const [loading, setLoading] = useState(!_fetchedOnce)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [filterSkill, setFilterSkill] = useState('All')

  const [detailEvent, setDetailEvent] = useState(null)
  const [bookingEvent, setBookingEvent] = useState(null)

  // ── LOCAL registered bookings (eventId__YYYY-MM-DD) initialized from localStorage ──
  const [registeredBookings, setRegisteredBookings] = useState(() => loadRegisteredBookings())

  // ── LISTEN for localStorage changes from AdminBookings (cancel/complete) ──
  // When admin cancels or completes an event booking, clearEventFromStorage fires
  // a StorageEvent. We re-read the key so the event re-appears instantly.
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEY) {
        try {
          const updated = e.newValue ? JSON.parse(e.newValue) : []
          setRegisteredBookings(Array.isArray(updated) ? updated.map(String) : [])
        } catch {
          setRegisteredBookings([])
        }
      }
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiFetch('/events')
        const normalized = Array.isArray(data) ? data.map(normalizeEvent) : []
        _eventsStore = normalized
        _fetchedOnce = true
        setEvents(normalized)
      } catch (err) {
        toast.error(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const skillFilters = useMemo(() => {
    const skills = events.map(e => e.skill).filter(Boolean)
    return ['All', ...new Set(skills)]
  }, [events])

  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      const q = search.toLowerCase().trim()
      const matchSearch = !q ||
        e.title.toLowerCase().includes(q) ||
        e.skill.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.tags.some(t => t.toLowerCase().includes(q))
      const matchStatus = filterStatus === 'All' || e.status === filterStatus
      const matchSkill = filterSkill === 'All' || e.skill.trim() === filterSkill.trim()
      return matchSearch && matchStatus && matchSkill
    })
  }, [events, search, filterStatus, filterSkill])

  const statusCounts = useMemo(() => ({
    All: events.length,
    open: events.filter(e => e.status === 'open').length,
    in_progress: events.filter(e => e.status === 'in_progress').length,
    closed: events.filter(e => e.status === 'closed').length,
  }), [events])

  const handleBookFromDetail = async () => {
    if (!detailEvent || detailEvent.status === 'closed') return
    // fetch server bookings for this event to provide unavailable dates
    try {
      const res = await apiFetch(`/bookings?eventId=${encodeURIComponent(detailEvent._id)}`)
      const bookingsArray = Array.isArray(res) ? res : (res.data || [])
      const activeBooked = (bookingsArray || []).filter(b => {
        const st = String(b?.status || '').toLowerCase()
        return st !== 'cancelled' && st !== 'completed'
      })
      const bookedDates = activeBooked.map(b => sanitizeDate(b?.date)).filter(Boolean)
      setDetailEvent(null)
      setBookingEvent({ ...detailEvent, _serverBookedDates: bookedDates })
    } catch (err) {
      setDetailEvent(null)
      setBookingEvent(detailEvent)
    }
  }

  const handleRegistrationConfirmed = (eventId, bookingDate) => {
    const bookingKey = buildEventBookingKey(eventId, bookingDate)
    if (!bookingKey) return
    setRegisteredBookings(prev => {
      const updated = [...new Set([...(prev || []), bookingKey])]
      saveRegisteredBookings(updated)
      return updated
    })
    setTimeout(() => toast.success('Registration confirmed! 🎉'), 100)
  }

  const handleBookingClose = () => {
    setBookingEvent(null)
    setSearch('')
    setFilterStatus('All')
    setFilterSkill('All')
  }

  if (loading && events.length === 0) return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0D1117', fontFamily: "'Plus Jakarta Sans', sans-serif",
    }}>
      <div style={{ textAlign: 'center', color: '#9CA3AF' }}>
        <div style={{ fontSize: 40, marginBottom: 16, animation: 'spin 1s linear infinite' }}>✦</div>
        <div style={{ fontSize: 14 }}>Loading events...</div>
      </div>
    </div>
  )

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:ital,wght@0,700;1,700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(32px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes headerIn {
          from { opacity: 0; transform: translateY(-20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(40px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0D1117; }
        ::-webkit-scrollbar-thumb { background: #374151; border-radius: 3px; }
        ::placeholder { color: #4B5563; }
        input[type="date"]::-webkit-calendar-picker-indicator,
        input[type="time"]::-webkit-calendar-picker-indicator { filter: invert(0.6); cursor: pointer; }
      `}</style>

      <div style={{ minHeight: '100vh', background: '#0D1117', fontFamily: "'Plus Jakarta Sans', sans-serif", color: '#F9FAFB' }}>

        {/* ── Hero Header ── */}
        <div style={{
          background: 'linear-gradient(180deg, #111827 0%, #0D1117 100%)',
          borderBottom: '1px solid #1F2937',
          padding: '48px 24px 36px',
          animation: 'headerIn 0.6s ease both',
        }}>
          <div style={{ maxWidth: 1160, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20, marginBottom: 28 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#38BDF8', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>
                  ✦ EVENTS & OPPORTUNITIES
                </div>
                <h1 style={{
                  fontSize: 'clamp(28px,5vw,48px)',
                  fontFamily: "'Fraunces', serif",
                  fontWeight: 700, lineHeight: 1.1, letterSpacing: '-1px',
                  background: 'linear-gradient(135deg, #F9FAFB 30%, #9CA3AF 100%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  marginBottom: 8,
                }}>
                  Discover Events
                </h1>
                <p style={{ fontSize: 14, color: '#6B7280' }}>
                  <span style={{ color: '#38BDF8', fontWeight: 700 }}>{filteredEvents.length}</span> events available
                </p>
              </div>

              <div style={{ position: 'relative', flexShrink: 0 }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 15, pointerEvents: 'none' }}>🔍</span>
                <input
                  placeholder="Search title, skill, location..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{
                    padding: '12px 16px 12px 40px',
                    borderRadius: 12, border: '1.5px solid #374151',
                    background: '#1F2937', color: '#F9FAFB',
                    fontSize: 13, fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: 500, outline: 'none', width: 240,
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={e => e.target.style.borderColor = '#38BDF8'}
                  onBlur={e => e.target.style.borderColor = '#374151'}
                />
              </div>
            </div>

            {/* Status filters */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {[
                { key: 'All', label: `All (${statusCounts.All})` },
                { key: 'open', label: `Open (${statusCounts.open})` },
                { key: 'in_progress', label: `In Progress (${statusCounts.in_progress})` },
                { key: 'closed', label: `Closed (${statusCounts.closed})` },
              ].map(f => (
                <FilterChip key={f.key} label={f.label} active={filterStatus === f.key} onClick={() => setFilterStatus(f.key)} />
              ))}
            </div>

            {/* Skill filters */}
            {skillFilters.length > 2 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {skillFilters.map(s => (
                  <button key={s} onClick={() => setFilterSkill(s)} style={{
                    padding: '5px 14px', borderRadius: 8,
                    border: filterSkill === s ? '1.5px solid #38BDF8' : '1px solid #1F2937',
                    background: filterSkill === s ? '#0C2233' : 'transparent',
                    color: filterSkill === s ? '#38BDF8' : '#6B7280',
                    fontWeight: 600, fontSize: 11, cursor: 'pointer', letterSpacing: '0.05em',
                  }}>
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Cards Grid ── */}
        <div style={{ maxWidth: 1160, margin: '0 auto', padding: '36px 24px 60px' }}>
          {filteredEvents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: '#4B5563' }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>🎪</div>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No events found</div>
              <div style={{ fontSize: 13 }}>Try adjusting your search or filters</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 22 }}>
              {filteredEvents.map((ev, i) => (
                <EventCard
                  key={ev._id}
                  event={ev}
                  index={i}
                  onView={() => setDetailEvent(ev)}
                  onBook={async () => {
                    if (ev.status === 'closed') return
                    try {
                      const res = await apiFetch(`/bookings?eventId=${encodeURIComponent(ev._id)}`)
                      const bookingsArray = Array.isArray(res) ? res : (res.data || [])
                      const activeBooked = (bookingsArray || []).filter(b => {
                        const st = String(b?.status || '').toLowerCase()
                        return st !== 'cancelled' && st !== 'completed'
                      })
                      const bookedDates = activeBooked.map(b => sanitizeDate(b?.date)).filter(Boolean)
                      setBookingEvent({ ...ev, _serverBookedDates: bookedDates })
                    } catch (err) {
                      setBookingEvent(ev)
                    }
                  }}
                  booked={registeredBookings.some(k => k.startsWith(`${String(ev._id)}__`))}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Detail Modal ── */}
      {detailEvent && (
        <DetailModal
          event={detailEvent}
          onClose={() => setDetailEvent(null)}
          onBook={handleBookFromDetail}
          booked={registeredBookings.some(k => k.startsWith(`${String(detailEvent._id)}__`))}
        />
      )}

      {/* ── Booking Modal ── */}
      {bookingEvent && (
        <EventBookingModal
          event={bookingEvent}
          onClose={handleBookingClose}
          onConfirm={handleRegistrationConfirmed}
          registeredBookings={registeredBookings}
        />
      )}
    </>
  )
}