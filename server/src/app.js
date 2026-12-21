import express from "express";
import mongoose from "mongoose";
import Application from "./models/Application.js";

const app = express();
const fields = ["company", "role", "appliedDate", "status", "jobLink", "note"];
const statuses = Application.schema.path("status").enumValues;
const path = "/api/applications";

app.use(express.json({ limit: "32kb" }));

function validateBody(req, res, next) {
  const body = req.body;
  if (!body || Array.isArray(body) || !Object.keys(body).length) {
    return res.status(400).json({ message: "Provide application fields as a JSON object." });
  }
  for (const [key, value] of Object.entries(body)) {
    if (!fields.includes(key) || typeof value !== "string") {
      return res.status(400).json({ message: "Unknown field or invalid value: " + key });
    }
  }
  next();
}

app.get("/api/health", (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "database unavailable" });
});

app.get(path, async (req, res) => {
  const { search = "", status = "" } = req.query;
  if (typeof search !== "string" || search.length > 200 ||
      typeof status !== "string" || (status && !statuses.includes(status))) {
    return res.status(400).json({ message: "Invalid search or status filter." });
  }
  const query = {};
  if (status) query.status = status;
  if (search.trim()) {
    const pattern = new RegExp(RegExp.escape(search.trim()), "i");
    query.$or = [{ company: pattern }, { role: pattern }];
  }
  res.json(await Application.find(query).sort({ appliedDate: -1, createdAt: -1 }));
});

app.post(path, validateBody, async (req, res) => {
  const entry = await Application.create(req.body);
  res.status(201).json(entry);
});

app.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: "Invalid application ID." });
  }
  next();
});

app.patch(path + "/:id", validateBody, async (req, res) => {
  const entry = await Application.findById(req.params.id);
  if (!entry) return res.status(404).json({ message: "Application not found." });
  entry.set(req.body);
  await entry.save();
  res.json(entry);
});

app.delete(path + "/:id", async (req, res) => {
  const entry = await Application.findByIdAndDelete(req.params.id);
  if (!entry) return res.status(404).json({ message: "Application not found." });
  res.status(204).end();
});

app.use((req, res) => res.status(404).json({ message: "Route not found." }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof mongoose.Error.ValidationError) {
    const errors = {};
    for (const [field, detail] of Object.entries(error.errors)) errors[field] = detail.message;
    return res.status(400).json({ message: "Invalid application data.", errors });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: "Check the request format and size." });
  }
  console.error(error.name);
  res.status(500).json({ message: "The request failed. Please try again." });
});

export default app;
