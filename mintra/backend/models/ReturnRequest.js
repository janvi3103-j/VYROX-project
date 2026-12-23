import mongoose from "mongoose";
const returnRequestSchema = new mongoose.Schema({
  requestNumber: { type: String, required: true, unique: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
  orderNumber: { type: String, required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  customerName: { type: String, required: true }, customerEmail: { type: String, required: true, lowercase: true },
  reason: { type: String, enum: ["wrong-size", "damaged", "not-as-described", "changed-mind", "other"], required: true },
  details: { type: String, trim: true, maxlength: 1000, default: "" },
  status: { type: String, enum: ["requested", "approved", "rejected", "item-received", "refund-processed"], default: "requested", index: true },
  adminNote: { type: String, trim: true, maxlength: 1000, default: "" },
}, { timestamps: true });
returnRequestSchema.index({ order: 1, userId: 1 }, { unique: true });
export default mongoose.model("ReturnRequest", returnRequestSchema);
