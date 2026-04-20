export default function Footer({ setPage }) {
  return (
    <div style={{ background: '#3D1F0D', color: '#FDF6EE', padding: '50px 32px 20px' }}>
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 32,
        }}
      >
        {/* Brand */}
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>
            LocalGems 💎
          </h2>
          <p style={{ fontSize: 14, opacity: 0.7 }}>
            Discover local talent and book them easily.
          </p>
        </div>

        {/* Links */}
        <div>
          <h4>Quick Links</h4>
          <p style={{ cursor: 'pointer' }} onClick={() => setPage('home')}>Home</p>
          <p style={{ cursor: 'pointer' }} onClick={() => setPage('discover')}>Explore Talent</p>
          <p style={{ cursor: 'pointer' }} onClick={() => setPage('events')}>Events</p>
        </div>

        {/* Contact */}
        <div>
          <h4>Contact</h4>
          <p>Email: support@localgems.com</p>
          <p>Phone: +91 9876543210</p>
        </div>
      </div>

      <div style={{ marginTop: 20, textAlign: 'center', fontSize: 12 }}>
        © {new Date().getFullYear()} LocalGems
      </div>
    </div>
  )
}