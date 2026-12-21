import mongoose from "mongoose";
import app from "./app.js";

const port = Number(process.env.PORT || 5000);
const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/job_tracker";

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  app.listen(port, "127.0.0.1", () => {
    console.log("Job Tracker API running at http://127.0.0.1:" + port);
  }).on("error", async error => {
    console.error("Cannot start the API:", error.code);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
} catch (error) {
  console.error("Check MongoDB and MONGODB_URI:", error.name);
  process.exitCode = 1;
}
