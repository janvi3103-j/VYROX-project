import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({ line1: { type: String, required: true, trim: true, maxlength: 160 }, line2: { type: String, trim: true, maxlength: 160, default: "" }, city: { type: String, required: true, trim: true, maxlength: 80 }, state: { type: String, required: true, trim: true, maxlength: 80 }, postalCode: { type: String, required: true, trim: true, maxlength: 12 }, country: { type: String, trim: true, default: "India", maxlength: 80 } }, { _id: false });
const customerSchema = new mongoose.Schema({ name: { type: String, required: true, trim: true, maxlength: 100 }, email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 }, phone: { type: String, required: true, trim: true, maxlength: 20 }, address: { type: addressSchema, required: true } }, { _id: false });
const orderItemSchema = new mongoose.Schema({ productId: String, name: String, size: String, colorway: String, quantity: Number, unitPrice: Number }, { _id: false });
const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true }, sessionId: { type: String, required: true, index: true }, userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  customer: { type: customerSchema, required: true }, items: [orderItemSchema], subtotal: { type: Number, required: true }, discount: { type: Number, default: 0 }, total: { type: Number, required: true },
  status: { type: String, enum: ["placed", "processing", "shipped", "delivered", "cancelled"], default: "placed", index: true },
  deliveredAt: Date,
  paymentMethod: { type: String, enum: ["cod", "online"], default: "cod" }, paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
}, { timestamps: true });
export default mongoose.model("Order", orderSchema);
