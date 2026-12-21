export async function request(method = "GET", id, values) {
  const path = "/api/applications" + (id ? "/" + id : "");
  const response = await fetch(path, {
    method,
    headers: values ? { "Content-Type": "application/json" } : {},
    body: JSON.stringify(values),
  });
  if (response.status === 204) return;
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(data?.message || "Cannot reach the API. Check the server and try again.");
    error.fields = data?.errors;
    throw error;
  }
  return data;
}
