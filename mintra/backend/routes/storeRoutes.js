import { Router } from "express";
import GuestState from "../models/GuestState.js";
import Order from "../models/Order.js";
import ReturnRequest from "../models/ReturnRequest.js";
import Product from "../models/Product.js";
import NewsletterSubscriber from "../models/NewsletterSubscriber.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";

const router = Router();
const session = (req, res, next) => { const value = req.get("x-session-id"); if (!value || !/^[a-zA-Z0-9_-]{16,100}$/.test(value)) return res.status(400).json({ success: false, message: "A valid x-session-id header is required" }); req.sessionId = value; next(); };
const stateFor = (sessionId) => GuestState.findOneAndUpdate({ sessionId }, { $setOnInsert: { sessionId } }, { upsert: true, new: true, setDefaultsOnInsert: true });
router.get("/store", session, async (req, res, next) => { try { const state = await stateFor(req.sessionId); res.json({ success: true, state }); } catch (e) { next(e); } });
router.put("/store", session, async (req, res, next) => {
  try { const allowed = ["fitProfile", "cart", "wishlist", "savedLooks"]; const update = {}; for (const key of allowed) if (Object.hasOwn(req.body, key)) update[key] = req.body[key]; if (!Object.keys(update).length) return res.status(400).json({ success: false, message: "No supported store fields provided" }); if (update.cart && (!Array.isArray(update.cart) || update.cart.length > 100)) return res.status(400).json({ success: false, message: "Cart is invalid" }); if (update.wishlist && (!Array.isArray(update.wishlist) || update.wishlist.length > 500)) return res.status(400).json({ success: false, message: "Wishlist is invalid" }); if (update.savedLooks && (!Array.isArray(update.savedLooks) || update.savedLooks.length > 100)) return res.status(400).json({ success: false, message: "Saved looks are invalid" }); const state = await GuestState.findOneAndUpdate({ sessionId: req.sessionId }, { $set: update, $setOnInsert: { sessionId: req.sessionId } }, { upsert: true, new: true, runValidators: true }); res.json({ success: true, state }); } catch (e) { next(e); }
});
router.post("/orders", session, optionalAuth, async (req, res, next) => {
  try {
    const raw = req.body.customer || {}; const address = raw.address || {};
    const customer = { name: String(raw.name || "").trim(), email: String(raw.email || "").trim().toLowerCase(), phone: String(raw.phone || "").trim(), address: { line1: String(address.line1 || "").trim(), line2: String(address.line2 || "").trim(), city: String(address.city || "").trim(), state: String(address.state || "").trim(), postalCode: String(address.postalCode || "").trim(), country: String(address.country || "India").trim() } };
    if (customer.name.length < 2 || customer.name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) || customer.phone.length < 7 || customer.phone.length > 20 || !customer.address.line1 || !customer.address.city || !customer.address.state || !/^[a-zA-Z0-9 -]{4,12}$/.test(customer.address.postalCode)) return res.status(400).json({ success: false, message: "Enter valid customer contact and delivery details" });
    if (req.user && req.user.email !== customer.email) return res.status(400).json({ success: false, message: "Checkout email must match the verified account email" });
    const state = await stateFor(req.sessionId); if (!state.cart.length) return res.status(400).json({ success: false, message: "Cart is empty" });
    const products = await Product.find({ id: { $in: state.cart.map((item) => item.productId) } }).lean(); const byId = new Map(products.map((p) => [p.id, p]));
    const items = state.cart.map((line) => { const p = byId.get(line.productId); if (!p || !p.sizes.includes(line.size) || !p.colorways.some((c) => c.name === line.colorway?.name) || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) throw Object.assign(new Error("Cart contains invalid items. Refresh products and try again."), { status: 400 }); return { productId: p.id, name: p.name, size: line.size, colorway: line.colorway.name, quantity: line.quantity, unitPrice: p.price }; });
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const discount = (req.body.promoCode === "STYLEIQ15" ? Math.round(subtotal * 0.15) : 0) + (items.length >= 3 ? Math.round(subtotal * 0.1) : 0);
    const paymentMethod = req.body.paymentMethod === "online" ? "online" : "cod";
    if (paymentMethod === "online") return res.status(400).json({ success: false, message: "Online payments are not enabled yet. Choose Cash on Delivery or configure a payment gateway." });
    const order = await Order.create({ orderNumber: `SIQ-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`, sessionId: req.sessionId, userId: req.user?._id, customer, items, subtotal, discount, total: subtotal - discount, paymentMethod, paymentStatus: "pending" });
    state.cart = []; await state.save(); res.status(201).json({ success: true, order: { orderNumber: order.orderNumber, total: order.total, status: order.status, paymentMethod: order.paymentMethod } });
  } catch (e) { next(e); }
});
router.get("/orders/mine", requireAuth, async (req, res, next) => { try { const orders = await Order.find({ $or: [{ userId: req.user._id }, { "customer.email": req.user.email }] }).sort({ createdAt: -1 }).limit(100).lean(); res.json({ success: true, orders }); } catch (e) { next(e); } });
router.post("/returns", requireAuth, async (req, res, next) => {
  try {
    const orderNumber = String(req.body.orderNumber || "").trim(); const reason = String(req.body.reason || ""); const details = String(req.body.details || "").trim().slice(0, 1000);
    if (!orderNumber || !["wrong-size", "damaged", "not-as-described", "changed-mind", "other"].includes(reason)) return res.status(400).json({ success: false, message: "Select an order and a valid return reason" });
    const order = await Order.findOne({ orderNumber, "customer.email": req.user.email });
    if (!order) return res.status(404).json({ success: false, message: "Order not found for this account" });
    if (order.status !== "delivered") return res.status(400).json({ success: false, message: "A return can be requested after the order is marked delivered" });
    const returnWindowDays = Math.max(1, Number(process.env.RETURN_WINDOW_DAYS || 7));
    const deliveredAt = order.deliveredAt || order.updatedAt || order.createdAt;
    if (Date.now() - new Date(deliveredAt).getTime() > returnWindowDays * 24 * 60 * 60 * 1000) return res.status(400).json({ success: false, message: `The ${returnWindowDays}-day return request window has ended` });
    const existing = await ReturnRequest.findOne({ order: order._id, userId: req.user._id });
    if (existing) return res.status(409).json({ success: false, message: "A return request already exists for this order" });
    const request = await ReturnRequest.create({ requestNumber: `RET-${Date.now().toString(36).toUpperCase()}`, order: order._id, orderNumber, userId: req.user._id, customerName: req.user.name, customerEmail: req.user.email, reason, details });
    res.status(201).json({ success: true, returnRequest: request });
  } catch (e) { next(e); }
});
router.get("/returns/mine", requireAuth, async (req, res, next) => { try { const returns = await ReturnRequest.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean(); res.json({ success: true, returns }); } catch (e) { next(e); } });
router.post("/newsletter", async (req, res, next) => { try { const email = String(req.body.email || "").trim().toLowerCase(); if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, message: "Enter a valid email address" }); await NewsletterSubscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true }); res.status(201).json({ success: true, message: "Subscription saved" }); } catch (e) { next(e); } });
export default router;
