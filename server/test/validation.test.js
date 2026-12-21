import test from "node:test";
import assert from "node:assert/strict";
import { isApplicationDate, isJobLink, normalizeJobLink } from "../src/validation.js";

test("accepts real calendar days, including leap days", () => {
  assert.ok(isApplicationDate("2024-02-29"));
  for (const date of ["2025-02-29", "2026-02-30", "2026-13-01", "2026-1-1", "", null]) {
    assert.equal(isApplicationDate(date), false);
  }
});

test("accepts optional HTTP and HTTPS links only", () => {
  for (const link of ["", undefined, "https://example.com/jobs/1", "http://example.org"]) {
    assert.ok(isJobLink(link));
  }
  for (const link of ["javascript:alert(1)", "ftp://example.com", "bad link", "https://"]) {
    assert.equal(isJobLink(link), false);
  }
});

test("omits blank links and trims pasted links", () => {
  for (const value of ["", "   ", null, undefined]) {
    assert.equal(normalizeJobLink(value), undefined);
  }
  assert.equal(normalizeJobLink(" https://example.org/job "), "https://example.org/job");
});

test("requires both slashes after the protocol", () => {
  assert.equal(isJobLink("https:example.com"), false);
});
