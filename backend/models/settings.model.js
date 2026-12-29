import mongoose from "mongoose";

// Single document with a fixed _id, so there is only ever one set of settings.
const settingsSchema = new mongoose.Schema({
  _id: { type: String, default: "global" },
  maintenanceMode: { type: Boolean, default: false },
  allowNewRegistrations: { type: Boolean, default: true },
  requireEmailVerification: { type: Boolean, default: false },
  maxProjectsPerUser: { type: Number, default: 10 },
  systemEmail: { type: String, default: "admin@projectly.app" },
});

export const Settings = mongoose.model("Settings", settingsSchema);

export const getSettings = async () => (await Settings.findById("global")) || new Settings();
