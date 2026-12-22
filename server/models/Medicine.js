const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema({
  medicineName: { type: String, required: true, trim: true },
  dosage: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  notes: { type: String, trim: true, default: "" },
  status: { type: String, enum: ["Pending", "Taken"], default: "Pending" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

module.exports = mongoose.model("Medicine", medicineSchema);
