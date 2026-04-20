export default function TalentModal({ talent, onBack, onBook }) {
    if (!talent) return null

    return (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 32px' }}>
            <button
                onClick={onBack}
                style={{
                    marginBottom: 24,
                    padding: '10px 18px',
                    borderRadius: 10,
                    border: '1px solid #E8D9C8',
                    background: '#fff',
                    color: '#5C3A1E',
                    fontWeight: 700,
                    cursor: 'pointer',
                }}
            >
                ← Back
            </button>

            <div
                style={{
                    background: '#fff',
                    borderRadius: 24,
                    padding: 32,
                    boxShadow: '0 4px 20px rgba(44,26,14,0.08)',
                }}
            >
                <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap', marginBottom: 28 }}>
                    <div
                        style={{
                            width: 110,
                            height: 110,
                            borderRadius: '50%',
                            background: talent.color || '#C4622D',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 46,
                            color: '#fff',
                            boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
                        }}
                    >
                        {talent.avatar || '🎭'}
                    </div>

                    <div style={{ flex: 1 }}>
                        <h1 style={{ margin: 0, fontSize: 38, fontWeight: 900, color: '#2c1a0e' }}>
                            {talent.name}
                        </h1>
                        <p style={{ margin: '8px 0 10px', fontSize: 18, color: '#7A4020', fontWeight: 700 }}>
                            {talent.skill}
                        </p>

                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            <span
                                style={{
                                    padding: '6px 12px',
                                    borderRadius: 999,
                                    background: '#F8EBDC',
                                    color: '#7A4020',
                                    fontSize: 13,
                                    fontWeight: 700,
                                }}
                            >
                                {talent.level}
                            </span>

                            <span
                                style={{
                                    padding: '6px 12px',
                                    borderRadius: 999,
                                    background: talent.isActive ? '#dcfce7' : '#fee2e2',
                                    color: talent.isActive ? '#166534' : '#b91c1c',
                                    fontSize: 13,
                                    fontWeight: 700,
                                }}
                            >
                                {talent.isActive ? 'Available' : 'Inactive'}
                            </span>
                        </div>
                    </div>

                    <div>
                        <button
                            onClick={onBook}
                            style={{
                                padding: '12px 22px',
                                borderRadius: 12,
                                border: 'none',
                                background: '#C4622D',
                                color: '#fff',
                                fontWeight: 800,
                                cursor: 'pointer',
                                fontSize: 15,
                            }}
                        >
                            Book Talent
                        </button>
                    </div>
                </div>

                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: 16,
                        marginBottom: 28,
                    }}
                >
                    <div style={{ background: '#faf7f2', borderRadius: 16, padding: 18 }}>
                        <div style={{ color: '#9A6B49', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>TALENT ID</div>
                        <div style={{ color: '#2c1a0e', fontSize: 15, fontWeight: 700 }}>{talent.talentId}</div>
                    </div>

                    <div style={{ background: '#faf7f2', borderRadius: 16, padding: 18 }}>
                        <div style={{ color: '#9A6B49', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>BUDGET</div>
                        <div style={{ color: '#C4622D', fontSize: 18, fontWeight: 900 }}>
                            ₹{Number(talent.budget || 0).toLocaleString()}
                        </div>
                    </div>

                    <div style={{ background: '#faf7f2', borderRadius: 16, padding: 18 }}>
                        <div style={{ color: '#9A6B49', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>AVAILABILITY</div>
                        <div style={{ color: '#2c1a0e', fontSize: 15, fontWeight: 700 }}>{talent.availability}</div>
                    </div>

                    <div style={{ background: '#faf7f2', borderRadius: 16, padding: 18 }}>
                        <div style={{ color: '#9A6B49', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>RATING</div>
                        <div style={{ color: '#2c1a0e', fontSize: 15, fontWeight: 700 }}>
                            {talent.rating} ({talent.reviews} reviews)
                        </div>
                    </div>
                </div>

                <div style={{ background: '#fffaf4', border: '1px solid #f1e1d0', borderRadius: 18, padding: 22 }}>
                    <h3 style={{ marginTop: 0, marginBottom: 10, color: '#2c1a0e' }}>About This Talent</h3>
                    <p style={{ margin: 0, color: '#5C3A1E', lineHeight: 1.8, fontSize: 15 }}>
                        {talent.name} is a skilled {talent.skill} professional currently available as a {talent.level.toLowerCase()} level talent.
                        They are available for bookings and projects with a starting budget of ₹{Number(talent.budget || 0).toLocaleString()}.
                    </p>
                </div>
            </div>
        </div>
    )
}
