import test from "node:test";
import assert from "node:assert/strict";
import Application from "../src/models/Application.js";

const sample = { company: " Example ", role: " Developer ", appliedDate: "2026-01-20" };

test("trims names and defaults to Applied", async () => {
  const entry = new Application(sample);
  await entry.validate();
  assert.equal(entry.company, "Example");
  assert.equal(entry.role, "Developer");
  assert.equal(entry.status, "Applied");
});

for (const [field, value] of [
  ["company", "  "], ["role", " "], ["appliedDate", undefined],
  ["appliedDate", "2026-02-30"], ["status", "Unknown"], ["status", null],
  ["jobLink", "javascript:alert(1)"], ["note", "a".repeat(501)],
]) {
  test(`rejects invalid ${field} (${String(value).slice(0, 20)})`, async () => {
    const entry = new Application({ ...sample, [field]: value });
    await assert.rejects(entry.validate(), error => Boolean(error.errors?.[field]));
  });
}

test("clearing an existing job link removes the field", async () => {
  const entry = new Application({ ...sample, jobLink: " https://example.org/jobs " });
  assert.equal(entry.jobLink, "https://example.org/jobs");
  entry.jobLink = "  ";
  await entry.validate();
  assert.equal(Object.hasOwn(entry.toObject(), "jobLink"), false);
});
