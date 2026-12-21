import mongoose from "mongoose";

try {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/job_tracker", {
    serverSelectionTimeoutMS: 5000,
  });
  await mongoose.connection.db.command({ ping: 1 });
  console.log("MongoDB connection OK");
} catch (error) {
  console.error("MongoDB connection failed:", error.name);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
