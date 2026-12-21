import { useEffect, useRef, useState } from "react";
import { statuses, today } from "./applications";

export default function ApplicationForm({ entry, save, close }) {
  const dialog = useRef(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => { dialog.current.showModal(); }, []);

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError(null);
    try {
      await save(values);
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  }

  function field(name, label, input) {
    return <label>{label}{input}
      {error?.fields?.[name] && <small>{error.fields[name]}</small>}
    </label>;
  }

  return <dialog ref={dialog} aria-labelledby="form-title" onCancel={e => {
    e.preventDefault();
    if (!saving) close();
  }}>
    <form onSubmit={submit}>
      <h2 id="form-title">{entry._id ? "Edit application" : "Add application"}</h2>
      <fieldset disabled={saving}>
        {field("company", "Company", <input name="company" required pattern=".*\S.*" maxLength={150} defaultValue={entry.company} />)}
        {field("role", "Role", <input name="role" required pattern=".*\S.*" maxLength={150} defaultValue={entry.role} />)}
        <div className="pair">
          {field("appliedDate", "Date applied", <input type="date" name="appliedDate" required defaultValue={entry.appliedDate || today()} />)}
          {field("status", "Status", <select name="status" defaultValue={entry.status || "Applied"}>
            {statuses.map(status => <option key={status}>{status}</option>)}
          </select>)}
        </div>
        {field("jobLink", "Job link (optional)", <input type="url" name="jobLink" placeholder="https://" defaultValue={entry.jobLink} />)}
        {field("note", "Note (optional)", <textarea name="note" maxLength={500} rows={3} defaultValue={entry.note} />)}
        {error && <small role="alert">{error.message}</small>}
        <div className="actions">
          <button type="button" onClick={close}>Cancel</button>
          <button className="primary">{saving ? "Saving…" : entry._id ? "Save changes" : "Add application"}</button>
        </div>
      </fieldset>
    </form>
  </dialog>;
}
