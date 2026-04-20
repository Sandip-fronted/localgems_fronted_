import { useEffect, useState, useMemo } from "react";

const API_BASE = "http://localhost:5000/api/reviews";

/* ─── Helpers ─── */
const TYPE_CONFIG = {
  Talent:  { color: "#7C3AED", bg: "#F5F3FF", border: "#DDD6FE", icon: "🎭" },
  Event:   { color: "#059669", bg: "#ECFDF5", border: "#A7F3D0", icon: "🎪" },
  General: { color: "#2563EB", bg: "#EFF6FF", border: "#BFDBFE", icon: "💬" },
};

const APPROVED_CONFIG = {
  true:  { label: "Approved", color: "#059669", bg: "#ECFDF5", border: "#A7F3D0", dot: "#10B981" },
  false: { label: "Pending",  color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", dot: "#F59E0B" },
};

function Stars({ rating, size = 13 }) {
  return (
    <span style={{ display: "inline-flex", gap: 1 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ fontSize: size, color: i <= rating ? "#F59E0B" : "#E5E7EB" }}>★</span>
      ))}
    </span>
  );
}

function Avatar({ name, emoji, size = 38 }) {
  const isEmoji = emoji && /\p{Emoji}/u.test(emoji) && emoji.length <= 2;
  const isUrl   = emoji && emoji.startsWith("http");
  const initials = name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?";
  const colors = ["#7C3AED","#0891B2","#D97706","#BE185D","#059669","#DC2626"];
  let h = 0; for (const c of (name || "")) h = c.charCodeAt(0) + ((h << 5) - h);
  const bg = colors[Math.abs(h) % colors.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: isUrl ? "transparent" : bg,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: isEmoji ? size * 0.55 : size * 0.38,
      fontWeight: 800, color: "#fff", flexShrink: 0, overflow: "hidden",
      border: "2px solid #E5E7EB",
      boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
    }}>
      {isUrl ? <img src={emoji} alt={name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
             : isEmoji ? emoji : initials}
    </div>
  );
}

/* ─── Stat Card ─── */
function StatCard({ icon, label, value, accent, delay = 0 }) {
  return (
    <div style={{
      background: "#fff", border: "1px solid #E5E7EB",
      borderRadius: 16, padding: "18px 20px",
      display: "flex", alignItems: "center", gap: 14,
      boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
      animation: `fadeUp 0.5s ease ${delay}s both`,
    }}>
      <div style={{
        width: 46, height: 46, borderRadius: 12,
        background: `${accent}18`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 20, flexShrink: 0,
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#111827", lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 3, fontWeight: 500 }}>{label}</div>
      </div>
    </div>
  );
}

/* ─── Delete Confirm Modal ─── */
function ConfirmModal({ onConfirm, onCancel, name }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(17,24,39,0.45)",
      backdropFilter: "blur(6px)", display: "flex",
      alignItems: "center", justifyContent: "center", zIndex: 2000,
    }}>
      <div style={{
        background: "#fff", border: "1px solid #E5E7EB",
        borderRadius: 20, padding: "32px 28px", maxWidth: 380, width: "90%",
        boxShadow: "0 24px 60px rgba(0,0,0,0.15)",
        animation: "scaleIn 0.22s cubic-bezier(0.34,1.56,0.64,1) both",
        textAlign: "center",
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: "50%",
          background: "#FEF2F2", margin: "0 auto 16px",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28,
        }}>🗑️</div>
        <h3 style={{ color: "#111827", fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>Delete Review?</h3>
        <p style={{ color: "#6B7280", fontSize: 13, margin: "0 0 24px", lineHeight: 1.6 }}>
          This will permanently delete the review by <strong style={{ color: "#111827" }}>{name}</strong>. This cannot be undone.
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: "11px", borderRadius: 10,
            background: "#F9FAFB", border: "1px solid #E5E7EB",
            color: "#6B7280", fontWeight: 700, fontSize: 13, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
          }}>Cancel</button>
          <button onClick={onConfirm} style={{
            flex: 1, padding: "11px", borderRadius: 10,
            background: "#DC2626", border: "none",
            color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
            boxShadow: "0 4px 14px rgba(220,38,38,0.3)",
          }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Review Edit Modal ─── */
function ReviewModal({ review, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({ ...review });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(17,24,39,0.45)",
      backdropFilter: "blur(8px)", display: "flex",
      alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#fff", border: "1px solid #E5E7EB",
        borderRadius: 24, width: "100%", maxWidth: 520,
        maxHeight: "90vh", overflowY: "auto",
        boxShadow: "0 32px 80px rgba(0,0,0,0.18)",
        animation: "slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1) both",
      }}>
        {/* Header */}
        <div style={{
          padding: "22px 26px 18px",
          borderBottom: "1px solid #F3F4F6",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#111827" }}>Edit Review</h2>
            <p style={{ margin: "3px 0 0", fontSize: 12, color: "#9CA3AF" }}>ID: {review._id}</p>
          </div>
          <button onClick={onClose} style={{
            background: "#F3F4F6", border: "none", borderRadius: 8,
            width: 32, height: 32, display: "flex", alignItems: "center",
            justifyContent: "center", color: "#6B7280", fontSize: 18, cursor: "pointer",
          }}>×</button>
        </div>

        <div style={{ padding: "22px 26px" }}>
          {/* Reviewer preview */}
          <div style={{
            display: "flex", alignItems: "center", gap: 12, marginBottom: 22,
            background: "#F9FAFB", borderRadius: 12, padding: "14px 16px",
            border: "1px solid #F3F4F6",
          }}>
            <Avatar name={form.reviewerName} emoji={form.reviewerAvatar} size={46} />
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#111827" }}>{form.reviewerName}</div>
              <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 2 }}>
                {new Date(review.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Field label="Reviewer Name">
              <input value={form.reviewerName} onChange={e => set("reviewerName", e.target.value)} />
            </Field>
            <Field label="Comment">
              <textarea value={form.comment} onChange={e => set("comment", e.target.value)} rows={4} style={{ resize: "vertical" }} />
            </Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Rating">
                <select value={form.rating} onChange={e => set("rating", Number(e.target.value))}>
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} Star{n > 1 ? "s" : ""}</option>)}
                </select>
              </Field>
              <Field label="Type">
                <select value={form.targetType} onChange={e => set("targetType", e.target.value)}>
                  {["Talent","Event","General"].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Target Name (optional)">
              <input value={form.targetName} onChange={e => set("targetName", e.target.value)} />
            </Field>

            {/* Approval toggle */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              background: "#F9FAFB", borderRadius: 12, padding: "14px 16px",
              border: "1px solid #E5E7EB",
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>Approved</div>
                <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>Show this review publicly</div>
              </div>
              <div
                onClick={() => set("isApproved", !form.isApproved)}
                style={{
                  width: 44, height: 24, borderRadius: 12,
                  background: form.isApproved ? "#10B981" : "#E5E7EB",
                  position: "relative", cursor: "pointer",
                  transition: "background 0.2s",
                  boxShadow: form.isApproved ? "0 0 0 3px #D1FAE5" : "none",
                }}
              >
                <div style={{
                  position: "absolute", top: 3,
                  left: form.isApproved ? 23 : 3,
                  width: 18, height: 18, borderRadius: "50%",
                  background: "#fff", transition: "left 0.2s",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
                }} />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
            <button onClick={() => onDelete(review)} style={{
              padding: "11px 16px", borderRadius: 10,
              background: "#FEF2F2", border: "1.5px solid #FECACA",
              color: "#DC2626", fontWeight: 700, fontSize: 13, cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
            }}>🗑 Delete</button>
            <button onClick={onClose} style={{
              flex: 1, padding: "11px", borderRadius: 10,
              background: "#F9FAFB", border: "1px solid #E5E7EB",
              color: "#6B7280", fontWeight: 700, fontSize: 13, cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
            }}>Cancel</button>
            <button onClick={handleSave} disabled={saving} style={{
              flex: 2, padding: "11px", borderRadius: 10,
              background: "linear-gradient(135deg,#4F46E5,#7C3AED)",
              border: "none", color: "#fff",
              fontWeight: 800, fontSize: 13, cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
              boxShadow: "0 4px 14px rgba(79,70,229,0.3)",
              opacity: saving ? 0.7 : 1,
            }}>{saving ? "Saving…" : "Save Changes"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

/* ══════════════════════════ MAIN PAGE ══════════════════════════ */
export default function AdminReviews() {
  const [reviews, setReviews]               = useState([]);
  const [loading, setLoading]               = useState(true);
  const [editReview, setEditReview]         = useState(null);
  const [deleteTarget, setDeleteTarget]     = useState(null);
  const [search, setSearch]                 = useState("");
  const [filterType, setFilterType]         = useState("All");
  const [filterApproved, setFilterApproved] = useState("All");
  const [filterRating, setFilterRating]     = useState("All");
  const [page, setPage]                     = useState(1);
  const [toast, setToast]                   = useState(null);
  const PER_PAGE = 6;

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      const res  = await fetch(API_BASE);
      const json = await res.json();
      setReviews(json.data || json || []);
    } catch { showToast("Failed to load reviews", false); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleUpdate = async (form) => {
    try {
      const res  = await fetch(`${API_BASE}/${form._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setReviews(prev => prev.map(r => r._id === form._id ? (json.data || json) : r));
      setEditReview(null);
      showToast("Review updated successfully!");
    } catch (e) { showToast(e.message, false); }
  };

  const handleDelete = async (r) => {
    try {
      await fetch(`${API_BASE}/${r._id}`, { method: "DELETE" });
      setReviews(prev => prev.filter(x => x._id !== r._id));
      setDeleteTarget(null);
      setEditReview(null);
      showToast("Review deleted.");
    } catch { showToast("Delete failed.", false); }
  };

  const handleToggleApprove = async (r) => {
    await handleUpdate({ ...r, isApproved: !r.isApproved });
  };

  const filtered = useMemo(() => reviews.filter(r => {
    const q = search.toLowerCase();
    const matchSearch   = !q || r.reviewerName?.toLowerCase().includes(q) || r.comment?.toLowerCase().includes(q) || r.targetName?.toLowerCase().includes(q);
    const matchType     = filterType === "All" || r.targetType === filterType;
    const matchApproved = filterApproved === "All" || (filterApproved === "Approved" && r.isApproved) || (filterApproved === "Pending" && !r.isApproved);
    const matchRating   = filterRating === "All" || r.rating === Number(filterRating);
    return matchSearch && matchType && matchApproved && matchRating;
  }), [reviews, search, filterType, filterApproved, filterRating]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const stats = useMemo(() => ({
    total:     reviews.length,
    approved:  reviews.filter(r => r.isApproved).length,
    pending:   reviews.filter(r => !r.isApproved).length,
    avgRating: reviews.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : "—",
  }), [reviews]);

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F9FAFB" }}>
      <div style={{ textAlign: "center", color: "#9CA3AF", fontFamily: "'DM Sans', sans-serif" }}>
        <div style={{ fontSize: 36, marginBottom: 12, animation: "spin 1s linear infinite", display: "inline-block" }}>✦</div>
        <div style={{ fontSize: 14 }}>Loading reviews…</div>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800&family=Lora:ital,wght@1,600&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp  { from { opacity:0; transform:translateY(14px) } to { opacity:1; transform:translateY(0) } }
        @keyframes slideUp { from { opacity:0; transform:translateY(24px) scale(0.97) } to { opacity:1; transform:translateY(0) scale(1) } }
        @keyframes scaleIn { from { opacity:0; transform:scale(0.88) } to { opacity:1; transform:scale(1) } }
        @keyframes spin    { to { transform:rotate(360deg) } }
        @keyframes toastIn { from { opacity:0; transform:translateX(40px) } to { opacity:1; transform:translateX(0) } }
        @keyframes cardIn  { from { opacity:0; transform:translateY(18px) } to { opacity:1; transform:translateY(0) } }
        input, select, textarea {
          width: 100%;
          background: #fff;
          border: 1.5px solid #E5E7EB;
          border-radius: 10px;
          color: #111827;
          padding: 10px 12px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        input:focus, select:focus, textarea:focus {
          border-color: #6366F1;
          box-shadow: 0 0 0 3px #EEF2FF;
        }
        ::placeholder { color: #D1D5DB; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #F9FAFB; }
        ::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 4px; }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'DM Sans', sans-serif", color: "#111827", paddingBottom: 60 }}>

        {/* Toast */}
        {toast && (
          <div style={{
            position: "fixed", bottom: 24, right: 24, zIndex: 9999,
            background: toast.ok ? "#ECFDF5" : "#FEF2F2",
            border: `1px solid ${toast.ok ? "#A7F3D0" : "#FECACA"}`,
            color: toast.ok ? "#065F46" : "#991B1B",
            padding: "12px 20px", borderRadius: 12,
            fontSize: 13, fontWeight: 700,
            animation: "toastIn 0.3s ease",
            boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
          }}>
            {toast.ok ? "✓" : "✕"} {toast.msg}
          </div>
        )}

        {/* ── Header ── */}
        <div style={{
          background: "#fff",
          borderBottom: "1px solid #E5E7EB",
          padding: "36px 28px 28px",
          animation: "fadeUp 0.5s ease both",
        }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#6366F1", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 6 }}>
                  ✦ Admin Panel
                </div>
                <h1 style={{
                  margin: "0 0 5px",
                  fontSize: "clamp(24px,4vw,34px)",
                  fontFamily: "'Lora', serif",
                  fontStyle: "italic",
                  fontWeight: 600,
                  color: "#111827",
                  letterSpacing: "-0.5px",
                }}>
                  Reviews Management
                </h1>
                <p style={{ margin: 0, fontSize: 13, color: "#9CA3AF" }}>
                  Manage, approve and moderate all customer reviews
                </p>
              </div>
              <div style={{
                background: "#F5F3FF", border: "1px solid #DDD6FE",
                borderRadius: 10, padding: "8px 16px",
                fontSize: 13, fontWeight: 700, color: "#6D28D9",
              }}>
                {reviews.length} Total Reviews
              </div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 28px 0" }}>

          {/* ── Stats ── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 14, marginBottom: 26 }}>
            <StatCard icon="📋" label="Total Reviews"  value={stats.total}     accent="#6366F1" delay={0}    />
            <StatCard icon="✅" label="Approved"        value={stats.approved}  accent="#059669" delay={0.05} />
            <StatCard icon="⏳" label="Pending"         value={stats.pending}   accent="#D97706" delay={0.1}  />
            <StatCard icon="⭐" label="Average Rating"  value={stats.avgRating} accent="#F59E0B" delay={0.15} />
          </div>

          {/* ── Filter Bar ── */}
          <div style={{
            background: "#fff", border: "1px solid #E5E7EB",
            borderRadius: 16, padding: "16px 20px", marginBottom: 22,
            boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
          }}>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ position: "relative", flex: "1 1 220px", minWidth: 180 }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, pointerEvents: "none" }}>🔍</span>
                <input
                  placeholder="Search reviewer, comment..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  style={{ paddingLeft: 34 }}
                />
              </div>
              <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }} style={{ flex: "0 0 140px" }}>
                <option value="All">All Types</option>
                {["Talent","Event","General"].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={filterApproved} onChange={e => { setFilterApproved(e.target.value); setPage(1); }} style={{ flex: "0 0 140px" }}>
                <option value="All">All Status</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
              </select>
              <select value={filterRating} onChange={e => { setFilterRating(e.target.value); setPage(1); }} style={{ flex: "0 0 130px" }}>
                <option value="All">All Ratings</option>
                {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
              </select>
              <div style={{ marginLeft: "auto", fontSize: 12, color: "#9CA3AF", fontWeight: 600, whiteSpace: "nowrap" }}>
                {filtered.length} result{filtered.length !== 1 ? "s" : ""}
              </div>
            </div>
          </div>

          {/* ── Cards Grid ── */}
          {paginated.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px" }}>
              <div style={{ fontSize: 52, marginBottom: 12 }}>💬</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#9CA3AF" }}>No reviews match your filters</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(310px,1fr))", gap: 18 }}>
              {paginated.map((r, i) => {
                const typeCfg = TYPE_CONFIG[r.targetType] || TYPE_CONFIG.General;
                const appCfg  = APPROVED_CONFIG[String(r.isApproved)];
                return (
                  <div
                    key={r._id}
                    style={{
                      background: "#fff",
                      border: "1px solid #E5E7EB",
                      borderRadius: 18, overflow: "hidden",
                      display: "flex", flexDirection: "column",
                      boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
                      animation: `cardIn 0.45s ease ${i * 0.05}s both`,
                      transition: "transform 0.2s, box-shadow 0.2s",
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = "translateY(-4px)";
                      e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.1)";
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 1px 6px rgba(0,0,0,0.05)";
                    }}
                  >
                    {/* Top accent stripe */}
                    <div style={{ height: 4, background: `linear-gradient(90deg,${typeCfg.color},${typeCfg.color}55)` }} />

                    <div style={{ padding: "18px 18px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>

                      {/* Reviewer row */}
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <Avatar name={r.reviewerName} emoji={r.reviewerAvatar} size={40} />
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>{r.reviewerName}</div>
                            <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 1 }}>
                              {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                            </div>
                          </div>
                        </div>
                        {/* Approval pill — click to toggle */}
                        <div
                          onClick={() => handleToggleApprove(r)}
                          title={r.isApproved ? "Click to unpublish" : "Click to approve"}
                          style={{
                            display: "inline-flex", alignItems: "center", gap: 5,
                            background: appCfg.bg, color: appCfg.color,
                            padding: "4px 10px", borderRadius: 20,
                            fontSize: 11, fontWeight: 700, cursor: "pointer",
                            border: `1px solid ${appCfg.border}`,
                            flexShrink: 0, userSelect: "none",
                            transition: "opacity 0.15s",
                          }}
                          onMouseEnter={e => e.currentTarget.style.opacity = "0.7"}
                          onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                        >
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: appCfg.dot }} />
                          {appCfg.label}
                        </div>
                      </div>

                      {/* Stars + type badge */}
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <Stars rating={r.rating} />
                        <span style={{
                          display: "inline-flex", alignItems: "center", gap: 5,
                          background: typeCfg.bg, color: typeCfg.color,
                          padding: "3px 10px", borderRadius: 8,
                          fontSize: 11, fontWeight: 700,
                          border: `1px solid ${typeCfg.border}`,
                        }}>
                          {typeCfg.icon} {r.targetType}
                          {r.targetName && <span style={{ color: `${typeCfg.color}88` }}> · {r.targetName}</span>}
                        </span>
                      </div>

                      {/* Comment */}
                      <div style={{
                        background: "#F9FAFB", borderRadius: 10,
                        padding: "12px 14px", border: "1px solid #F3F4F6",
                        flex: 1,
                      }}>
                        <p style={{
                          margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.7,
                          fontStyle: "italic",
                          display: "-webkit-box", WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical", overflow: "hidden",
                        }}>
                          "{r.comment}"
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={() => setEditReview(r)}
                          style={{
                            flex: 1, padding: "9px 0",
                            background: "#F5F3FF", border: "1.5px solid #DDD6FE",
                            borderRadius: 9, color: "#6D28D9",
                            fontSize: 12, fontWeight: 700, cursor: "pointer",
                            fontFamily: "'DM Sans', sans-serif",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = "#EDE9FE"}
                          onMouseLeave={e => e.currentTarget.style.background = "#F5F3FF"}
                        >✏️ Edit</button>
                        <button
                          onClick={() => setDeleteTarget(r)}
                          style={{
                            flex: 1, padding: "9px 0",
                            background: "#FEF2F2", border: "1.5px solid #FECACA",
                            borderRadius: 9, color: "#DC2626",
                            fontSize: 12, fontWeight: 700, cursor: "pointer",
                            fontFamily: "'DM Sans', sans-serif",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = "#FEE2E2"}
                          onMouseLeave={e => e.currentTarget.style.background = "#FEF2F2"}
                        >🗑 Delete</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Pagination ── */}
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6, marginTop: 32 }}>
              <PagBtn label="← Prev" disabled={page === 1} onClick={() => setPage(p => p - 1)} />
              {[...Array(totalPages)].map((_, i) => (
                <PagBtn key={i} label={i + 1} active={page === i + 1} onClick={() => setPage(i + 1)} />
              ))}
              <PagBtn label="Next →" disabled={page === totalPages} onClick={() => setPage(p => p + 1)} />
            </div>
          )}
        </div>
      </div>

      {editReview && (
        <ReviewModal
          review={editReview}
          onClose={() => setEditReview(null)}
          onSave={handleUpdate}
          onDelete={r => setDeleteTarget(r)}
        />
      )}
      {deleteTarget && (
        <ConfirmModal
          name={deleteTarget.reviewerName}
          onConfirm={() => handleDelete(deleteTarget)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}

function PagBtn({ label, onClick, disabled, active }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        minWidth: 36, height: 36, padding: "0 10px",
        borderRadius: 8, fontSize: 13,
        fontWeight: active ? 800 : 600,
        border: active ? "none" : "1.5px solid #E5E7EB",
        background: active ? "linear-gradient(135deg,#4F46E5,#7C3AED)" : disabled ? "#F9FAFB" : "#fff",
        color: active ? "#fff" : disabled ? "#D1D5DB" : "#6B7280",
        cursor: disabled ? "default" : "pointer",
        boxShadow: active ? "0 4px 12px rgba(79,70,229,0.3)" : "0 1px 3px rgba(0,0,0,0.05)",
        transition: "all 0.15s",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {label}
    </button>
  );
}