import { test } from "node:test";
import assert from "node:assert/strict";
import { countApplications, filterApplications } from "./src/applications.js";
import { request } from "./src/api.js";

const rows = [
  { company: "Example", role: "C++ Developer", status: "Applied" },
  { company: "Example", role: "Web Developer", status: "Interview" },
];

test("combines role or company search with status", () => {
  assert.deepEqual(filterApplications(rows, "  DEVELOPER ", "Interview"), [rows[1]]);
  assert.deepEqual(filterApplications(rows, "example", ""), rows);
  assert.deepEqual(filterApplications(rows, "C++", ""), [rows[0]]);
  assert.deepEqual(filterApplications(rows, "Example", "Offer"), []);
});

test("filtering preserves totals and zero counts", () => {
  filterApplications(rows, "Web", "");
  assert.deepEqual(countApplications(rows), {
    Total: 2, Applied: 1, Interview: 1, Offer: 0, Rejected: 0, Withdrawn: 0,
  });
});

test("delete accepts an empty response", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 204 }));
  assert.equal(await request("DELETE", "123"), undefined);
});

test("validation errors preserve the field message", async t => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ message: "Invalid", errors: { role: "Role is required" } }, { status: 400 }));
  await assert.rejects(request("POST", null, {}), error => error.fields.role === "Role is required");
});
