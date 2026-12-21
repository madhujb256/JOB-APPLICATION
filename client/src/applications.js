export const statuses = ["Applied", "Interview", "Offer", "Rejected", "Withdrawn"];

export function filterApplications(rows, search, status) {
  const term = search.trim().toLowerCase();
  return rows.filter(row =>
    (!status || row.status === status) &&
    [row.company, row.role].some(value => value.toLowerCase().includes(term))
  );
}

export function countApplications(rows) {
  const counts = { Total: rows.length };
  for (const status of statuses) counts[status] = rows.filter(row => row.status === status).length;
  return counts;
}

export function today() {
  const date = new Date();
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")].join("-");
}
