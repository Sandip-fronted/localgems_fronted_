import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'

const API_BASE = 'http://localhost:5000/api'

/* ─── Helpers ─── */
const normalizeTalent = (t) => ({
  ...t,
  _id: t._id || t.id,
  name: t.name || 'Unknown',
  skill: t.skill || 'Talent',
  avatar: t.avatar || null,
  tags: Array.isArray(t.tags) ? t.tags : [],
  languages: Array.isArray(t.languages) ? t.languages : [],
  portfolio: Array.isArray(t.portfolio) ? t.portfolio : [],
  rating: Number(t.rating || 0),
  budget: Number(t.budget || 0),
  bio: t.bio || 'No description provided.',
  location: t.location || 'Unknown',
  availability: t.availability || 'Flexible',
  level: t.level || 'Beginner',
  experience: t.experience || 'N/A',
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

const apiGetTalents = () => apiFetch('/talents')

/* ─── Module-level talent store ─── */
let _talentsStore = []
let _fetchedOnce = false

/* ─── localStorage helpers for booked talent bookings (per-date) ─── */
const STORAGE_KEY = 'bookedTalentBookings'

function sanitizeDate(date) {
  return String(date || '').trim().slice(0, 10)
}

function buildTalentBookingKey(talentId, date) {
  const d = sanitizeDate(date)
  return talentId && d ? `${String(talentId)}__${d}` : ''
}

function loadBookedBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : []
  } catch { return [] }
}

function saveBookedBookings(arr) {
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

/* ─── Star Rating ─── */
function Stars({ rating, size = 11 }) {
  return (
    <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ fontSize: size, color: i <= Math.round(rating) ? '#FBBF24' : '#374151' }}>★</span>
      ))}
      <span style={{ fontSize: size, color: '#9CA3AF', marginLeft: '4px' }}>{rating.toFixed(1)}</span>
    </div>
  )
}

/* ─── Level Badge config ─── */
const LEVEL_STYLE = {
  Expert: { bg: '#FEF3C7', color: '#92400E' },
  Advanced: { bg: '#DBEAFE', color: '#1E40AF' },
  Intermediate: { bg: '#D1FAE5', color: '#065F46' },
  Beginner: { bg: '#F3F4F6', color: '#374151' },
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

/* ═══════════════════════════════════════════
   PROFILE MODAL
═══════════════════════════════════════════ */
function ProfileModal({ talent, onClose, onBook, booked }) {
  const palette = getPalette(talent.skill)
  const levelStyle = LEVEL_STYLE[talent.level] || LEVEL_STYLE.Beginner
  const initials = talent.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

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
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      <div style={{
        width: '100%', maxWidth: 600,
        maxHeight: '90vh', overflowY: 'auto',
        background: '#111827',
        borderRadius: 24,
        border: `1px solid ${palette.accent}33`,
        boxShadow: `0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px ${palette.accent}22`,
        animation: 'slideUp 0.3s cubic-bezier(0.22,1,0.36,1)',
        position: 'relative',
      }}>
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 16, right: 16, zIndex: 10,
            width: 36, height: 36, borderRadius: '50%',
            background: '#1F2937', border: '1px solid #374151',
            color: '#9CA3AF', fontSize: 18, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#374151'; e.currentTarget.style.color = '#F9FAFB' }}
          onMouseLeave={e => { e.currentTarget.style.background = '#1F2937'; e.currentTarget.style.color = '#9CA3AF' }}
        >
          ✕
        </button>

        {/* Banner */}
        <div style={{
          background: palette.bg,
          padding: '36px 28px 28px',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: `${palette.accent}15` }} />
          <div style={{ position: 'absolute', bottom: -20, left: 40, width: 80, height: 80, borderRadius: '50%', background: `${palette.accent}10` }} />

          <span style={{
            display: 'inline-block', marginBottom: 16,
            background: levelStyle.bg, color: levelStyle.color,
            padding: '4px 12px', borderRadius: 20,
            fontSize: 10, fontWeight: 700, letterSpacing: '0.06em',
          }}>
            {talent.level.toUpperCase()}
          </span>

          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%', flexShrink: 0,
              background: `${palette.accent}33`,
              border: `3px solid ${palette.accent}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 26, fontWeight: 800, color: palette.accent,
              boxShadow: `0 0 30px ${palette.accent}44`,
              overflow: 'hidden',
            }}>
              {talent.avatar && talent.avatar.startsWith?.('http')
                ? <img src={talent.avatar} alt={talent.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (talent.avatar && talent.avatar.length <= 2 ? talent.avatar : initials)
              }
            </div>
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: 26, fontWeight: 800, color: '#F9FAFB', letterSpacing: '-0.5px' }}>
                {talent.name}
              </h2>
              <div style={{ fontSize: 13, color: palette.accent, fontWeight: 700, letterSpacing: '0.08em', marginBottom: 8 }}>
                {talent.skill.toUpperCase()}
              </div>
              <Stars rating={talent.rating} size={13} />
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: 22 }}>

          {/* Budget + Meta */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{
              fontSize: 20, fontWeight: 900, color: palette.accent,
              background: palette.soft, padding: '6px 16px', borderRadius: 10,
            }}>
              ₹{Number(talent.budget).toLocaleString('en-IN')}
            </span>
            <MetaPill icon="📍" label={talent.location} />
            <MetaPill icon="⏱" label={talent.availability} />
            <MetaPill icon="🏅" label={talent.experience} />
          </div>

          {/* Bio */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>About</div>
            <p style={{ margin: 0, fontSize: 14, color: '#D1D5DB', lineHeight: 1.7 }}>{talent.bio}</p>
          </div>

          {/* Tags */}
          {talent.tags.length > 0 && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Skills & Tags</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {talent.tags.map(tag => (
                  <span key={tag} style={{
                    padding: '5px 12px', borderRadius: 8,
                    background: `${palette.accent}18`, color: palette.accent,
                    fontSize: 12, fontWeight: 600,
                  }}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {talent.languages.length > 0 && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Languages</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {talent.languages.map(lang => (
                  <span key={lang} style={{
                    padding: '5px 12px', borderRadius: 8,
                    background: '#1F2937', color: '#9CA3AF',
                    fontSize: 12, fontWeight: 600,
                  }}>
                    🌐 {lang}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Portfolio */}
          {talent.portfolio.length > 0 && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>Portfolio</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
                {talent.portfolio.map((item, i) => (
                  <div key={i} style={{
                    height: 90, borderRadius: 10,
                    background: `${palette.accent}12`,
                    border: `1px solid ${palette.accent}22`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: palette.accent, fontSize: 12, fontWeight: 600,
                    overflow: 'hidden',
                  }}>
                    {typeof item === 'string' && item.startsWith('http')
                      ? <img src={item} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <span style={{ padding: 10, textAlign: 'center' }}>{item || `Work ${i + 1}`}</span>
                    }
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button
              onClick={onClose}
              style={{
                flex: 1, padding: '13px 0',
                background: 'transparent',
                border: '1.5px solid #374151',
                borderRadius: 12, color: '#9CA3AF',
                fontSize: 14, fontWeight: 700, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#6B7280'; e.currentTarget.style.color = '#F9FAFB' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#374151'; e.currentTarget.style.color = '#9CA3AF' }}
            >
              ← Back
            </button>
            <button
              onClick={onBook}
              style={{
                flex: 2, padding: '13px 0',
                background: palette.accent,
                border: 'none', borderRadius: 12,
                color: '#000',
                fontSize: 14, fontWeight: 800,
                cursor: 'pointer',
                transition: 'opacity 0.15s',
                boxShadow: `0 6px 20px ${palette.accent}44`,
              }}
            >
              Book Now — ₹{Number(talent.budget).toLocaleString('en-IN')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   BOOKING MODAL
═══════════════════════════════════════════ */
const BOOKING_STEPS = ['Details', 'Schedule', 'Confirm']

function BookingModal({ talent, onClose, onConfirm, localBookedBookings = [] }) {
  const palette = getPalette(talent.skill)
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', time: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const serverBookedDates = Array.isArray(talent?._serverBookedDates) ? talent._serverBookedDates.map(d => sanitizeDate(d)).filter(Boolean) : []

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleBackdrop = (e) => { if (e.target === e.currentTarget && !submitting) onClose() }
  const update = (field, val) => setForm(prev => ({ ...prev, [field]: val }))

  const selectedBookingKey = buildTalentBookingKey(talent?._id, form.date)

  const canNext = () => {
    if (step === 0) return form.name.trim() && form.email.trim()
    if (step === 1) {
      if (!form.date || !form.time) return false
      // block if date already booked by server (active) or locally
      if (serverBookedDates.includes(sanitizeDate(form.date))) return false
      if (selectedBookingKey && localBookedBookings.includes(selectedBookingKey)) return false
      return true
    }
    return true
  }

  const handleNext = () => { if (step < BOOKING_STEPS.length - 1) setStep(s => s + 1) }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          bookingType: 'talent',
          talentId: talent._id || null,
          talentName: talent.name || '',
          talentAvatar: talent.avatar || '🎭',
          eventId: null,
          eventTitle: null,
          clientName: form.name,
          clientEmail: form.email,
          clientPhone: form.phone,
          eventName: form.message?.trim() || `Booking with ${talent.name}`,
          date: form.date ? `${form.date} ${form.time}`.trim() : 'TBD',
          amount: talent.budget,
          status: 'Pending',
          notes: form.message || 'Awaiting confirmation',
        }),
      })
      onConfirm(talent._id, form.date)
      setSuccess(true)
    } catch (err) {
      toast.error(err.message || 'Booking failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // ── Success screen ──
  if (success) return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.80)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      animation: 'fadeIn 0.2s ease',
    }}>
      <div style={{
        width: '100%', maxWidth: 440,
        background: '#111827', borderRadius: 24,
        border: `1px solid ${palette.accent}44`,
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
        <h2 style={{ margin: '0 0 10px', fontSize: 24, fontWeight: 800, color: '#F9FAFB' }}>Booking Confirmed!</h2>
        <p style={{ margin: '0 0 8px', color: '#9CA3AF', fontSize: 14, lineHeight: 1.6 }}>
          You've successfully booked <strong style={{ color: palette.accent }}>{talent.name}</strong>.
        </p>
        <p style={{ margin: '0 0 32px', color: '#6B7280', fontSize: 13 }}>
          📅 {form.date} at {form.time}
        </p>
        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '14px 0',
            background: palette.accent, border: 'none', borderRadius: 12,
            color: '#000', fontSize: 14, fontWeight: 800, cursor: 'pointer',
            boxShadow: `0 6px 20px ${palette.accent}44`,
          }}
        >
          Done — Back to Talents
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
        width: '100%', maxWidth: 480,
        background: '#111827', borderRadius: 24,
        border: `1px solid ${palette.accent}33`,
        boxShadow: '0 30px 80px rgba(0,0,0,0.7)',
        overflow: 'hidden',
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
            BOOKING REQUEST
          </div>
          <h2 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 800, color: '#F9FAFB' }}>
            Book {talent.name}
          </h2>

          {/* Step indicator */}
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
                <span style={{ fontSize: 11, fontWeight: 600, color: i === step ? '#F9FAFB' : 'rgba(255,255,255,0.4)' }}>
                  {s}
                </span>
                {i < BOOKING_STEPS.length - 1 && (
                  <div style={{ width: 20, height: 1, background: 'rgba(255,255,255,0.15)' }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form area */}
        <div style={{ padding: '28px' }}>

          {/* Step 0: Personal Details */}
          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>
                Enter your contact details so {talent.name} can reach you.
              </p>
              <BookingField label="Full Name *" value={form.name} onChange={v => update('name', v)} placeholder="Your full name" accent={palette.accent} />
              <BookingField label="Email *" value={form.email} onChange={v => update('email', v)} placeholder="you@example.com" type="email" accent={palette.accent} />
              <BookingField label="Phone" value={form.phone} onChange={v => update('phone', v)} placeholder="+91 98765 43210" type="tel" accent={palette.accent} />
            </div>
          )}

          {/* Step 1: Schedule */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>
                Pick your preferred date and time.
              </p>
              <BookingField label="Date *" value={form.date} onChange={v => update('date', v)} type="date" accent={palette.accent} />
              <BookingField label="Time *" value={form.time} onChange={v => update('time', v)} type="time" accent={palette.accent} />
              {(serverBookedDates.includes(sanitizeDate(form.date)) || (buildTalentBookingKey(talent?._id, form.date) && localBookedBookings.includes(buildTalentBookingKey(talent?._id, form.date)))) && (
                <div style={{
                  background: '#3f0011',
                  border: '1px solid #7f1d1d',
                  borderRadius: 10,
                  padding: '11px 14px',
                  fontSize: 12,
                  color: '#FCA5A5',
                }}>
                  This date is already booked for this talent. Please choose a different date; other dates remain available.
                </div>
              )}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#9CA3AF', marginBottom: 6, letterSpacing: '0.05em' }}>
                  Message (optional)
                </label>
                <textarea
                  value={form.message}
                  onChange={e => update('message', e.target.value)}
                  placeholder="Describe your project or requirements..."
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

          {/* Step 2: Confirm */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>Please review your booking before confirming.</p>
              <div style={{ background: '#1F2937', borderRadius: 12, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  ['Talent', talent.name],
                  ['Skill', talent.skill],
                  ['Budget', `₹${Number(talent.budget).toLocaleString('en-IN')}`],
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
                💡 By confirming, you agree to connect with this talent. Payment is handled separately.
              </div>
            </div>
          )}

          {/* Navigation */}
          <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
            {step > 0 && (
              <button
                onClick={() => setStep(s => s - 1)}
                style={{
                  flex: 1, padding: '12px 0',
                  background: 'transparent', border: '1.5px solid #374151',
                  borderRadius: 10, color: '#9CA3AF',
                  fontSize: 13, fontWeight: 700, cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#6B7280'; e.currentTarget.style.color = '#F9FAFB' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#374151'; e.currentTarget.style.color = '#9CA3AF' }}
              >
                ← Back
              </button>
            )}
            <button
              onClick={step === BOOKING_STEPS.length - 1 ? handleSubmit : handleNext}
              disabled={!canNext() || submitting}
              style={{
                flex: 2, padding: '12px 0',
                background: canNext() && !submitting ? palette.accent : '#1F2937',
                border: 'none', borderRadius: 10,
                color: canNext() && !submitting ? '#000' : '#4B5563',
                fontSize: 13, fontWeight: 800,
                cursor: canNext() && !submitting ? 'pointer' : 'default',
                transition: 'all 0.15s',
                boxShadow: canNext() && !submitting ? `0 4px 16px ${palette.accent}44` : 'none',
              }}
            >
              {submitting ? 'Confirming...' : step === BOOKING_STEPS.length - 1 ? '✓ Confirm Booking' : 'Continue →'}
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

/* ═══════════════════════════════════════════
   TALENT CARD
═══════════════════════════════════════════ */
function TalentCard({ t, onView, onBook, booked, index }) {
  const palette = getPalette(t.skill)
  const levelStyle = LEVEL_STYLE[t.level] || LEVEL_STYLE.Beginner
  const initials = t.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div
      style={{
        borderRadius: '20px', overflow: 'hidden',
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
          background: levelStyle.bg, color: levelStyle.color,
          padding: '3px 10px', borderRadius: 20,
          fontSize: 10, fontWeight: 700, letterSpacing: '0.05em',
        }}>
          {t.level.toUpperCase()}
        </span>

        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: `${palette.accent}33`,
          border: `2.5px solid ${palette.accent}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, fontWeight: 800, color: palette.accent,
          marginBottom: 12,
          boxShadow: `0 0 20px ${palette.accent}44`,
          overflow: 'hidden',
        }}>
          {t.avatar && typeof t.avatar === 'string' && t.avatar.startsWith('http')
            ? <img src={t.avatar} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : (t.avatar && t.avatar.length <= 2 ? t.avatar : initials)
          }
        </div>

        <h3 style={{ margin: '0 0 3px', fontSize: 17, fontWeight: 800, color: '#F9FAFB', letterSpacing: '-0.3px' }}>
          {t.name}
        </h3>
        <div style={{ fontSize: 12, color: palette.accent, fontWeight: 700, letterSpacing: '0.05em' }}>
          {t.skill.toUpperCase()}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '18px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Stars rating={t.rating} />
          <span style={{
            fontSize: 14, fontWeight: 800, color: palette.accent,
            background: palette.soft, padding: '3px 10px', borderRadius: 8,
          }}>
            ₹{Number(t.budget).toLocaleString('en-IN')}
          </span>
        </div>

        <p style={{
          margin: 0, fontSize: 13, color: '#9CA3AF', lineHeight: 1.6,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {t.bio}
        </p>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <MetaPill icon="📍" label={t.location} />
          <MetaPill icon="⏱" label={t.availability} />
          <MetaPill icon="🏅" label={t.experience} />
        </div>

        {t.tags.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {t.tags.slice(0, 4).map(tag => (
              <span key={tag} style={{
                padding: '3px 9px', borderRadius: 6,
                background: `${palette.accent}18`, color: palette.accent,
                fontSize: 11, fontWeight: 600,
              }}>#{tag}</span>
            ))}
            {t.tags.length > 4 && <span style={{ fontSize: 11, color: '#6B7280', alignSelf: 'center' }}>+{t.tags.length - 4}</span>}
          </div>
        )}

        {t.languages.length > 0 && (
          <div style={{ fontSize: 12, color: '#6B7280' }}>🌐 {t.languages.join(' · ')}</div>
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
            View Profile
          </button>
          <button
            onClick={onBook}
            style={{
              flex: 1, padding: '10px 0',
              background: palette.accent,
              border: 'none',
              borderRadius: 10,
              color: '#000',
              fontSize: 13, fontWeight: 800,
              cursor: 'pointer',
              transition: 'opacity 0.15s, transform 0.15s',
              boxShadow: `0 4px 16px ${palette.accent}44`,
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'scale(1.03)' }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'scale(1)' }}
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─── Filter Chip ─── */
function FilterChip({ label, active, onClick, count }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '7px 16px', borderRadius: 20,
        border: active ? 'none' : '1px solid #374151',
        background: active ? 'linear-gradient(135deg,#F59E0B,#EF4444)' : '#1F2937',
        color: active ? '#000' : '#9CA3AF',
        fontWeight: active ? 800 : 500, fontSize: 12,
        cursor: 'pointer', transition: 'all 0.18s',
        boxShadow: active ? '0 4px 14px rgba(245,158,11,0.4)' : 'none',
        letterSpacing: '0.01em', whiteSpace: 'nowrap',
      }}
    >
      {label} {count !== undefined && <span style={{ opacity: 0.7 }}>({count})</span>}
    </button>
  )
}

/* ══════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════ */
export default function DiscoverPage({
  setProfileTalent,
  setBookingTalent,
  bookedIds: externalBookedIds = [],
  requireLogin,
  openAdd,
}) {
  const [talents, setTalents] = useState(() => _talentsStore)
  const [loading, setLoading] = useState(!_fetchedOnce)
  const [search, setSearch] = useState('')
  const [filterSkill, setFilterSkill] = useState('All')
  const [filterLevel, setFilterLevel] = useState('All')

  const [profileTalent, setProfileTalentLocal] = useState(null)
  const [bookingTalent, setBookingTalentLocal] = useState(null)

  // ── LOCAL booked bookings (talentId__YYYY-MM-DD) initialized from localStorage ──
  const [localBookedBookings, setLocalBookedBookings] = useState(() => loadBookedBookings())

  // ── LISTEN for localStorage changes from AdminBookings (cancel/complete) ──
  // This fires when AdminBookings calls clearTalentFromStorage, which dispatches
  // a StorageEvent. We re-read the key and update local state so the talent
  // re-appears on the discover page instantly without a refresh.
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEY) {
        try {
          const updated = e.newValue ? JSON.parse(e.newValue) : []
          setLocalBookedBookings(Array.isArray(updated) ? updated.map(String) : [])
        } catch {
          setLocalBookedBookings([])
        }
      }
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  // Merge external + locally persisted booked booking keys
  const bookedBookingKeys = useMemo(
    () => [...new Set([...(externalBookedIds || []).map(String), ...(localBookedBookings || [])])],
    [externalBookedIds, localBookedBookings]
  )

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiGetTalents()
        const normalized = Array.isArray(data) ? data.map(normalizeTalent) : []
        _talentsStore = normalized
        _fetchedOnce = true
        setTalents(normalized)
      } catch (err) {
        toast.error(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const skillFilters = useMemo(() => {
    const skills = talents.map(t => t.skill).filter(Boolean)
    return ['All', ...new Set(skills)]
  }, [talents])

  const levelFilters = useMemo(() => {
    const levels = talents.map(t => t.level).filter(Boolean)
    return ['All', ...new Set(levels)]
  }, [talents])

  const filteredTalents = useMemo(() => {
    return talents.filter(t => {
      // show all talents (don't hide after booking). Filtering only by search/skill/level
      const q = search.toLowerCase().trim()
      const matchSearch = !q ||
        t.name.toLowerCase().includes(q) ||
        t.skill.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.tags.some(tag => tag.toLowerCase().includes(q))
      const matchSkill = filterSkill === 'All' || t.skill.trim() === filterSkill.trim()
      const matchLevel = filterLevel === 'All' || t.level.trim() === filterLevel.trim()
      return matchSearch && matchSkill && matchLevel
    })
  }, [talents, search, filterSkill, filterLevel])

  const handleViewProfile = (talent) => {
    if (typeof setProfileTalent === 'function') setProfileTalent(talent)
    else setProfileTalentLocal(talent)
  }

  const handleBookTalent = async (talent) => {
    try {
      // fetch existing bookings for this talent and pass active booked dates into modal
      const res = await apiFetch(`/bookings?talentId=${encodeURIComponent(talent._id)}`)
      const bookingsArray = Array.isArray(res) ? res : (res.data || [])
      const activeBooked = (bookingsArray || []).filter(b => {
        const st = String(b?.status || '').toLowerCase()
        return st !== 'cancelled' && st !== 'completed'
      })
      const bookedDates = activeBooked.map(b => sanitizeDate(b?.date)).filter(Boolean)
      if (typeof setBookingTalent === 'function') setBookingTalent({ ...talent, _serverBookedDates: bookedDates })
      else setBookingTalentLocal({ ...talent, _serverBookedDates: bookedDates })
    } catch (err) {
      if (typeof setBookingTalent === 'function') setBookingTalent(talent)
      else setBookingTalentLocal(talent)
    }
  }

  const handleBookFromProfile = async () => {
    if (!profileTalent) return
    try {
      const res = await apiFetch(`/bookings?talentId=${encodeURIComponent(profileTalent._id)}`)
      const bookingsArray = Array.isArray(res) ? res : (res.data || [])
      const activeBooked = (bookingsArray || []).filter(b => {
        const st = String(b?.status || '').toLowerCase()
        return st !== 'cancelled' && st !== 'completed'
      })
      const bookedDates = activeBooked.map(b => sanitizeDate(b?.date)).filter(Boolean)
      setProfileTalentLocal(null)
      setBookingTalentLocal({ ...profileTalent, _serverBookedDates: bookedDates })
    } catch (err) {
      setProfileTalentLocal(null)
      setBookingTalentLocal(profileTalent)
    }
  }

  const handleBookingConfirmed = (talentId, bookingDate) => {
    const bookingKey = buildTalentBookingKey(talentId, bookingDate)
    if (!bookingKey) return
    setLocalBookedBookings(prev => {
      const updated = [...new Set([...(prev || []), bookingKey])]
      saveBookedBookings(updated)
      return updated
    })
    setTimeout(() => toast.success('Booking confirmed! 🎉'), 100)
  }

  const handleBookingClose = () => {
    setBookingTalentLocal(null)
    setSearch('')
    setFilterSkill('All')
    setFilterLevel('All')
  }

  if (loading && talents.length === 0) return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0D1117', fontFamily: "'Plus Jakarta Sans', sans-serif",
    }}>
      <div style={{ textAlign: 'center', color: '#9CA3AF' }}>
        <div style={{ fontSize: 40, marginBottom: 16, animation: 'spin 1s linear infinite' }}>✦</div>
        <div style={{ fontSize: 14 }}>Discovering talents...</div>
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
        @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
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
                <div style={{ fontSize: 11, fontWeight: 700, color: '#F59E0B', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>
                  ✦ TALENT MARKETPLACE
                </div>
                <h1 style={{
                  fontSize: 'clamp(28px,5vw,48px)',
                  fontFamily: "'Fraunces', serif",
                  fontWeight: 700, lineHeight: 1.1, letterSpacing: '-1px',
                  background: 'linear-gradient(135deg, #F9FAFB 30%, #9CA3AF 100%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  marginBottom: 8,
                }}>
                  Discover Local Talent
                </h1>
                <p style={{ fontSize: 14, color: '#6B7280' }}>
                  <span style={{ color: '#F59E0B', fontWeight: 700 }}>{filteredTalents.length}</span> creators available to collaborate
                </p>
              </div>

              <div style={{ position: 'relative', flexShrink: 0 }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 15, pointerEvents: 'none' }}>🔍</span>
                <input
                  placeholder="Search name, skill, tag..."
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
                  onFocus={e => e.target.style.borderColor = '#F59E0B'}
                  onBlur={e => e.target.style.borderColor = '#374151'}
                />
              </div>
            </div>

            {/* Skill filters */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {skillFilters.map(s => (
                <FilterChip
                  key={s} label={s} active={filterSkill === s}
                  onClick={() => setFilterSkill(s)}
                  count={s === 'All' ? undefined : talents.filter(t => t.skill === s).length}
                />
              ))}
            </div>

            {/* Level filters */}
            {levelFilters.length > 2 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {levelFilters.map(l => (
                  <button key={l} onClick={() => setFilterLevel(l)} style={{
                    padding: '5px 14px', borderRadius: 8,
                    border: filterLevel === l ? '1.5px solid #60A5FA' : '1px solid #1F2937',
                    background: filterLevel === l ? '#1E3A5F' : 'transparent',
                    color: filterLevel === l ? '#60A5FA' : '#6B7280',
                    fontWeight: 600, fontSize: 11, cursor: 'pointer', letterSpacing: '0.05em',
                  }}>
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Cards Grid ── */}
        <div style={{ maxWidth: 1160, margin: '0 auto', padding: '36px 24px 60px' }}>
          {filteredTalents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: '#4B5563' }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>🎭</div>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No talents found</div>
              <div style={{ fontSize: 13 }}>Try adjusting your search or filters</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 22 }}>
              {filteredTalents.map((t, i) => (
                <TalentCard
                  key={t._id}
                  t={t}
                  index={i}
                  onView={() => handleViewProfile(t)}
                  onBook={() => handleBookTalent(t)}
                  booked={bookedBookingKeys.some(k => k.startsWith(`${String(t._id)}__`))}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Profile Modal ── */}
      {profileTalent && (
        <ProfileModal
          talent={profileTalent}
          onClose={() => setProfileTalentLocal(null)}
          onBook={handleBookFromProfile}
          booked={bookedBookingKeys.some(k => k.startsWith(`${String(profileTalent._id)}__`))}
        />
      )}

      {/* ── Booking Modal ── */}
      {bookingTalent && (
        <BookingModal
          talent={bookingTalent}
          onClose={handleBookingClose}
          onConfirm={handleBookingConfirmed}
          localBookedBookings={localBookedBookings}
        />
      )}
    </>
  )
}