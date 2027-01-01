import { useEffect, useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/incidents';

const EMPTY_FORM = {
  title: '',
  service: '',
  severity: 'medium',
  status: 'open',
  notes: '',
};

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function fetchIncidents() {
    try {
      setError('');
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`GET /api/incidents failed (${res.status})`);
      const data = await res.json();
      setIncidents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchIncidents();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      setError('');
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`POST failed (${res.status}): ${body}`);
      }
      setForm(EMPTY_FORM);
      await fetchIncidents();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(incident) {
    const nextStatus =
      incident.status.toLowerCase() === 'resolved' ? 'open' : 'resolved';
    try {
      setError('');
      const res = await fetch(`${API_URL}/${incident._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error(`PATCH failed (${res.status})`);
      await fetchIncidents();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      setError('');
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`DELETE failed (${res.status})`);
      setIncidents((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredIncidents =
    filter === 'All'
      ? incidents
      : incidents.filter(
          (item) => item.status.toLowerCase() === filter.toLowerCase()
        );

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Incident Tracker</h1>
          <p className="subtitle">Monitor, log, and resolve service incidents</p>
        </div>
        <span className="count-badge">{incidents.length} Total</span>
      </header>

      <section className="card">
        <h2 className="card-title">Log New Incident</h2>
        <form onSubmit={handleCreate} className="form-grid">
          <input
            name="title"
            placeholder="Incident title (e.g. Checkout 502 error)"
            value={form.title}
            onChange={handleChange}
            required
          />
          <input
            name="service"
            placeholder="Affected service (e.g. payments-api)"
            value={form.service}
            onChange={handleChange}
            required
          />
          <div className="row">
            <select name="severity" value={form.severity} onChange={handleChange}>
              <option value="low">Severity: Low</option>
              <option value="medium">Severity: Medium</option>
              <option value="high">Severity: High</option>
              <option value="critical">Severity: Critical</option>
            </select>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="open">Status: Open</option>
              <option value="investigating">Status: Investigating</option>
              <option value="resolved">Status: Resolved</option>
            </select>
          </div>
          <textarea
            name="notes"
            placeholder="Notes / root cause details..."
            rows={3}
            value={form.notes}
            onChange={handleChange}
          />
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : '+ Create Incident'}
          </button>
        </form>
      </section>

      {error && <div className="error-box">Error: {error}</div>}

      <section className="list-section">
        <div className="list-header">
          <h2>Incidents</h2>
          <div className="filters">
            {['All', 'Open', 'Investigating', 'Resolved'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`filter-btn ${filter === tab ? 'active' : ''}`}
                onClick={() => setFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading incidents...</p>
        ) : filteredIncidents.length === 0 ? (
          <div className="empty-box">No incidents found for this view.</div>
        ) : (
          <div className="incident-list">
            {filteredIncidents.map((incident) => (
              <article key={incident._id} className="incident-card">
                <div className="incident-top">
                  <div>
                    <h3>{incident.title}</h3>
                    <span className="service-tag">{incident.service}</span>
                  </div>
                  <div className="badges">
                    <span className={`badge sev-${incident.severity.toLowerCase()}`}>
                      {incident.severity}
                    </span>
                    <span className={`badge status-${incident.status.toLowerCase()}`}>
                      {incident.status}
                    </span>
                  </div>
                </div>

                {incident.notes && <p className="notes">{incident.notes}</p>}

                <div className="actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleToggleStatus(incident)}
                  >
                    {incident.status.toLowerCase() === 'resolved'
                      ? 'Reopen'
                      : 'Mark Resolved'}
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => handleDelete(incident._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
