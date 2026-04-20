import TalentCard from '../components/TalentCard'

export default function HomePage({ setPage, setProfileTalent, setBookingTalent, bookedIds, requireLogin, setFilterSkill, setSearch, featuredTalents = [], talentsLoading }) {
  return (
    <div>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #3D1F0D 0%, #6B3520 50%, #C4622D 100%)', color: '#FDF6EE', padding: '90px 32px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="hero-pattern" style={{ position: 'absolute', inset: 0 }} />
        <div style={{ position: 'relative', maxWidth: 820, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 30, padding: '6px 18px', marginBottom: 28, fontSize: 12, letterSpacing: 2.5, textTransform: 'uppercase' }}>
            ✨ Community Talent Platform
          </div>
          <h1 className="display hero-title" style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.1, marginBottom: 22, letterSpacing: -2 }}>
            Every Neighborhood<br />Hides a <em style={{ color: '#FFBE8A' }}>Gem</em>
          </h1>
          <p style={{ fontSize: 18, opacity: 0.85, maxWidth: 560, margin: '0 auto 40px', lineHeight: 1.8, fontWeight: 300 }}>
            Connect with musicians, dancers, athletes, artists, and coaches right in your community. Book them for events, classes, or collaborations.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-primary" style={{ fontSize: 15, padding: '14px 36px', background: '#FFBE8A', color: '#3D1F0D', fontWeight: 800 }} onClick={() => setPage('discover')}>
              Explore Talent →
            </button>
            <button className="btn-outline" style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#FDF6EE', fontSize: 15, padding: '14px 36px' }} onClick={() => requireLogin(() => { })}>
              Explore Events
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ background: '#F2E8DB', padding: '36px 32px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, textAlign: 'center' }} className="stat-grid">
          {[['240+', 'Local Talents'], ['1,800+', 'Bookings Made'], ['98%', 'Satisfaction Rate']].map(([n, l]) => (
            <div key={l}>
              <div className="display" style={{ fontSize: 40, fontWeight: 900, color: '#C4622D' }}>{n}</div>
              <div style={{ fontSize: 12, color: '#7A4020', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 700 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Talent */}
      {/* <div style={{ maxWidth: 1200, margin: '0 auto', padding: '64px 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <p className="section-label">HANDPICKED FOR YOU</p>
            <h2 className="display" style={{ fontSize: 34, fontWeight: 800 }}>Featured Gems</h2>
          </div>
          <span style={{ color: '#C4622D', cursor: 'pointer', fontWeight: 700, fontSize: 14 }} onClick={() => setPage('discover')}>View All Talent →</span>
        </div>
        {talentsLoading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#7A4020' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>💎</div>
            <p>Loading talent...</p>
          </div>
        ) : (
          <div className="grid-3">
            {featuredTalents.map(t => (
              <TalentCard
                key={t._id}
                t={t}
                onView={() => setProfileTalent(t)}
                onBook={() => requireLogin(() => setBookingTalent(t))}
                booked={bookedIds.includes(t._id)}
              />
            ))}
          </div>
        )}
      </div> */}
      {/* Featured Events */}
      <div style={{ background: '#F9F2EA', padding: '72px 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: 32,
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <p className="section-label">UPCOMING HIGHLIGHTS</p>
              <h2 className="display" style={{ fontSize: 34, fontWeight: 800 }}>
                Featured Events
              </h2>
              <p style={{ color: '#7A4020', fontSize: 15, marginTop: 8 }}>
                Explore popular local events where talented people can perform, teach, and inspire.
              </p>
            </div>

            <span
              style={{ color: '#C4622D', cursor: 'pointer', fontWeight: 700, fontSize: 14 }}
              onClick={() => setPage('discover')}
            >
              Explore Talent →
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 24,
            }}
          >
            {[
              {
                icon: '🎤',
                title: 'Music Night',
                date: 'Saturday, 7:00 PM',
                place: 'Community Hall',
                desc: 'Live singers and musicians from your area perform in an evening showcase.',
              },
              {
                icon: '💃',
                title: 'Dance Showcase',
                date: 'Sunday, 5:30 PM',
                place: 'City Cultural Center',
                desc: 'A colorful event featuring solo and group dance performances.',
              },
              {
                icon: '🎨',
                title: 'Art & Craft Expo',
                date: 'Friday, 11:00 AM',
                place: 'Local Gallery',
                desc: 'Discover painters, sketch artists, and creative makers from your community.',
              },
            ].map((event) => (
              <div
                key={event.title}
                className="card"
                style={{
                  padding: 24,
                  borderRadius: 20,
                  background: '#fff',
                  boxShadow: '0 10px 30px rgba(44,26,14,0.08)',
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 16,
                    background: '#F3DEC9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 30,
                    marginBottom: 18,
                  }}
                >
                  {event.icon}
                </div>

                <h3
                  className="display"
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    color: '#3D1F0D',
                    marginBottom: 10,
                  }}
                >
                  {event.title}
                </h3>

                <p style={{ color: '#7A4020', fontSize: 14, marginBottom: 8 }}>
                  <strong>Date:</strong> {event.date}
                </p>

                <p style={{ color: '#7A4020', fontSize: 14, marginBottom: 12 }}>
                  <strong>Venue:</strong> {event.place}
                </p>

                <p style={{ color: '#7A4020', fontSize: 14, lineHeight: 1.7, marginBottom: 18 }}>
                  {event.desc}
                </p>

                <button
                  className="btn-primary"
                  style={{
                    width: '100%',
                    background: '#C4622D',
                    color: '#fff',
                    fontWeight: 800,
                  }}
                  onClick={() => setPage('discover')}
                >
                  Find Talent for This Event
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>


      {/* How It Works */}
      <div style={{ background: '#3D1F0D', color: '#FDF6EE', padding: '72px 32px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontSize: 12, letterSpacing: 2.5, textTransform: 'uppercase', color: '#FFBE8A', fontWeight: 700, marginBottom: 10 }}>SIMPLE & FAST</p>
          <h2 className="display" style={{ fontSize: 34, fontWeight: 800, marginBottom: 52 }}>How LocalGems Works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 36 }}>
            {[
              ['🔍', 'Search', 'Find talent by skill, location, rating, and availability.'],
              ['💬', 'Connect', 'Message talent directly and discuss your needs.'],
              ['📅', 'Book', 'Schedule and confirm with a few clicks.'],
              ['⭐', 'Review', 'Share feedback to help the community grow.'],
            ].map(([icon, title, desc]) => (
              <div key={title} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 44, marginBottom: 14, filter: 'drop-shadow(0 2px 8px rgba(255,190,138,0.3))' }}>{icon}</div>
                <div className="display" style={{ fontSize: 19, fontWeight: 700, marginBottom: 10, color: '#FFBE8A' }}>{title}</div>
                <p style={{ fontSize: 14, opacity: 0.7, lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Categories */}
      {/* <div style={{ maxWidth: 1200, margin: '0 auto', padding: '64px 32px' }}>
        <p className="section-label">EXPLORE BY CATEGORY</p>
        <h2 className="display" style={{ fontSize: 34, fontWeight: 800, marginBottom: 32 }}>Browse Talent Categories</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
          {[['🎤', 'Music'], ['💃', 'Dance'], ['🎨', 'Visual Art'], ['♟️', 'Sports'], ['🎸', 'Instruments'], ['🪄', 'Entertainment'], ['📚', 'Education'], ['🏋️', 'Fitness']].map(([icon, cat]) => (
            <div
              key={cat}
              className="card"
              style={{ padding: '20px 16px', textAlign: 'center', cursor: 'pointer' }}
              onClick={() => { setFilterSkill('All'); setSearch(cat); setPage('discover') }}
            >
              <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#3D1F0D' }}>{cat}</div>
            </div>
          ))}
        </div>
      </div> */}

      {/* About LocalGems */}
      <div style={{ background: '#FDF6EE', padding: '72px 32px' }}>
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 32,
            alignItems: 'center',
          }}
        >
          <div>
            <p
              style={{
                fontSize: 12,
                letterSpacing: 2.5,
                textTransform: 'uppercase',
                color: '#C4622D',
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              WHY LOCALGEMS
            </p>
            <h2 className="display" style={{ fontSize: 34, fontWeight: 800, color: '#3D1F0D', marginBottom: 18 }}>
              Discover trusted talent from your own community
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.9, color: '#7A4020', marginBottom: 16 }}>
              LocalGems is a platform that helps people find and connect with talented individuals nearby.
              From singers and dancers to artists, athletes, tutors, and coaches, we make it simple to
              explore local talent and book them for events, classes, and collaborations.
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.9, color: '#7A4020' }}>
              Our goal is to support communities by giving hidden talent a space to shine and helping
              people discover skilled professionals they can trust.
            </p>
          </div>

          <div
            style={{
              background: '#fff',
              borderRadius: 24,
              padding: 32,
              boxShadow: '0 8px 30px rgba(44,26,14,0.08)',
            }}
          >
            <h3 className="display" style={{ fontSize: 24, fontWeight: 800, color: '#3D1F0D', marginBottom: 20 }}>
              What you can do on LocalGems
            </h3>

            <div style={{ display: 'grid', gap: 16 }}>
              {[
                ['💎', 'Explore verified local talent profiles'],
                ['🎯', 'Search by skill, level, and availability'],
                ['📅', 'Book talent for your events and activities'],
                ['🤝', 'Support and promote your local community'],
              ].map(([icon, text]) => (
                <div
                  key={text}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    background: '#F9F2EA',
                    borderRadius: 14,
                  }}
                >
                  <div style={{ fontSize: 24 }}>{icon}</div>
                  <div style={{ color: '#5C2F17', fontWeight: 600, fontSize: 14 }}>{text}</div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>

    </div>
  )
}
