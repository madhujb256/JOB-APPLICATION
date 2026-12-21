import { useEffect, useState } from "react";
import { request } from "./api";
import { statuses, countApplications, filterApplications } from "./applications";
import ApplicationForm from "./ApplicationForm";
import ApplicationTable from "./ApplicationTable";

export default function App() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setRows(await request());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  function clearFilters() {
    setSearch("");
    setStatus("");
  }

  async function save(values) {
    const id = editing._id;
    const saved = await request(id ? "PATCH" : "POST", id, values);
    const updated = [saved, ...rows.filter(row => row._id !== id)];
    updated.sort((a, b) => b.appliedDate.localeCompare(a.appliedDate) ||
      b.createdAt.localeCompare(a.createdAt));
    setRows(updated);
    if (!filterApplications([saved], search, status).length) clearFilters();
    setEditing(null);
    setNotice(id ? "Application updated" : "Application added");
  }

  async function remove(row) {
    if (!window.confirm("Delete the application for " + row.role + " at " + row.company + "?")) return;
    setDeleting(true);
    try {
      await request("DELETE", row._id);
      setRows(rows.filter(item => item._id !== row._id));
      setNotice("Application deleted");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  const filtered = filterApplications(rows, search, status);
  const busy = deleting || loading || Boolean(error);

  return <>
    <header><div className="wrap bar">
      <strong className="brand"><span className="logo">✓</span>Job Tracker</strong>
      <span>{new Date().toLocaleDateString("en-GB", {weekday:"long", day:"numeric", month:"long", year:"numeric"})}</span>
    </div></header>
    <main className="wrap">
      <div className="bar heading">
        <h1>Applications</h1>
        <button className="primary" disabled={busy} onClick={() => setEditing({})}>＋ Add application</button>
      </div>
      <section className="stats" aria-label="Application totals">
        {Object.entries(countApplications(rows)).map(([label, count]) => {
          const value = label === "Total" ? "" : label;
          return <button key={label} className={label} aria-pressed={status === value}
            onClick={() => setStatus(status === value ? "" : value)}>
            <span><i />{label}</span><strong>{loading || error ? "–" : count}</strong>
          </button>;
        })}
      </section>
      <section className="panel" aria-label="Application list">
        <div className="filters">
          <input type="search" placeholder="Search by company or role" aria-label="Search by company or role"
            value={search} onChange={e => setSearch(e.target.value)} />
          <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
          {(search || status) && <button onClick={clearFilters}>Clear filters</button>}
        </div>
        {loading ? <p className="empty" role="status">Loading applications…</p>
          : error ? <div className="empty" role="alert"><p>{error}</p><button onClick={load}>Retry</button></div>
          : filtered.length ? <ApplicationTable rows={filtered} edit={setEditing} remove={remove} busy={busy} />
          : <div className="empty">
              <div className="paper" aria-hidden="true"><i /><i /><i /></div>
              <h2>{rows.length ? "No matching applications" : "No applications yet"}</h2>
              <p>{rows.length ? "Try another company, role or status." : "Add your first application to start tracking it here."}</p>
            </div>}
      </section>
      {notice && <div className="notice" role="status">{notice}</div>}
      {editing && <ApplicationForm entry={editing} save={save} close={() => setEditing(null)} />}
    </main>
  </>;
}
