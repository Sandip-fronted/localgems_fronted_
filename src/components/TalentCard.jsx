export default function TalentCard({ t, onView, onBook, booked }) {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 20,
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      }}
    >
      {/* TOP SECTION */}
      <div
        style={{
          background: '#E8D9C8',
          padding: 30,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 50 }}>{t.avatar}</div>
        <h2 className="display" style={{ margin: '10px 0 4px' }}>
          {t.name}
        </h2>
        <p style={{ color: '#C4622D', fontWeight: 600 }}>{t.skill}</p>

        <div style={{ fontSize: 13, marginTop: 6 }}>
          ⭐ {t.rating || 0}
        </div>
      </div>

      {/* INFO */}
      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 13, marginBottom: 10 }}>
          📍 {t.location} • 🎯 {t.level} • 🕐 {t.availability}
        </div>

        {/* TAGS */}
        <div style={{ marginBottom: 12 }}>
          {(t.tags || []).map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>

        {/* BUTTONS */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-outline" onClick={onView}>
            View Profile
          </button>

          <button className="btn-primary" onClick={onBook}>
            {booked ? '✓ Booked' : `₹${t.budget}`}
          </button>
        </div>
      </div>
    </div>
  )
}