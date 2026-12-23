import mongoose from "mongoose";

const guestStateSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true, index: true },
  fitProfile: { type: mongoose.Schema.Types.Mixed, default: {} },
  cart: { type: [mongoose.Schema.Types.Mixed], default: [] },
  wishlist: { type: [String], default: [] },
  savedLooks: { type: [mongoose.Schema.Types.Mixed], default: [] },
}, { timestamps: true, minimize: false });

export default mongoose.model("GuestState", guestStateSchema);
