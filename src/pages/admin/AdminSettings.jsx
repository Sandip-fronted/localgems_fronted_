import { useState } from 'react'

export default function AdminSettings({ showToast }) {
  const [settings, setSettings] = useState({
    siteName: 'LocalGems',
    city: 'Ahmedabad',
    allowReg: true,
    requireApproval: false,
    commissionPct: 10,
    maxBudget: 50000,
    maintenanceMode: false,
  })

  const toggle = (key) => setSettings(s => ({ ...s, [key]: !s[key] }))

  return (
    <div>
      <div className="admin-section-title">Platform Settings</div>
      <div className="admin-section-sub">Configure global platform behaviour and policies</div>

      <div className="admin-card">
        <div style={{ fontWeight: 800, fontSize: 14, color: '#2C1A0E', marginBottom: 18 }}>General Settings</div>
        <div style={{ display: 'grid', gap: 16 }}>
          {[
            ['Platform Name', 'siteName', 'text'],
            ['Primary City', 'city', 'text'],
            ['Commission %', 'commissionPct', 'number'],
            ['Max Budget (₹)', 'maxBudget', 'number'],
          ].map(([label, key, type]) => (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottom: '1px solid #F2E8DB' }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{label}</div>
              <input
                type={type}
                value={settings[key]}
                onChange={e => setSettings(s => ({ ...s, [key]: type === 'number' ? +e.target.value : e.target.value }))}
                style={{ width: 160, textAlign: 'right' }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="admin-card">
        <div style={{ fontWeight: 800, fontSize: 14, color: '#2C1A0E', marginBottom: 18 }}>Access & Permissions</div>
        {[
          ['Allow New Registrations', 'allowReg', 'Let new users join the platform'],
          ['Require Talent Approval', 'requireApproval', 'New talent must be reviewed before listing'],
          ['Maintenance Mode', 'maintenanceMode', '⚠️ Will take the site offline for users'],
        ].map(([label, key, desc]) => (
          <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid #F2E8DB' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{label}</div>
              <div style={{ fontSize: 12, color: '#9A6040' }}>{desc}</div>
            </div>
            <div
              onClick={() => toggle(key)}
              style={{ width: 44, height: 24, borderRadius: 12, background: settings[key] ? '#C4622D' : '#E8D9C8', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}
            >
              <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'white', position: 'absolute', top: 3, left: settings[key] ? 23 : 3, transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
            </div>
          </div>
        ))}
      </div>

      <button className="btn-primary" style={{ padding: '12px 28px' }} onClick={() => showToast('Settings saved successfully!')}>
        Save Changes
      </button>
    </div>
  )
}
