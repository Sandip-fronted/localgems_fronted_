import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5000/api";

const ROLE_CONFIG = {
    user: { label: "User", color: "#6C8EBF", bg: "#1a2340" },
    talent: { label: "Talent", color: "#F4A261", bg: "#2d1f0f" },
    organizer: { label: "Organizer", color: "#52B788", bg: "#0f2018" },
    admin: { label: "Admin", color: "#E76F51", bg: "#2d100a" },
};

// Read the logged-in user from localStorage (saved by useAuth)
function getLoggedInUser() {
    try {
        return JSON.parse(localStorage.getItem("lg_user")) || null;
    } catch {
        return null;
    }
}

export default function ProfilePage() {
    const { id: paramId } = useParams();
    const navigate = useNavigate();

    // Use param ID if given (e.g. admin viewing another user),
    // otherwise use the logged-in user's ID
    const loggedInUser = getLoggedInUser();
    const userId = paramId ?? loggedInUser?._id ?? loggedInUser?.id;

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({});
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [mounted, setMounted] = useState(false);

    // If no user is logged in and no param ID, redirect to login
    useEffect(() => {
        if (!userId) {
            navigate("/login", { replace: true });
        }
    }, [userId, navigate]);

    // Fetch user data
    useEffect(() => {
        if (!userId) return;
        const fetchUser = async () => {
            try {
                const res = await fetch(`${API_BASE}/users/${userId}`);
                if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
                const data = await res.json();

                let u = data?.data ?? data?.user ?? data;
                if (u._id?.$oid) u._id = u._id.$oid;
                if (!u._id && u.id) u._id = u.id;

                setUser(u);
                setForm({
                    name: u.name ?? "",
                    email: u.email ?? "",
                    role: u.role ?? "user",
                    bio: u.bio ?? "",
                    phone: u.phone ?? "",
                    location: u.location ?? "",
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
                setTimeout(() => setMounted(true), 50);
            }
        };
        fetchUser();
    }, [userId]);

    // Save updated profile
    const handleSave = async () => {
        const id = user?._id ?? user?.id;
        if (!id) { alert("User ID missing"); return; }

        const payload = {
            name: form.name || user.name,
            email: form.email || user.email,
            role: form.role || user.role,
            phone: form.phone ?? user.phone ?? "",
            location: form.location ?? user.location ?? "",
            bio: form.bio ?? user.bio ?? "",
            ...(form.password ? { password: form.password } : {}),
        };

        setSaving(true);
        try {
            const res = await fetch(`${API_BASE}/users/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            let data;
            try { data = await res.json(); } catch { data = {}; }
            if (!res.ok) throw new Error(data?.message ?? `HTTP ${res.status}`);

            const updated = data?.data ?? { ...user, ...payload };
            if (updated._id?.$oid) updated._id = updated._id.$oid;
            if (!updated._id && updated.id) updated._id = updated.id;

            // Keep localStorage in sync so Navbar shows updated name/role
            const stored = getLoggedInUser();
            if (stored && (stored._id === id || stored.id === id)) {
                localStorage.setItem("lg_user", JSON.stringify({ ...stored, ...updated }));
            }

            setUser(updated);
            setForm({
                name: updated.name ?? "",
                email: updated.email ?? "",
                role: updated.role ?? "user",
                bio: updated.bio ?? "",
                phone: updated.phone ?? "",
                location: updated.location ?? "",
            });
            setSaved(true);
            setEditing(false);
            setTimeout(() => setSaved(false), 2500);
        } catch (err) {
            alert(`Save failed: ${err.message}`);
        } finally {
            setSaving(false);
        }
    };

    const role = ROLE_CONFIG[user?.role] ?? ROLE_CONFIG.user;
    const joinYear = user?.createdAt ? new Date(user.createdAt).getFullYear() : "—";

    if (loading) return (
        <div style={{ minHeight: "100vh", background: "#080b12", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ textAlign: "center" }}>
                <div style={{ width: 48, height: 48, border: "2.5px solid rgba(244,162,97,0.15)", borderTopColor: "#F4A261", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                <p style={{ color: "rgba(232,226,217,0.4)", fontFamily: "DM Sans, sans-serif", fontSize: 14 }}>Loading profile…</p>
            </div>
        </div>
    );

    if (error) return (
        <div style={{ minHeight: "100vh", background: "#080b12", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ textAlign: "center", padding: 32 }}>
                <div style={{ fontSize: 40, marginBottom: 16 }}>⚠️</div>
                <p style={{ color: "#E76F51", fontFamily: "DM Sans, sans-serif", fontSize: 15, marginBottom: 8 }}>Failed to load profile</p>
                <p style={{ color: "rgba(232,226,217,0.4)", fontFamily: "monospace", fontSize: 12 }}>{error}</p>
            </div>
        </div>
    );

    if (!user) return null;

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080b12; font-family: 'DM Sans', sans-serif; color: #e8e2d9; min-height: 100vh; }
        .page { min-height: 100vh; background: #080b12; position: relative; overflow: hidden; padding: 40px 20px; display: flex; flex-direction: column; align-items: center; }
        .orb { position: fixed; border-radius: 50%; filter: blur(80px); pointer-events: none; animation: drift 12s ease-in-out infinite alternate; }
        .orb-1 { width: 500px; height: 500px; background: radial-gradient(circle, rgba(244,162,97,0.12) 0%, transparent 70%); top: -100px; right: -100px; }
        .orb-2 { width: 400px; height: 400px; background: radial-gradient(circle, rgba(82,183,136,0.08) 0%, transparent 70%); bottom: -50px; left: -80px; animation-delay: -6s; }
        .orb-3 { width: 300px; height: 300px; background: radial-gradient(circle, rgba(108,142,191,0.1) 0%, transparent 70%); top: 50%; left: 50%; transform: translate(-50%,-50%); animation-delay: -3s; }
        @keyframes drift { from { transform: translate(0,0) scale(1); } to { transform: translate(20px,30px) scale(1.05); } }
        .container { width: 100%; max-width: 860px; position: relative; z-index: 1; opacity: 0; transform: translateY(24px); transition: opacity 0.7s ease, transform 0.7s ease; }
        .container.mounted { opacity: 1; transform: translateY(0); }
        .header-card { background: linear-gradient(135deg, #0f1520 0%, #131c2a 100%); border: 1px solid rgba(255,255,255,0.07); border-radius: 24px; padding: 40px; margin-bottom: 20px; position: relative; overflow: hidden; }
        .header-card::before { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(244,162,97,0.04) 0%, transparent 60%); pointer-events: none; }
        .header-card::after { content: ''; position: absolute; top: -1px; left: 40px; right: 40px; height: 1px; background: linear-gradient(90deg, transparent, rgba(244,162,97,0.4), transparent); }
        .profile-top { display: flex; gap: 32px; align-items: flex-start; flex-wrap: wrap; }
        .avatar-wrap { position: relative; flex-shrink: 0; }
        .avatar { width: 100px; height: 100px; border-radius: 20px; background: linear-gradient(135deg, #1a2340, #0f1520); border: 1.5px solid rgba(244,162,97,0.25); display: flex; align-items: center; justify-content: center; font-size: 48px; box-shadow: 0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05); animation: avatarPulse 4s ease-in-out infinite; }
        @keyframes avatarPulse { 0%,100% { box-shadow: 0 8px 32px rgba(0,0,0,0.4), 0 0 0 0 rgba(244,162,97,0.15); } 50% { box-shadow: 0 8px 32px rgba(0,0,0,0.4), 0 0 0 12px rgba(244,162,97,0); } }
        .status-dot { position: absolute; bottom: 6px; right: 6px; width: 14px; height: 14px; border-radius: 50%; background: #52B788; border: 2.5px solid #0f1520; box-shadow: 0 0 8px rgba(82,183,136,0.6); animation: statusPulse 2.5s ease-in-out infinite; }
        @keyframes statusPulse { 0%,100% { box-shadow: 0 0 8px rgba(82,183,136,0.6); } 50% { box-shadow: 0 0 16px rgba(82,183,136,0.9), 0 0 28px rgba(82,183,136,0.3); } }
        .profile-info { flex: 1; min-width: 200px; }
        .name-row { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 10px; }
        .name { font-family: 'Playfair Display', serif; font-size: clamp(26px,4vw,34px); font-weight: 700; color: #f0ebe3; letter-spacing: -0.5px; line-height: 1.1; }
        .role-badge { padding: 5px 14px; border-radius: 100px; font-size: 11px; font-weight: 500; letter-spacing: 1.2px; text-transform: uppercase; border: 1px solid; transition: all 0.3s; }
        .email { font-size: 14px; color: rgba(232,226,217,0.45); margin-bottom: 16px; letter-spacing: 0.2px; }
        .meta-pills { display: flex; gap: 10px; flex-wrap: wrap; }
        .meta-pill { display: flex; align-items: center; gap: 6px; padding: 6px 14px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 100px; font-size: 13px; color: rgba(232,226,217,0.65); transition: all 0.3s; }
        .meta-pill:hover { border-color: rgba(244,162,97,0.3); color: rgba(232,226,217,0.9); background: rgba(244,162,97,0.06); }
        .meta-pill span:first-child { font-size: 14px; }
        .profile-actions { display: flex; gap: 10px; align-items: flex-start; flex-shrink: 0; }
        .btn { padding: 10px 22px; border-radius: 12px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; border: none; transition: all 0.2s; position: relative; overflow: hidden; }
        .btn::after { content: ''; position: absolute; inset: 0; background: rgba(255,255,255,0); transition: background 0.2s; }
        .btn:hover::after { background: rgba(255,255,255,0.06); }
        .btn:active { transform: scale(0.97); }
        .btn-primary { background: linear-gradient(135deg, #F4A261, #e07d3a); color: #1a0e06; box-shadow: 0 4px 16px rgba(244,162,97,0.3); }
        .btn-primary:hover { box-shadow: 0 6px 24px rgba(244,162,97,0.45); transform: translateY(-1px); }
        .btn-ghost { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: rgba(232,226,217,0.7); }
        .btn-ghost:hover { border-color: rgba(255,255,255,0.2); color: #e8e2d9; }
        .btn-success { background: linear-gradient(135deg, #52B788, #3a9a6a); color: #0a1f14; box-shadow: 0 4px 16px rgba(82,183,136,0.3); animation: successPop 0.3s cubic-bezier(0.34,1.56,0.64,1); }
        @keyframes successPop { from { transform: scale(0.85); } to { transform: scale(1); } }
        .bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
        @media (max-width: 600px) { .bottom-grid { grid-template-columns: 1fr; } }
        .card { background: linear-gradient(135deg, #0f1520 0%, #131c2a 100%); border: 1px solid rgba(255,255,255,0.07); border-radius: 20px; padding: 28px; position: relative; overflow: hidden; animation: cardSlideUp 0.5s ease both; transition: border-color 0.3s; }
        .card:hover { border-color: rgba(255,255,255,0.12); }
        .card-label { font-size: 10px; font-weight: 500; letter-spacing: 2px; text-transform: uppercase; color: rgba(232,226,217,0.3); margin-bottom: 14px; }
        .bio-text { font-size: 14px; line-height: 1.75; color: rgba(232,226,217,0.72); font-style: italic; font-family: 'Playfair Display', serif; font-weight: 400; }
        textarea { width: 100%; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; color: #e8e2d9; font-family: 'DM Sans', sans-serif; font-size: 14px; line-height: 1.7; padding: 14px; resize: none; outline: none; transition: border-color 0.2s; min-height: 100px; }
        textarea:focus { border-color: rgba(244,162,97,0.4); }
        input[type="text"] { width: 100%; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; color: #e8e2d9; font-family: 'DM Sans', sans-serif; font-size: 14px; padding: 10px 14px; outline: none; transition: border-color 0.2s; margin-bottom: 10px; }
        input[type="text"]:focus { border-color: rgba(244,162,97,0.4); }
        input[type="text"]::placeholder { color: rgba(232,226,217,0.3); }
        .detail-row { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 14px; }
        .detail-row:last-child { border-bottom: none; }
        .detail-icon { font-size: 18px; opacity: 0.7; width: 24px; text-align: center; }
        .detail-key { color: rgba(232,226,217,0.4); font-size: 12px; flex: 0 0 80px; }
        .detail-val { color: rgba(232,226,217,0.85); }
        .toast { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%) translateY(80px); background: linear-gradient(135deg, #52B788, #3a9a6a); color: #0a1f14; padding: 14px 28px; border-radius: 100px; font-weight: 500; font-size: 14px; box-shadow: 0 8px 32px rgba(82,183,136,0.4); transition: transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.4s; opacity: 0; z-index: 100; pointer-events: none; white-space: nowrap; }
        .toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }
        .divider-line { height: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent); margin: 6px 0 18px; }
        @media (max-width: 560px) { .profile-top { flex-direction: column; } .profile-actions { align-self: stretch; } .btn { flex: 1; text-align: center; justify-content: center; } .header-card { padding: 28px 22px; } }
      `}</style>

            <div className="page">
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="orb orb-3" />

                <div className={`container ${mounted ? "mounted" : ""}`}>

                    {/* Header Card */}
                    <div className="header-card">
                        <div className="profile-top">
                            <div className="avatar-wrap">
                                <div className="avatar">{user.avatar || "👤"}</div>
                                {user.status === "active" && <div className="status-dot" />}
                            </div>

                            <div className="profile-info">
                                <div className="name-row">
                                    <h1 className="name">{user.name}</h1>
                                    <span
                                        className="role-badge"
                                        style={{ color: role.color, borderColor: `${role.color}40`, background: role.bg }}
                                    >
                                        {role.label}
                                    </span>
                                </div>
                                <p className="email">{user.email}</p>
                                <div className="meta-pills">
                                    {user.location && <span className="meta-pill"><span>📍</span>{user.location}</span>}
                                    <span className="meta-pill"><span>📅</span>Since {joinYear}</span>
                                    {user.phone && <span className="meta-pill"><span>📞</span>{user.phone}</span>}
                                </div>
                            </div>

                            <div className="profile-actions">
                                {editing ? (
                                    <>
                                        <button className={`btn ${saved ? "btn-success" : "btn-primary"}`} onClick={handleSave} disabled={saving}>
                                            {saving ? "Saving…" : saved ? "✓ Saved" : "Save"}
                                        </button>
                                        <button className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                                    </>
                                ) : (
                                    <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit Profile</button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Bio + Details */}
                    <div className="bottom-grid">
                        <div className="card" style={{ animationDelay: "200ms" }}>
                            <div className="card-label">About</div>
                            <div className="divider-line" />
                            {editing ? (
                                <textarea
                                    value={form.bio}
                                    onChange={e => setForm({ ...form, bio: e.target.value })}
                                    rows={5}
                                    placeholder="Write your bio..."
                                />
                            ) : (
                                <p className="bio-text">"{user.bio || "No bio yet."}"</p>
                            )}
                        </div>

                        <div className="card" style={{ animationDelay: "300ms" }}>
                            <div className="card-label">Details</div>
                            <div className="divider-line" />
                            {editing ? (
                                <>
                                    <input type="text" value={form.name ?? ""} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
                                    <input type="text" value={form.email ?? ""} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Email address" />
                                    <input type="text" value={form.phone ?? ""} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
                                    <input type="text" value={form.location ?? ""} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Location" />
                                </>
                            ) : (
                                <>
                                    <div className="detail-row">
                                        <span className="detail-icon">📧</span>
                                        <span className="detail-key">Email</span>
                                        <span className="detail-val">{user.email}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-icon">📞</span>
                                        <span className="detail-key">Phone</span>
                                        <span className="detail-val">{user.phone || "—"}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-icon">📍</span>
                                        <span className="detail-key">Location</span>
                                        <span className="detail-val">{user.location || "—"}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-icon">🔒</span>
                                        <span className="detail-key">Status</span>
                                        <span className="detail-val" style={{ color: "#52B788", textTransform: "capitalize" }}>{user.status || "active"}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-icon">🆔</span>
                                        <span className="detail-key">ID</span>
                                        <span className="detail-val" style={{ fontSize: 11, opacity: 0.5, fontFamily: "monospace" }}>{user?._id?.slice(-8) ?? "—"}</span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                </div>

                <div className={`toast ${saved ? "show" : ""}`}>✓ Profile updated successfully</div>
            </div>
        </>
    );
}