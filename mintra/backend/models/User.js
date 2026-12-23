import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const addressSchema = new mongoose.Schema({
  label: { type: String, trim: true, maxlength: 40, default: "Home" },
  fullName: { type: String, trim: true, maxlength: 100 },
  phone: { type: String, trim: true, maxlength: 20 },
  line1: { type: String, required: true, trim: true, maxlength: 160 },
  line2: { type: String, trim: true, maxlength: 160, default: "" },
  city: { type: String, required: true, trim: true, maxlength: 80 },
  state: { type: String, required: true, trim: true, maxlength: 80 },
  postalCode: { type: String, required: true, trim: true, maxlength: 12 },
  country: { type: String, default: "India", trim: true, maxlength: 80 },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["customer", "admin"], default: "customer" },
  emailVerifiedAt: Date,
  emailOtpHash: { type: String, select: false },
  emailOtpExpiresAt: { type: Date, select: false },
  emailOtpRequestedAt: { type: Date, select: false },
  emailOtpAttempts: { type: Number, default: 0, select: false },
  addresses: { type: [addressSchema], default: [] },
  cart: { type: [mongoose.Schema.Types.Mixed], default: [] },
  wishlist: { type: [String], default: [] },
  passwordResetHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
}, { timestamps: true });

userSchema.methods.setPassword = async function setPassword(password) { this.passwordHash = await bcrypt.hash(password, 12); };
userSchema.methods.checkPassword = function checkPassword(password) { return bcrypt.compare(password, this.passwordHash); };
export default mongoose.model("User", userSchema);
