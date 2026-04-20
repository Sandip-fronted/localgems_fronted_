import { useState } from 'react'

export default function ReviewModal({ talent, onClose, onSubmit }) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [text, setText] = useState('')
  const [event, setEvent] = useState('')

  const labels = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent']

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 20, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#7A4020' }}>✕</button>

        <h2 className="display" style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Review {talent.name}</h2>
        <p style={{ color: '#7A4020', fontSize: 14, marginBottom: 24 }}>{talent.skill}</p>

        <div style={{ marginBottom: 20, textAlign: 'center' }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: '#5C3A1E', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Your Rating</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
            {[1, 2, 3, 4, 5].map(s => (
              <button
                key={s}
                className={`star-btn ${s <= (hovered || rating) ? 'active' : ''}`}
                onMouseEnter={() => setHovered(s)}
                onMouseLeave={() => setHovered(0)}
                onClick={() => setRating(s)}
              >★</button>
            ))}
          </div>
          {rating > 0 && <p style={{ fontSize: 12, color: '#C4622D', marginTop: 6, fontWeight: 700 }}>{labels[rating]}</p>}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#5C3A1E', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Event / Occasion</label>
          <input placeholder="e.g. Birthday Party, Wedding, Workshop..." value={event} onChange={e => setEvent(e.target.value)} />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#5C3A1E', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Your Review</label>
          <textarea rows={4} placeholder="Share your experience with this talent..." value={text} onChange={e => setText(e.target.value)} />
        </div>

        <button
          className="btn-primary"
          style={{ width: '100%', padding: 13 }}
          disabled={!rating || !text.trim()}
          onClick={() => onSubmit({
            id: Date.now(),
            talentId: talent.id,
            reviewer: 'You',
            avatar: '😊',
            rating,
            text,
            event: event || 'Event',
            date: 'Just now',
          })}
        >
          Submit Review ★
        </button>
      </div>
    </div>
  )
}
