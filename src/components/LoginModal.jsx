import { useState } from 'react'

export default function LoginModal({
  onClose,
  onSubmit,
  registerMode,
  setRegisterMode,
  loading,
  error,
  onForgotPassword,
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  })

  const [localError, setLocalError] = useState(null)

  const validate = () => {
    if (registerMode && !form.name.trim()) {
      return 'Full name is required'
    }
    if (!form.email.includes('@')) {
      return 'Valid email is required'
    }
    if (form.password.length < 6) {
      return 'Password must be at least 6 characters'
    }
    return null
  }

  const handleSubmit = async () => {
    setLocalError(null)

    const validationError = validate()
    if (validationError) {
      setLocalError(validationError)
      return
    }

    try {
      if (!onSubmit) return

      if (registerMode) {
        await onSubmit({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
        })
      } else {
        await onSubmit({
          email: form.email,
          password: form.password,
        })
      }
    } catch (err) {
      setLocalError(err?.message || 'Authentication failed')
    }
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div
        className="modal"
        style={{ maxWidth: 400 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ❌ Close */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 16,
            right: 20,
            background: 'none',
            border: 'none',
            fontSize: 22,
            cursor: 'pointer',
            color: '#7A4020',
          }}
        >
          ✕
        </button>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 40, marginBottom: 6 }}>💎</div>
          <h2 className="display" style={{ fontSize: 26, fontWeight: 800 }}>
            {registerMode ? 'Join LocalGems' : 'Welcome Back'}
          </h2>
          <p style={{ fontSize: 14, color: '#7A4020', marginTop: 4 }}>
            {registerMode ? 'Create your free account' : 'Sign in to continue'}
          </p>
        </div>

        {/* Name */}
        {registerMode && (
          <div style={{ marginBottom: 12 }}>
            <label className="label">Full Name</label>
            <input
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
        )}

        {/* Email */}
        <div style={{ marginBottom: 12 }}>
          <label className="label">Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        {/* Password */}
        <div style={{ marginBottom: registerMode ? 12 : 8 }}>
          <label className="label">Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        {/* 🔑 Forgot Password */}
        {!registerMode && (
          <div style={{ textAlign: 'right', marginBottom: 16 }}>
            <span
              style={{
                fontSize: 12,
                color: '#C4622D',
                cursor: 'pointer',
                fontWeight: 600,
              }}
              onClick={onForgotPassword}
            >
              Forgot Password?
            </span>
          </div>
        )}

        {/* Role */}
        {registerMode && (
          <div style={{ marginBottom: 16 }}>
            <label className="label">I am a...</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="user">User</option>
              <option value="talent">Talent Provider</option>
              <option value="organizer">Event Organizer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        )}

        {/* ⚠️ Admin warning */}
        {registerMode && form.role === 'admin' && (
          <div
            style={{
              marginBottom: 16,
              padding: '10px 14px',
              background: '#FFF7ED',
              border: '1px solid #FDBA74',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span>
            <p style={{ fontSize: 12, color: '#92400E', margin: 0, lineHeight: 1.5 }}>
              Admin accounts have full platform access. Make sure you are
              authorized to register as an admin.
            </p>
          </div>
        )}

        {/* Submit */}
        <button
          className="btn-primary"
          style={{ width: '100%', padding: 13, fontSize: 15 }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading
            ? 'Please wait...'
            : registerMode
              ? 'Create Account'
              : 'Sign In'}
        </button>

        {/* Errors */}
        {(localError || error) && (
          <p
            style={{
              textAlign: 'center',
              marginTop: 12,
              color: 'crimson',
              fontSize: 13,
            }}
          >
            {localError || error}
          </p>
        )}

        {/* Toggle */}
        <p
          style={{
            textAlign: 'center',
            marginTop: 16,
            fontSize: 13,
            color: '#7A4020',
          }}
        >
          {registerMode ? 'Already have an account? ' : "Don't have an account? "}
          <span
            style={{
              color: '#C4622D',
              cursor: 'pointer',
              fontWeight: 700,
            }}
            onClick={() => setRegisterMode(!registerMode)}
          >
            {registerMode ? 'Sign In' : 'Join Free'}
          </span>
        </p>
      </div>
    </div>
  )
}