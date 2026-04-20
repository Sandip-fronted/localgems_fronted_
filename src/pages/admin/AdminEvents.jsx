import { useEffect, useState } from "react";

const API_BASE = "http://localhost:5000/api/events";

// ── Status enum: 'active' | 'in_progress' | 'closed'
const STATUS_CONFIG = {
  active:      { label: "Active",      bg: "#ECFDF5", color: "#065F46", dot: "#10B981" },
  in_progress: { label: "In Progress", bg: "#EFF6FF", color: "#1E40AF", dot: "#3B82F6" },
  closed:      { label: "Closed",      bg: "#FEF2F2", color: "#991B1B", dot: "#EF4444" },
};

const getOrganizer = (e) =>
  typeof e.organizer === "object"
    ? e.organizer?.name || e.organizer?.email || "-"
    : e.organizerName || e.organizer || "-";

const defaultForm = {
  title: "",
  skill: "",
  date: "",
  budget: "",
  location: "",
  organizer: "",
  organizerName: "",
  status: "active",   // ← default is now 'active'
  description: "",
};

/* ─── Field wrapper ─── */
const Field = ({ label, children }) => (
  <div style={{ marginBottom: "13px" }}>
    <label style={{
      display: "block", fontSize: "11px", fontWeight: 700,
      color: "#6B7280", marginBottom: "4px",
      textTransform: "uppercase", letterSpacing: "0.06em",
    }}>{label}</label>
    {children}
  </div>
);

const inp = {
  width: "100%", padding: "8px 10px", boxSizing: "border-box",
  border: "1.5px solid #E5E7EB", borderRadius: "7px",
  fontSize: "14px", color: "#111827", outline: "none", background: "#fff",
};

/* ─── Modal ─── */
const Modal = ({ title, onClose, children }) => (
  <div style={{
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)",
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
  }}>
    <div style={{
      background: "#fff", borderRadius: "14px", padding: "26px 26px 22px",
      width: "100%", maxWidth: "460px", maxHeight: "90vh", overflowY: "auto",
      boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#111827" }}>{title}</h3>
        <button onClick={onClose} style={{
          background: "#F3F4F6", border: "none", borderRadius: "6px",
          width: "28px", height: "28px", fontSize: "16px", cursor: "pointer", color: "#6B7280",
        }}>×</button>
      </div>
      {children}
    </div>
  </div>
);

/* ─── Shared Event Form ─── */
const EventForm = ({ data, onChange, onSubmit, onCancel, submitLabel }) => (
  <form onSubmit={onSubmit}>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
      <Field label="Title *">
        <input required style={inp} placeholder="Event title"
          value={data.title} onChange={e => onChange({ ...data, title: e.target.value })} />
      </Field>
      <Field label="Skill *">
        <input required style={inp} placeholder="e.g. React, Design"
          value={data.skill} onChange={e => onChange({ ...data, skill: e.target.value })} />
      </Field>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
      <Field label="Date *">
        <input required type="date" style={inp}
          value={data.date} onChange={e => onChange({ ...data, date: e.target.value })} />
      </Field>
      <Field label="Budget (₹) *">
        <input required type="number" min="0" style={inp} placeholder="e.g. 5000"
          value={data.budget} onChange={e => onChange({ ...data, budget: e.target.value })} />
      </Field>
    </div>

    <Field label="Location *">
      <input required style={inp} placeholder="City or venue"
        value={data.location} onChange={e => onChange({ ...data, location: e.target.value })} />
    </Field>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
      <Field label="Organizer ID * (User ObjectId)">
        <input required style={inp} placeholder="MongoDB _id of user"
          value={data.organizer} onChange={e => onChange({ ...data, organizer: e.target.value })} />
      </Field>
      <Field label="Organizer Name *">
        <input required style={inp} placeholder="Display name"
          value={data.organizerName} onChange={e => onChange({ ...data, organizerName: e.target.value })} />
      </Field>
    </div>

    <Field label="Status">
      <select style={{ ...inp, cursor: "pointer" }}
        value={data.status} onChange={e => onChange({ ...data, status: e.target.value })}>
        <option value="active">Active</option>
        <option value="in_progress">In Progress</option>
        <option value="closed">Closed</option>
      </select>
    </Field>

    <Field label="Description">
      <textarea style={{ ...inp, resize: "vertical", minHeight: "68px" }}
        placeholder="Optional description"
        value={data.description} onChange={e => onChange({ ...data, description: e.target.value })} />
    </Field>

    <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
      <button type="submit" style={{
        flex: 1, background: "#1D4ED8", color: "#fff", padding: "10px 0",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
      }}>{submitLabel}</button>
      <button type="button" onClick={onCancel} style={{
        flex: 1, background: "#F3F4F6", color: "#374151", padding: "10px 0",
        border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer",
      }}>Cancel</button>
    </div>
  </form>
);

/* ══════════════════════════════════════════════════════ */
export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [editEvent, setEditEvent] = useState(null);
  const [showPost, setShowPost] = useState(false);
  const [newEvent, setNewEvent] = useState(defaultForm);
  const [page, setPage] = useState(1);
  const limit = 5;

  const loadEvents = async () => {
    try {
      const res = await fetch(API_BASE);
      const data = await res.json();
      setEvents(data.data || data || []);
    } catch (err) {
      console.error("Failed to load events:", err);
    }
  };
  useEffect(() => { loadEvents(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    loadEvents();
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/${editEvent._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editEvent.title,
          skill: editEvent.skill,
          date: editEvent.date,
          budget: Number(editEvent.budget),
          location: editEvent.location,
          organizer: editEvent.organizer?._id || editEvent.organizer,
          organizerName: editEvent.organizerName,
          status: editEvent.status,
          description: editEvent.description,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `HTTP ${res.status}`);
      }
      setEditEvent(null);
      loadEvents();
    } catch (err) {
      alert("Update failed: " + err.message);
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: newEvent.title,
        skill: newEvent.skill,
        date: newEvent.date,
        budget: Number(newEvent.budget),
        location: newEvent.location,
        organizer: newEvent.organizer,
        organizerName: newEvent.organizerName,
        status: newEvent.status,
        description: newEvent.description,
      };
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || JSON.stringify(errData));
      }
      setNewEvent(defaultForm);
      setShowPost(false);
      loadEvents();
    } catch (err) {
      alert("Failed to create event:\n" + err.message);
    }
  };

  const paginated  = events.slice((page - 1) * limit, page * limit);
  const totalPages = Math.max(1, Math.ceil(events.length / limit));

  return (
    <div style={{ padding: "28px", fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#F9FAFB", minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "22px" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#111827" }}>Admin Events</h2>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#9CA3AF" }}>
            {events.length} event{events.length !== 1 ? "s" : ""} registered
            {" · "}
            <span style={{ color: "#065F46", fontWeight: 600 }}>
              {events.filter(ev => ev.status === "active").length} active
            </span>
          </p>
        </div>
        <button onClick={() => setShowPost(true)} style={{
          background: "#1D4ED8", color: "#fff", padding: "9px 18px",
          border: "none", borderRadius: "8px", fontWeight: 600,
          fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px",
        }}>
          <span style={{ fontSize: "17px", lineHeight: 1 }}>+</span> Post Event
        </button>
      </div>

      {/* Table Card */}
      <div style={{ background: "#fff", borderRadius: "12px", overflow: "hidden", border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #E5E7EB" }}>
              {["#", "Title", "Skill", "Organizer", "Location", "Budget", "Date", "Status", "Actions"].map(h => (
                <th key={h} style={{
                  padding: "11px 14px", textAlign: "left", fontSize: "11px",
                  fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase",
                  letterSpacing: "0.07em", whiteSpace: "nowrap",
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: "48px", textAlign: "center", color: "#9CA3AF", fontSize: "14px" }}>
                  No events yet. Click <strong>+ Post Event</strong> to add one.
                </td>
              </tr>
            ) : paginated.map((ev, idx) => {
              const cfg = STATUS_CONFIG[ev.status] || { label: ev.status, bg: "#F3F4F6", color: "#374151", dot: "#9CA3AF" };
              const rowNum = (page - 1) * limit + idx + 1;
              return (
                <tr key={ev._id}
                  style={{ borderBottom: "1px solid #F3F4F6", transition: "background 0.12s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "12px 14px", fontSize: "13px", color: "#D1D5DB" }}>{rowNum}</td>
                  <td style={{ padding: "12px 14px", fontWeight: 600, fontSize: "14px", color: "#111827", whiteSpace: "nowrap" }}>{ev.title}</td>
                  <td style={{ padding: "12px 14px", fontSize: "13px", color: "#6B7280" }}>
                    <span style={{ background: "#F3F4F6", padding: "2px 8px", borderRadius: "4px", fontSize: "12px", fontWeight: 500 }}>
                      {ev.skill}
                    </span>
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                      <div style={{
                        width: "27px", height: "27px", borderRadius: "50%",
                        background: "#EFF6FF", color: "#1D4ED8",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "11px", fontWeight: 700, flexShrink: 0,
                      }}>
                        {getOrganizer(ev).charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontSize: "13px", color: "#374151" }}>{getOrganizer(ev)}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: "13px", color: "#6B7280" }}>{ev.location}</td>
                  <td style={{ padding: "12px 14px", fontSize: "13px", color: "#374151", whiteSpace: "nowrap" }}>
                    ₹{Number(ev.budget).toLocaleString("en-IN")}
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: "13px", color: "#6B7280", whiteSpace: "nowrap" }}>
                    {ev.date ? new Date(ev.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: "5px",
                      background: cfg.bg, color: cfg.color,
                      padding: "3px 9px", borderRadius: "20px", fontSize: "12px", fontWeight: 600,
                    }}>
                      <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: cfg.dot, flexShrink: 0 }} />
                      {cfg.label}
                    </span>
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        onClick={() => setEditEvent({
                          ...ev,
                          organizer: ev.organizer?._id || ev.organizer || "",
                          organizerName: ev.organizerName || getOrganizer(ev),
                          date: ev.date ? ev.date.slice(0, 10) : "",
                          budget: ev.budget?.toString() || "",
                        })}
                        style={{ padding: "5px 12px", fontSize: "12px", fontWeight: 600, border: "1.5px solid #D1D5DB", borderRadius: "6px", background: "#fff", color: "#374151", cursor: "pointer" }}
                      >Edit</button>
                      <button
                        onClick={() => handleDelete(ev._id)}
                        style={{ padding: "5px 12px", fontSize: "12px", fontWeight: 600, border: "1.5px solid #FECACA", borderRadius: "6px", background: "#FEF2F2", color: "#DC2626", cursor: "pointer" }}
                      >Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Pagination */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderTop: "1px solid #F3F4F6", background: "#FAFAFA" }}>
          <span style={{ fontSize: "13px", color: "#9CA3AF" }}>
            {events.length === 0 ? "No results" : `Showing ${(page - 1) * limit + 1}–${Math.min(page * limit, events.length)} of ${events.length}`}
          </span>
          <div style={{ display: "flex", gap: "4px" }}>
            <button disabled={page === 1} onClick={() => setPage(page - 1)} style={{ padding: "5px 11px", fontSize: "13px", borderRadius: "6px", border: "1.5px solid #E5E7EB", background: page === 1 ? "#F9FAFB" : "#fff", color: page === 1 ? "#D1D5DB" : "#374151", cursor: page === 1 ? "default" : "pointer" }}>← Prev</button>
            {[...Array(totalPages)].map((_, i) => (
              <button key={i} onClick={() => setPage(i + 1)} style={{ width: "32px", height: "32px", borderRadius: "6px", fontSize: "13px", fontWeight: page === i + 1 ? 700 : 400, border: page === i + 1 ? "none" : "1.5px solid #E5E7EB", background: page === i + 1 ? "#1D4ED8" : "#fff", color: page === i + 1 ? "#fff" : "#374151", cursor: "pointer" }}>{i + 1}</button>
            ))}
            <button disabled={page === totalPages} onClick={() => setPage(page + 1)} style={{ padding: "5px 11px", fontSize: "13px", borderRadius: "6px", border: "1.5px solid #E5E7EB", background: page === totalPages ? "#F9FAFB" : "#fff", color: page === totalPages ? "#D1D5DB" : "#374151", cursor: page === totalPages ? "default" : "pointer" }}>Next →</button>
          </div>
        </div>
      </div>

      {/* Post Modal */}
      {showPost && (
        <Modal title="Post New Event" onClose={() => { setShowPost(false); setNewEvent(defaultForm); }}>
          <EventForm data={newEvent} onChange={setNewEvent} onSubmit={handlePost}
            onCancel={() => { setShowPost(false); setNewEvent(defaultForm); }} submitLabel="Post Event" />
        </Modal>
      )}

      {/* Edit Modal */}
      {editEvent && (
        <Modal title="Edit Event" onClose={() => setEditEvent(null)}>
          <EventForm data={editEvent} onChange={setEditEvent} onSubmit={handleUpdate}
            onCancel={() => setEditEvent(null)} submitLabel="Update Event" />
        </Modal>
      )}
    </div>
  );
}