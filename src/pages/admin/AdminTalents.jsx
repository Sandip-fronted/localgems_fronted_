import { useState, useEffect } from 'react'

const API_BASE = 'http://localhost:5000/api'

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const json = await res.json()
  if (!res.ok || json.success === false) {
    throw new Error(json.message || `API error ${res.status}`)
  }
  return json.data ?? json
}

const apiGetTalents = () => apiFetch('/talents')
const apiAddTalent = (data) => apiFetch('/talents', { method: 'POST', body: JSON.stringify(data) })
const apiUpdateTalent = (id, data) => apiFetch(`/talents/${id}`, { method: 'PUT', body: JSON.stringify(data) })
const apiDeleteTalent = (id) => apiFetch(`/talents/${id}`, { method: 'DELETE' })

const emptyForm = {
  name: '',
  skill: '',
  level: 'Beginner',
  rating: 0,
  reviews: 0,
  budget: '',
  availability: 'Weekdays',
  avatar: '🎭',
  color: '#C4622D',
  email: '',
  mobile: '',
  languages: '',
  about: ''
}

function levelStyle(level) {
  const map = {
    Advanced: { background: '#FEF3C7', color: '#92400E' },
    Intermediate: { background: '#DBEAFE', color: '#1E40AF' },
    Beginner: { background: '#D1FAE5', color: '#065F46' },
  }
  return map[level]
}

function TalentFormModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(
    initial
      ? { ...emptyForm, ...initial, languages: initial.languages?.join(', ') }
      : emptyForm
  )

  const [errors, setErrors] = useState({})

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const err = {}

    if (!form.name) err.name = 'Name required'
    if (!form.skill) err.skill = 'Skill required'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = 'Invalid email'
    if (!/^[0-9]{10}$/.test(form.mobile)) err.mobile = 'Invalid mobile'
    if (!form.languages) err.languages = 'Required'
    if (!form.about || form.about.length < 10) err.about = 'Min 10 chars'
    if (!form.budget) err.budget = 'Required'

    setErrors(err)
    return Object.keys(err).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    onSave({
      ...form,
      budget: Number(form.budget),
      rating: Number(form.rating),
      reviews: Number(form.reviews),
      languages: form.languages
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean),
    })
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{initial ? 'Edit Talent' : 'Add Talent'}</h2>

        <form onSubmit={handleSubmit} className="form">
          <input placeholder="Enter full name (e.g. Rahul Sharma)" value={form.name} onChange={set('name')} />
          <span className="error">{errors.name}</span>

          <input placeholder="Skill (e.g. Singer, Dancer)" value={form.skill} onChange={set('skill')} />
          <span className="error">{errors.skill}</span>

          <input placeholder="Email (e.g. rahul@gmail.com)" value={form.email} onChange={set('email')} />
          <span className="error">{errors.email}</span>

          <input placeholder="Mobile (10 digit number)" value={form.mobile} onChange={set('mobile')} />
          <span className="error">{errors.mobile}</span>

          <input placeholder="Languages (e.g. English, Hindi)" value={form.languages} onChange={set('languages')} />
          <span className="error">{errors.languages}</span>

          <input type="number" placeholder="Budget in ₹ (e.g. 5000)" value={form.budget} onChange={set('budget')} />
          <span className="error">{errors.budget}</span>

          <input placeholder="About (min 10 characters)" value={form.about} onChange={set('about')} />
          <span className="error">{errors.about}</span>

          <input type="number" placeholder="Rating (0 - 5)" value={form.rating} onChange={set('rating')} />
          <input type="number" placeholder="Reviews count" value={form.reviews} onChange={set('reviews')} />

          <select value={form.level} onChange={set('level')}>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>

          <select value={form.availability} onChange={set('availability')}>
            <option>Weekdays</option>
            <option>Weekends</option>
            <option>Evenings</option>
          </select>

          <button className="btn-primary">Save</button>
        </form>
      </div>
    </div>
  )
}

export default function AdminTalents() {
  const [talents, setTalents] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    apiGetTalents().then(setTalents)
  }, [])

  const saveTalent = async (data) => {
    if (editing) {
      const updated = await apiUpdateTalent(editing._id, data)
      setTalents(talents.map((t) => (t._id === updated._id ? updated : t)))
    } else {
      const created = await apiAddTalent(data)
      setTalents([...talents, created])
    }
    setShowModal(false)
    setEditing(null)
  }

  const deleteTalent = async (id) => {
    await apiDeleteTalent(id)
    setTalents(talents.filter((t) => t._id !== id))
  }

  const filtered = talents.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.skill.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page">
      <div className="header">
        <h1>Talent Profiles</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Add Talent
        </button>
      </div>

      <input
        className="search"
        placeholder="Search talent..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <table className="table">
        <thead>
          <tr>
            <th>Talent</th>
            <th>Skill</th>
            <th>Level</th>
            <th>Budget</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((t) => (
            <tr key={t._id}>
              <td className="talent-cell">
                <div className="avatar">{t.avatar || '🎭'}</div>
                {t.name}
              </td>
              <td>{t.skill}</td>
              <td>
                <span className="badge" style={levelStyle(t.level)}>
                  {t.level}
                </span>
              </td>
              <td>₹{t.budget}</td>
              <td>
                <button
                  className="edit"
                  onClick={() => {
                    setEditing(t)
                    setShowModal(true)
                  }}
                >
                  Edit
                </button>
                <button className="delete" onClick={() => deleteTalent(t._id)}>
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <TalentFormModal
          initial={editing}
          onClose={() => setShowModal(false)}
          onSave={saveTalent}
        />
      )}

      <style>{`
        .page { padding:20px; background:#f8f5f2; font-family:sans-serif }
        .header { display:flex; justify-content:space-between }
        .search { margin-top:10px; padding:8px; width:200px }

        .btn-primary { background:#C4622D; color:white; border:none; padding:10px 16px; border-radius:8px }
        .table { width:100%; margin-top:20px; border-collapse:collapse }
        th { text-align:left; padding:10px; color:#9A6040 }
        td { padding:12px; border-bottom:1px solid #eee }

        .avatar { width:32px; height:32px; border-radius:50%; background:#C4622D; color:white; display:flex; align-items:center; justify-content:center; margin-right:10px }
        .talent-cell { display:flex; align-items:center }

        .badge { padding:4px 10px; border-radius:20px; font-size:12px }

        .edit { border:1px solid #C4622D; background:none; color:#C4622D; margin-right:5px }
        .delete { border:1px solid red; background:none; color:red }

        .modal-bg { position:fixed; inset:0; background:rgba(0,0,0,0.5); display:flex; justify-content:center; align-items:center }
        .modal { background:white; padding:20px; border-radius:12px; width:320px }

        .form input, .form select { width:100%; margin-bottom:8px; padding:8px }

        .error { color:red; font-size:12px }
      `}</style>
    </div>
  )
}