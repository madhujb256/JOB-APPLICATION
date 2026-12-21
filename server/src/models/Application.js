import mongoose from "mongoose";
import { isApplicationDate, isJobLink, normalizeJobLink } from "../validation.js";

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: [true, "Company is required"], trim: true },
    role: { type: String, required: [true, "Role is required"], trim: true },
    // Keep the calendar day entered in the form independent of the viewer's time zone.
    appliedDate: {
      type: String,
      required: [true, "Application date is required"],
      validate: [isApplicationDate, "Enter a valid date in YYYY-MM-DD format"],
    },
    status: {
      type: String,
      required: true,
      enum: ["Applied", "Interview", "Offer", "Rejected", "Withdrawn"],
      default: "Applied",
    },
    jobLink: {
      type: String,
      set: normalizeJobLink,
      validate: [isJobLink, "Enter a valid HTTP or HTTPS job link"],
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, "Note cannot exceed 500 characters"],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Application", applicationSchema);
