// import { useState } from 'react'

// export default function AddTalentModal({ onClose, onAdd }) {
//     const [form, setForm] = useState({
//         name: '', skill: '', location: '', rating: 5.0, reviews: 0,
//         availability: 'Flexible', level: 'Intermediate', budget: 1000,
//         bio: '', tags: '', avatar: '🎤', color: '#F2E8DB', phone: '', email: '', experience: '', languages: '', portfolio: ''
//     })
//     const [error, setError] = useState('')

//     const handleSubmit = () => {
//         setError('')
//         if (!form.name.trim() || !form.skill.trim() || !form.email.trim()) {
//             setError('Please provide at least name, skill and email.')
//             return
//         }

//         const talent = {
//             name: form.name.trim(),
//             skill: form.skill.trim(),
//             location: form.location.trim() || 'Unknown',
//             rating: Number(form.rating) || 5.0,
//             reviews: Number(form.reviews) || 0,
//             availability: form.availability,
//             level: form.level,
//             budget: Number(form.budget) || 1000,
//             bio: form.bio.trim(),
//             tags: form.tags.split(',').map(s => s.trim()).filter(Boolean),
//             avatar: form.avatar || '🎤',
//             color: form.color || '#F2E8DB',
//             phone: form.phone.trim(),
//             email: form.email.trim(),
//             experience: form.experience.trim(),
//             languages: form.languages.split(',').map(s => s.trim()).filter(Boolean),
//             portfolio: form.portfolio.split(',').map(s => s.trim()).filter(Boolean),
//         }

//         onAdd(talent)
//     }

//     return (
//         <div className="modal-bg" onClick={onClose}>
//             <div className="modal" style={{ maxWidth: 680 }} onClick={e => e.stopPropagation()}>
//                 <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 20, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#7A4020' }}>✕</button>

//                 <div style={{ textAlign: 'center', marginBottom: 16 }}>
//                     <h2 className="display" style={{ fontSize: 22, fontWeight: 800 }}>Add New Talent</h2>
//                     <p style={{ color: '#7A4020' }}>Fill the form to add a talent for testing/demo purposes</p>
//                 </div>

//                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
//                     <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
//                     <input placeholder="Skill (e.g. Singer)" value={form.skill} onChange={e => setForm({ ...form, skill: e.target.value })} />
//                     <input placeholder="Location" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
//                     <input placeholder="Avatar (emoji)" value={form.avatar} onChange={e => setForm({ ...form, avatar: e.target.value })} />
//                     <input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
//                     <input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
//                     <input placeholder="Budget" type="number" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} />
//                     <input placeholder="Rating" type="number" step="0.1" value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} />
//                     <input placeholder="Experience (e.g. 5 years)" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} />
//                     <input placeholder="Level (Beginner/Intermediate/Advanced)" value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} />
//                 </div>

//                 <div style={{ marginTop: 12 }}>
//                     <textarea placeholder="Short bio" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} style={{ width: '100%', minHeight: 80 }} />
//                 </div>

//                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
//                     <input placeholder="Tags (comma-separated)" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
//                     <input placeholder="Languages (comma-separated)" value={form.languages} onChange={e => setForm({ ...form, languages: e.target.value })} />
//                 </div>

//                 <div style={{ marginTop: 12 }}>
//                     <input placeholder="Portfolio items (comma-separated)" value={form.portfolio} onChange={e => setForm({ ...form, portfolio: e.target.value })} style={{ width: '100%' }} />
//                 </div>

//                 {error && <p style={{ color: '#B00020', textAlign: 'center', marginTop: 12 }}>{error}</p>}

//                 <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
//                     <button className="btn-outline" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
//                     <button className="btn-primary" onClick={handleSubmit} style={{ flex: 1 }}>Add Talent</button>
//                 </div>
//             </div>
//         </div>
//     )
// }
