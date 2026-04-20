import { NavLink, useNavigate } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'

const fontImport = `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600;700&display=swap');`

// ── Role Badge ─────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const colors = {
    admin: { bg: '#FEE2E2', color: '#991B1B', dot: '#EF4444' },
    moderator: { bg: '#FEF3C7', color: '#92400E', dot: '#F59E0B' },
    default: { bg: '#FDF0E6', color: '#9A3412', dot: '#D97041' },
  }
  const c = colors[role?.toLowerCase()] || colors.default
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: c.bg, color: c.color,
      fontSize: 10, fontWeight: 700, letterSpacing: 0.9,
      padding: '2px 8px 2px 6px', borderRadius: 20,
      textTransform: 'uppercase', fontFamily: "'DM Sans', sans-serif",
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: c.dot, display: 'inline-block' }} />
      {role}
    </span>
  )
}

// ── Dropdown Menu Item ─────────────────────────────────────────────────────
function MenuItem({ icon, label, sublabel, onClick, danger, divider }) {
  const [hovered, setHovered] = useState(false)
  if (divider) return <div style={{ height: 1, background: '#F2E8DB', margin: '4px 0' }} />
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        width: '100%', padding: '9px 12px',
        background: hovered ? (danger ? '#FFF5F5' : '#FDF6F0') : 'transparent',
        border: 'none', borderRadius: 10, cursor: 'pointer', textAlign: 'left',
        color: danger ? '#C0392B' : '#2C1A0E',
        transition: 'background .13s',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <span style={{
        width: 32, height: 32, borderRadius: 8,
        background: hovered ? (danger ? '#FECACA' : '#F5E6D8') : '#F5EDE5',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 15, transition: 'background .13s', flexShrink: 0,
      }}>
        {icon}
      </span>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{label}</div>
        {sublabel && <div style={{ fontSize: 11, color: '#9A7A68', marginTop: 1 }}>{sublabel}</div>}
      </div>
    </button>
  )
}

// ── Profile Dropdown — no avatar ───────────────────────────────────────────
function ProfileDropdown({ userName, userEmail, userRole, onLogout, onClose }) {
  const navigate = useNavigate()
  const go = (path) => { onClose(); navigate(path) }

  return (
    <>
      <style>{`
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-8px) scale(.97) }
          to   { opacity: 1; transform: translateY(0) scale(1) }
        }
      `}</style>
      <div style={{
        position: 'absolute', top: 'calc(100% + 12px)', right: 0,
        width: 260, background: '#FFFBF7',
        border: '1px solid #EAD9C8', borderRadius: 16,
        boxShadow: '0 12px 40px rgba(80,30,10,.13), 0 2px 8px rgba(80,30,10,.06)',
        zIndex: 200, overflow: 'hidden',
        animation: 'dropIn .18s cubic-bezier(.23,1,.32,1)',
      }}>

        {/* Header — name, email, role only. No avatar. */}
        <div style={{
          padding: '18px 16px 15px',
          background: 'linear-gradient(135deg, #FDF0E6 0%, #FAE5CE 100%)',
          borderBottom: '1px solid #EAD9C8',
        }}>
          <div style={{
            fontSize: 15.5, fontWeight: 800, color: '#1E0F05',
            fontFamily: "'DM Sans', sans-serif",
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {userName || 'User'}
          </div>
          {userEmail && (
            <div style={{
              fontSize: 12, color: '#9A6040', marginTop: 3,
              fontFamily: "'DM Sans', sans-serif",
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {userEmail}
            </div>
          )}
          {userRole && (
            <div style={{ marginTop: 8 }}>
              <RoleBadge role={userRole} />
            </div>
          )}
        </div>

        {/* Menu */}
        <div style={{ padding: '8px' }}>
          <MenuItem icon="👤" label="My Profile" sublabel="View & edit your info" onClick={() => go('/profile')} />
          <MenuItem divider />
          <MenuItem icon="🚪" label="Sign Out" sublabel="See you soon!" danger onClick={() => { onClose(); onLogout(); navigate('/login') }} />
        </div>
      </div>
    </>
  )
}

// ── Nav Link ───────────────────────────────────────────────────────────────
function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        textDecoration: 'none',
        padding: '8px 15px', borderRadius: 10,
        fontSize: 14, fontWeight: 600, letterSpacing: 0.1,
        fontFamily: "'DM Sans', sans-serif",
        color: isActive ? '#C4622D' : '#7A4020',
        background: isActive ? '#F5E8D8' : 'transparent',
        transition: 'all .15s',
      })}
    >
      {label}
    </NavLink>
  )
}

// ── Main Navbar ────────────────────────────────────────────────────────────
export default function Navbar({
  isLoggedIn,
  userName,
  userEmail,
  userRole,
  onLogin,
  onRegister,
  onLogout,
}) {
  const navigate = useNavigate()
  const [dropOpen, setDropOpen] = useState(false)
  const dropRef = useRef(null)

  useEffect(() => {
    if (!dropOpen) return
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [dropOpen])

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/discover', label: 'Discover' },
    { to: '/events', label: 'Events' },
  ]

  const showAdminButton = isLoggedIn && userRole?.toLowerCase() === 'admin'

  return (
    <>
      <style>{`
        ${fontImport}

        .navbar-login-btn {
          font-family: 'DM Sans', sans-serif;
          font-size: 13.5px; font-weight: 700;
          padding: 8px 18px; border-radius: 10px;
          cursor: pointer; transition: all .15s;
          background: transparent; border: 1.5px solid #D0B89A; color: #7A4020;
        }
        .navbar-login-btn:hover { background: #FDF5EE; transform: translateY(-1px); }

        .navbar-join-btn {
          font-family: 'DM Sans', sans-serif;
          font-size: 13.5px; font-weight: 700;
          padding: 8px 20px; border-radius: 10px;
          cursor: pointer; transition: all .15s;
          background: linear-gradient(135deg, #D97041 0%, #C4622D 100%);
          color: white; border: none;
          box-shadow: 0 2px 10px rgba(196,98,45,.25);
        }
        .navbar-join-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(196,98,45,.35); }

        .profile-pill {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 7px 13px; border-radius: 12px; cursor: pointer;
          font-family: 'DM Sans', sans-serif; transition: all .15s;
        }
        .profile-pill:hover { background: #FDF0E6 !important; border-color: #D97041 !important; }

        .admin-btn:hover { background: rgba(196,98,45,.08) !important; }
      `}</style>

      <nav style={{
        background: 'rgba(255,251,247,0.96)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderBottom: '1px solid #EAD9C8',
        position: 'sticky', top: 0, zIndex: 50,
        padding: '0 28px',
      }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          height: 66,
        }}>

          {/* ── Left ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {showAdminButton && (
              <button
                className="admin-btn"
                onClick={() => navigate('/admin')}
                title="Admin Dashboard"
                style={{
                  display: 'flex', flexDirection: 'column', justifyContent: 'center',
                  alignItems: 'center', gap: 4.5,
                  width: 38, height: 38,
                  background: 'none', border: '1.5px solid #E0C8B0',
                  borderRadius: 10, cursor: 'pointer', transition: 'background .15s',
                }}
              >
                <span style={{ display: 'block', width: 16, height: 2, background: '#C4622D', borderRadius: 2 }} />
                <span style={{ display: 'block', width: 11, height: 2, background: '#C4622D', borderRadius: 2 }} />
                <span style={{ display: 'block', width: 16, height: 2, background: '#C4622D', borderRadius: 2 }} />
              </button>
            )}

            <button
              onClick={() => navigate('/')}
              style={{ display: 'flex', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 6px', borderRadius: 10 }}
            >
              <span style={{
                fontSize: 21, fontWeight: 900, letterSpacing: -0.5,
                color: '#C4622D', fontFamily: "'Playfair Display', serif",
              }}>
                LocalGems
              </span>
            </button>
          </div>

          {/* ── Centre ── */}
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            {navItems.map(item => <NavItem key={item.to} to={item.to} label={item.label} />)}
          </div>

          {/* ── Right ── */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {isLoggedIn ? (
              <div ref={dropRef} style={{ position: 'relative' }}>
                <button
                  className="profile-pill"
                  onClick={() => setDropOpen(o => !o)}
                  style={{
                    background: dropOpen ? '#FDF0E6' : 'transparent',
                    border: `1.5px solid ${dropOpen ? '#D97041' : '#E0C8B0'}`,
                  }}
                >
                  {/* Person SVG icon */}
                  <span style={{
                    width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                    background: dropOpen ? '#F5D9C0' : '#F5E8D8',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'background .15s',
                  }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="8" r="4" stroke="#C4622D" strokeWidth="2" strokeLinecap="round" />
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#C4622D" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </span>

                  {/* Name + role text */}
                  <div style={{ textAlign: 'left', lineHeight: 1.3 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#2C1A0E', whiteSpace: 'nowrap' }}>
                      {userName?.split(' ')[0] || 'Me'}
                    </div>
                    {userRole && (
                      <div style={{ fontSize: 10, color: '#D97041', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                        {userRole}
                      </div>
                    )}
                  </div>

                  {/* Chevron */}
                  <svg
                    width="11" height="11" viewBox="0 0 12 12"
                    style={{ transition: 'transform .18s', transform: dropOpen ? 'rotate(180deg)' : 'none', opacity: 0.45, flexShrink: 0 }}
                  >
                    <path d="M2 4l4 4 4-4" stroke="#7A4020" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {dropOpen && (
                  <ProfileDropdown
                    userName={userName}
                    userEmail={userEmail}
                    userRole={userRole}
                    onLogout={onLogout}
                    onClose={() => setDropOpen(false)}
                  />
                )}
              </div>
            ) : (
              <>
                <button className="navbar-login-btn" onClick={onLogin}>Login</button>
                <button className="navbar-join-btn" onClick={onRegister}>Join Free ✦</button>
              </>
            )}
          </div>

        </div>
      </nav>
    </>
  )
}