export default function ApplicationTable({ rows, edit, remove, busy }) {
  return <table>
    <thead><tr>
      <th>Company</th><th>Role</th><th>Date applied</th><th>Status</th><th>Actions</th>
    </tr></thead>
    <tbody>{rows.map(row => <tr key={row._id}>
      <td><strong>{row.company}</strong>
        {row.jobLink && <a href={row.jobLink} target="_blank" rel="noreferrer">Job link ↗</a>}
      </td>
      <td>{row.role}
        {row.note && <details><summary>Note</summary><p>{row.note}</p></details>}
      </td>
      <td><time dateTime={row.appliedDate}>{new Date(row.appliedDate).toLocaleDateString("en-GB",
        { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</time></td>
      <td><span className={"badge " + row.status}><i />{row.status}</span></td>
      <td><div className="actions">
        <button disabled={busy} onClick={() => edit(row)}>Edit</button>
        <button disabled={busy} className="danger" onClick={() => remove(row)}>Delete</button>
      </div></td>
    </tr>)}</tbody>
  </table>;
}
