import { useState } from 'react'

export default function BookingModal({ talent, onClose, onConfirm }) {
  const [step, setStep] = useState(1)
  const [date, setDate] = useState('')
  const [msg, setMsg] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 20, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#7A4020' }}>✕</button>

        {/* Step indicator */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 28, alignItems: 'center' }}>
          {[1, 2].map(s => (
            <span key={s} style={{ display: 'contents' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: step >= s ? '#C4622D' : '#E8D9C8', color: step >= s ? 'white' : '#7A4020', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, transition: 'all 0.2s' }}>{s}</div>
              {s < 2 && <div style={{ flex: 1, height: 2, background: step > s ? '#C4622D' : '#E8D9C8', transition: 'all 0.2s' }} />}
            </span>
          ))}
          <span style={{ fontSize: 12, color: '#7A4020', marginLeft: 8 }}>{step === 1 ? 'Details' : 'Confirm'}</span>
        </div>

        {step === 1 && (
          <>
            <h2 className="display" style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Book {talent.name}</h2>
            <p style={{ color: '#7A4020', fontSize: 14, marginBottom: 24 }}>{talent.skill} · ₹{talent.budget.toLocaleString()}</p>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#5C3A1E', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Your Name</label>
              <input placeholder="Full name" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#5C3A1E', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Phone Number</label>
              <input placeholder="+91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#5C3A1E', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Event Date & Time</label>
              <input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#5C3A1E', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Message to Talent</label>
              <textarea rows={3} placeholder="Describe your event, requirements, or questions..." value={msg} onChange={e => setMsg(e.target.value)} />
            </div>
            <button className="btn-primary" style={{ width: '100%', padding: 13, fontSize: 15 }} onClick={() => setStep(2)}>Continue →</button>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="display" style={{ fontSize: 24, fontWeight: 800, marginBottom: 20 }}>Confirm Your Booking</h2>
            <div style={{ background: '#F2E8DB', borderRadius: 14, padding: '18px 20px', marginBottom: 20 }}>
              {[['Talent', talent.name], ['Service', talent.skill], ['Your Name', name || '—'], ['Phone', phone || '—'], ['Date', date ? new Date(date).toLocaleString() : '—']].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                  <span style={{ color: '#7A4020' }}>{k}</span>
                  <span style={{ fontWeight: 700 }}>{v}</span>
                </div>
              ))}
              <div style={{ borderTop: '2px solid #E8D9C8', paddingTop: 14, marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>Total Amount</span>
                <span className="display" style={{ fontSize: 24, fontWeight: 900, color: '#C4622D' }}>₹{talent.budget.toLocaleString()}</span>
              </div>
            </div>
            <p style={{ fontSize: 12, color: '#7A4020', marginBottom: 20, lineHeight: 1.6 }}>
              By confirming, you agree to contact the talent to finalize details. Payment is made directly to the talent provider.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-outline" style={{ flex: 1 }} onClick={() => setStep(1)}>← Back</button>
              <button className="btn-primary" style={{ flex: 2 }} onClick={onConfirm}>✓ Confirm Booking</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
