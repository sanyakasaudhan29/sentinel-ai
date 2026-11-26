import { useEffect, useMemo, useState } from "react";
 import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";
import { divIcon } from "leaflet";

const API = "http://127.0.0.1:8000";


function getMarkerIcon(severity) {
  const colors = {
    Critical: "#ef4444",
    High: "#f59e0b",
    Medium: "#3b82f6",
    Low: "#22c55e",
  };

  const color = colors[severity] || "#94a3b8";

  return divIcon({
    className: "custom-incident-marker",
    html: `<div style="
      width: 20px;
      height: 20px;
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });
}
function MapAutoFit({ incidents }) {
  const map = useMap();

  useEffect(() => {
    const locations = incidents
      .filter(i =>
        i.latitude != null &&
        i.longitude != null &&
        Number.isFinite(Number(i.latitude)) &&
        Number.isFinite(Number(i.longitude))
      )
      .map(i => [
        Number(i.latitude),
        Number(i.longitude)
      ]);

    if (locations.length === 0) return;

    if (locations.length === 1) {
  map.setView(locations[0], 15, { animate: true });
} else {
  map.fitBounds(locations, {
    padding: [60, 60],
    maxZoom: 16,
    animate: true
  });
}
  }, [incidents, map]);

  return null;
}
function App() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState("All");
  const [mapFilter, setMapFilter] = useState("All");

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    category: "Unknown",
    latitude: "",
    longitude: "",
  });

  async function loadIncidents() {
    try {
      setError("");
      const response = await fetch(`${API}/incidents`);
      if (!response.ok) throw new Error("Could not load incidents");
      const data = await response.json();
      setIncidents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Unable to connect to Sentinel AI backend. Check that FastAPI is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIncidents();
    const timer = setInterval(loadIncidents, 10000);
    return () => clearInterval(timer);
  }, []);

  const stats = useMemo(() => ({
    total: incidents.length,
    critical: incidents.filter(i => i.severity === "Critical").length,
    high: incidents.filter(i => i.severity === "High").length,
    pending: incidents.filter(i => i.status === "Pending Review").length,
    resolved: incidents.filter(i => i.status === "Resolved").length,
  }), [incidents]);

const mapIncidents = incidents.filter(incident => {
  if (mapFilter === "Critical + High") {
    return ["Critical", "High"].includes(incident.severity);
  }

  if (mapFilter === "Pending Review") {
    return incident.status === "Pending Review";
  }

  if (mapFilter === "Verified") {
    return incident.status === "Verified";
  }

  return true;
});


  const filtered = useMemo(() => {
    return [...incidents]
      .filter(i => filter === "All" || i.severity === filter)
      .sort((a, b) => (b.priority_score || 0) - (a.priority_score || 0));
  }, [incidents, filter]);

  async function submitIncident(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        latitude: form.latitude === "" ? null : Number(form.latitude),
        longitude: form.longitude === "" ? null : Number(form.longitude),
      };

      const response = await fetch(`${API}/incidents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message);
      }

      const result = await response.json();
      setShowForm(false);
      setForm({
        title: "",
        description: "",
        location: "",
        category: "Unknown",
        latitude: "",
        longitude: "",
      });
      await loadIncidents();
      setSelected(result);
      alert("Incident submitted successfully!");
    } catch (err) {
      alert("Could not submit incident: " + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(id, status) {
    try {
      const response = await fetch(`${API}/incidents/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error("Status update failed");

      await loadIncidents();
      setSelected(prev => prev?.id === id ? { ...prev, status } : prev);
    } catch (err) {
      alert(err.message);
    }
  }

  function severityClass(severity) {
    return (severity || "Medium").toLowerCase();
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>Sentinel<span>AI</span></h2>
            <small>INCIDENT INTELLIGENCE</small>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <a className="nav-item active">▦ <span>Dashboard</span></a>
        <a className="nav-item" href="#incidents">◉ <span>Incidents</span></a>
        <a className="nav-item" href="#intelligence">✧ <span>Intelligence</span></a>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="online-dot"></div>
            <div>
              <strong>System operational</strong>
              <small>Monitoring active</small>
            </div>
          </div>
          <div className="sidebar-footer">SENTINEL AI · PROTOTYPE 1.0</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Overview</div>
            <h1>Incident Dashboard</h1>
            <p>Monitor, analyze and manage incoming incident reports.</p>
          </div>
          <div className="top-actions">
            <div className="live-indicator"><span></span> LIVE MONITORING</div>
            <button className="primary-btn" onClick={() => setShowForm(true)}>
              + Report Incident
            </button>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="stats-grid">
          <StatCard label="Total Incidents" value={stats.total} icon="◉" color="blue" />
          <StatCard label="Critical Incidents" value={stats.critical} icon="⚠" color="red" />
          <StatCard label="High Priority" value={stats.high} icon="↑" color="orange" />
          <StatCard label="Pending Review" value={stats.pending} icon="◷" color="purple" />
        </section>

        <section className="content-grid">
          <div className="panel incidents-panel" id="incidents">
            <div className="panel-heading">
              <div>
                <h2>Incident Priority Queue</h2>
                <p>Reports ranked by calculated priority score</p>
              </div>
              <button className="refresh-btn" onClick={loadIncidents}>↻ Refresh</button>
            </div>

            <div className="filter-row">
              {["All", "Critical", "High", "Medium", "Low"].map(item => (
                <button
                  key={item}
                  className={`filter-btn ${filter === item ? "chosen" : ""}`}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="empty-state">Loading incident intelligence...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">No incidents found in this category.</div>
            ) : (
              <div className="incident-list">
                {filtered.map(incident => (
                  <div
                    className={`incident-row ${selected?.id === incident.id ? "selected-row" : ""}`}
                    key={incident.id}
                    onClick={() => setSelected(incident)}
                  >
                    <div className={`incident-symbol ${severityClass(incident.severity)}`}>
                      {incident.category === "Flood" ? "≋" :
                       incident.category === "Fire" ? "♨" :
                       incident.category === "Accident" ? "⚡" : "!"}
                    </div>
                    <div className="incident-info">
                      <strong>{incident.title}</strong>
                      <span>{incident.location} · #{incident.id}</span>
                      <small>{incident.description}</small>
                    </div>
                    <div className="incident-meta">
                      <span className={`severity ${severityClass(incident.severity)}`}>
                        {incident.severity}
                      </span>
                      <strong>{incident.priority_score}/100</strong>
                      <small>{incident.status}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="right-column">
            <div className="panel intelligence-panel" id="intelligence">
              <div className="panel-heading">
                <div>
                  <h2>Intelligence Overview</h2>
                  <p>Current incident distribution</p>
                </div>
                <span className="sparkle">✧</span>
              </div>

              <div className="distribution">
                {["Critical", "High", "Medium", "Low"].map(level => {
                  const count = incidents.filter(i => i.severity === level).length;
                  const percentage = stats.total ? (count / stats.total) * 100 : 0;
                  return (
                    <div className="distribution-item" key={level}>
                      <div className="distribution-label">
                        <span>{level}</span><strong>{count}</strong>
                      </div>
                      <div className="progress-track">
                        <div className={`progress-fill ${severityClass(level)}`} style={{ width: `${percentage}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="intelligence-note">
                <span>✧</span>
                <div>
                  <strong>Rule-based analysis engine</strong>
                  <p>Incident descriptions are analyzed using keyword-based classification and priority scoring.</p>
                </div>
              </div>
            </div>

            <div className="panel resolution-panel">
              <h2>Resolution Summary</h2>
              <div className="resolution-number">{stats.resolved}</div>
              <p>Incidents marked as resolved</p>
              <div className="resolution-line">
                <span>Awaiting review</span>
                <strong>{stats.pending}</strong>
              </div>
            </div>
          </div>
        </section>

        {selected && (
          <section className="panel detail-panel">
            <div className="panel-heading">
              <div>
                <h2>Incident Details · #{selected.id}</h2>
                <p>Review the report and update its status</p>
              </div>
              <button className="close-btn" onClick={() => setSelected(null)}>×</button>
            </div>
            <h3>{selected.title}</h3>
            <p className="detail-description">{selected.description}</p>
            <div className="detail-facts">
              <span>Category: <strong>{selected.category}</strong></span>
              <span>Location: <strong>{selected.location}</strong></span>
              <span>Severity: <strong>{selected.severity}</strong></span>
              <span>Priority: <strong>{selected.priority_score}/100</strong></span>
            </div>
            <div className="status-actions">
              <span>Update status:</span>
              {["Pending Review", "Verified", "In Progress", "Resolved"].map(status => (
                <button
                  key={status}
                  className={`status-btn ${selected.status === status ? "status-active" : ""}`}
                  onClick={() => updateStatus(selected.id, status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </section>
        )}

        
<section className="panel map-panel">
  <div className="panel-heading">
    <div>
      <h2>Live Incident Map</h2>
      <p>Geographical view of reported incidents</p>
    </div>
  </div>

<div className="map-filter-row">
  {["All", "Critical + High", "Pending Review", "Verified"].map(item => (
    <button
      key={item}
      className={`map-filter-btn ${mapFilter === item ? "active" : ""}`}
      onClick={() => setMapFilter(item)}
    >
      {item}
    </button>
  ))}
</div>

  <MapContainer
    center={[30.9, 75.85]}
    zoom={11}
    style={{ height: "400px", width: "100%", borderRadius: "12px" }}
  >
    <MapAutoFit incidents={mapIncidents} />

    <TileLayer
      attribution='&copy; OpenStreetMap contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />

    {mapIncidents
      .filter(i => i.latitude != null && i.longitude != null)
      .map(incident => (
       <Marker
  key={incident.id}
  position={[
    Number(incident.latitude),
    Number(incident.longitude)
  ]}
  icon={getMarkerIcon(incident.severity)}
> 
          <Popup>
            <strong>{incident.title}</strong>
            <br />
            Category: {incident.category}
            <br />
            Severity: {incident.severity}
            <br />
            Priority: {incident.priority_score}/100
            <br />
            Status: {incident.status}
          </Popup>
        </Marker>
      ))}
  </MapContainer>

<div className="map-legend">
  <strong>Severity Legend</strong>
  <span>🔴 Critical</span>
  <span>🟠 High</span>
  <span>🔵 Medium</span>
  <span>🟢 Low</span>
</div>

</section>

        <footer className="page-footer">
          SENTINEL AI · HUMAN-IN-THE-LOOP INCIDENT INTELLIGENCE
          <span>Prototype · Decision support only</span>
        </footer>
      </main>

      {showForm && (
        <div className="modal-backdrop">
          <form className="report-modal" onSubmit={submitIncident}>
            <div className="panel-heading">
              <div>
                <h2>Submit Incident Report</h2>
                <p>Enter the available incident information</p>
              </div>
              <button type="button" className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>

            <label>Incident title</label>
            <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Severe Flood Emergency" />

            <label>Description</label>
            <textarea required rows="4" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe what happened, its impact and any urgent needs..." />

            <label>Location</label>
            <input required value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Enter incident location" />

            <label>Category</label>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
              <option>Unknown</option>
              <option>Flood</option>
              <option>Fire</option>
              <option>Accident</option>
              <option>Medical Emergency</option>
              <option>Infrastructure</option>
            </select>

            <div className="coordinate-fields">
              <div>
                <label>Latitude (optional)</label>
                <input type="number" step="any" value={form.latitude} onChange={e => setForm({...form, latitude: e.target.value})} placeholder="e.g. 30.9" />
              </div>
              <div>
                <label>Longitude (optional)</label>
                <input type="number" step="any" value={form.longitude} onChange={e => setForm({...form, longitude: e.target.value})} placeholder="e.g. 75.8" />
              </div>
            </div>

            <button className="primary-btn submit-btn" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Incident"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

export default App;
