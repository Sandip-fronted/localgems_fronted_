import { useState } from 'react'
import StarRating from '../components/StarRating'
import ReviewModal from '../components/ReviewModal'

export default function TalentProfilePage({
  t,
  onClose,
  onBook,
  booked,
  onMessage,
  reviews = [],
  onReview,
  isLoggedIn,
}) {
  const [tab, setTab] = useState('about')
  const [showReviewForm, setShowReviewForm] = useState(false)

  if (!t) return null

  const talentId = t._id || t.id

  const talentReviews = (reviews || []).filter(
    (r) => (r.talentId || r.talent_id) === talentId
  )

  const avgRating = talentReviews.length
    ? (
        talentReviews.reduce((s, r) => s + r.rating, 0) /
        talentReviews.length
      ).toFixed(1)
    : t.rating || 0

  return (
    <div style={{ background: '#FDF6EE', minHeight: '100vh' }}>
      
      {/* HEADER */}
      <div
        style={{
          background: 'linear-gradient(135deg, #D6C2A8, #F2E8DB)',
          padding: '40px 30px',
        }}
      >
        <button onClick={onClose} className="btn-outline">
          ← Back
        </button>

        <div
          style={{
            display: 'flex',
            gap: 30,
            marginTop: 20,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          {/* AVATAR */}
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 50,
            }}
          >
            {t.avatar}
          </div>

          {/* INFO */}
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: 8 }}>
              {(t.tags || []).map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="display" style={{ fontSize: 36 }}>
              {t.name}
            </h1>

            <p style={{ color: '#C4622D', fontWeight: 700 }}>
              {t.skill}
            </p>

            <div style={{ fontSize: 13, marginTop: 6 }}>
              📍 {t.location} • 🕐 {t.availability} • 🎯 {t.level} • ⏳ {t.experience}
            </div>
          </div>

          {/* ACTIONS */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-outline" onClick={onMessage}>
              💬 Message
            </button>

            <button className="btn-primary" onClick={onBook}>
              {booked ? '✓ Booked' : `📅 Book — ₹${t.budget}`}
            </button>
          </div>
        </div>

        {/* TABS */}
        <div style={{ marginTop: 20 }}>
          {['about', 'reviews', 'portfolio'].map((tabName) => (
            <button
              key={tabName}
              onClick={() => setTab(tabName)}
              className={`profile-tab ${tab === tabName ? 'active' : ''}`}
            >
              {tabName}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: 30 }}>
        
        {/* ABOUT */}
        {tab === 'about' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
            <div>
              <div className="card">
                <h3>About</h3>
                <p>{t.bio}</p>
              </div>

              <div className="card">
                <h3>Languages</h3>
                {(t.languages || []).map((l) => (
                  <span key={l} className="chip">
                    {l}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="card">
                <h3>Rating Overview</h3>
                <h1>{avgRating}</h1>
                <StarRating rating={Number(avgRating)} />
                <p>{talentReviews.length} reviews</p>
              </div>

              <div className="card">
                <h3>Contact</h3>
                <p>📱 {t.phone}</p>
                <p>✉️ {t.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* REVIEWS */}
        {tab === 'reviews' && (
          <div>
            <h2>{talentReviews.length} Reviews</h2>

            {isLoggedIn && (
              <button onClick={() => setShowReviewForm(true)}>
                + Write Review
              </button>
            )}

            {talentReviews.map((r) => (
              <div key={r.id} className="card">
                <p><b>{r.reviewer}</b></p>
                <StarRating rating={r.rating} />
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        )}

        {/* PORTFOLIO */}
        {tab === 'portfolio' && (
          <div className="grid-3">
            {(t.portfolio || []).map((item, i) => (
              <div key={i} className="card">
                {item}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* REVIEW MODAL */}
      {showReviewForm && (
        <ReviewModal
          talent={t}
          onClose={() => setShowReviewForm(false)}
          onSubmit={(rev) => {
            onReview(rev)
            setShowReviewForm(false)
          }}
        />
      )}
    </div>
  )
}