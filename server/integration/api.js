import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import app from "../src/app.js";
import Application from "../src/models/Application.js";

test("create, search, edit and delete applications in local MongoDB", async t => {
  const dbName = "job_tracker_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + dbName, { serverSelectionTimeoutMS: 5000 });
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    try {
      if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  });
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  async function request(method, suffix, status, body) {
    const response = await fetch(base + "applications" + suffix, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = response.status === 204 ? null : await response.json();
    assert.equal(response.status, status, JSON.stringify(result));
    return result;
  }

  assert.equal((await fetch(base + "health")).status, 200);
  const sample = { company: "Example", role: "C++ intern", appliedDate: "2026-01-12" };
  const first = await request("POST", "", 201, sample);
  assert.equal(first.status, "Applied");
  const second = await request("POST", "", 201, { ...sample, role: "Designer" });
  assert.equal(await Application.countDocuments(), 2);
  await request("POST", "", 400, { ...sample, company: " " });
  await request("PATCH", "/bad-id", 400, { status: "Offer" });
  await request("PATCH", "/" + first._id, 400, { status: "Invalid" });
  await request("PATCH", "/" + first._id, 200, { status: "Interview" });
  const results = await request("GET", "?search=c%2B%2B&status=Interview", 200);
  assert.deepEqual(results.map(item => item._id), [first._id]);
  assert.equal((await request("GET", "?search=EXAMPLE", 200)).length, 2);
  assert.equal((await Application.findById(second._id)).status, "Applied");
  await request("DELETE", "/" + first._id, 204);
  assert.equal(await Application.findById(first._id), null);
  await request("DELETE", "/" + first._id, 404);
  await request("PATCH", "/" + first._id, 404, { role: "Developer" });
  assert.equal(await Application.countDocuments(), 1);
});
