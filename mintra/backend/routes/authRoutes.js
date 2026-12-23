import { Router } from "express";
import { createHash, randomInt } from "node:crypto";
import User from "../models/User.js";
import GuestState from "../models/GuestState.js";
import { requireAuth, setAuthCookie } from "../middleware/auth.js";

const router = Router();
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role, emailVerified: Boolean(user.emailVerifiedAt), addresses: user.addresses || [] });
const hashCode = (code) => createHash("sha256").update(`${code}:${process.env.OTP_HASH_SECRET || process.env.JWT_SECRET || "styleiq-local-otp"}`).digest("hex");

async function deliverEmailOtp(email, code) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (apiKey && from) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [email], subject: "Your StyleIQ verification code", text: `Your StyleIQ verification code is ${code}. It expires in 10 minutes. Do not share this code.` }),
    });
    if (!response.ok) throw new Error("Email provider could not send the verification code. Check RESEND_API_KEY and EMAIL_FROM.");
    return "email";
  }
  if (process.env.NODE_ENV !== "production" && process.env.OTP_DEV_MODE !== "false") {
    console.log(`\n[StyleIQ development OTP] ${email}: ${code} (expires in 10 minutes)\n`);
    return "development-console";
  }
  const error = new Error("Email OTP delivery is not configured. Add RESEND_API_KEY and EMAIL_FROM to backend/.env.");
  error.status = 503; throw error;
}
async function createAndSendOtp(user) {
  const code = String(randomInt(100000, 1000000));
  user.emailOtpHash = hashCode(code);
  user.emailOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
  user.emailOtpRequestedAt = new Date();
  user.emailOtpAttempts = 0;
  await user.save();
  const delivery = await deliverEmailOtp(user.email, code);
  return delivery;
}

router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10 || password.length > 128) return res.status(400).json({ success: false, message: "Enter a valid name and email; password must be 10–128 characters" });
    let user = await User.findOne({ email }).select("+passwordHash +emailOtpHash +emailOtpExpiresAt +emailOtpRequestedAt +emailOtpAttempts");
    if (user?.emailVerifiedAt) return res.status(409).json({ success: false, message: "An account with this verified email already exists" });
    if (user && user.emailOtpRequestedAt && Date.now() - user.emailOtpRequestedAt.getTime() < 60_000) return res.status(429).json({ success: false, message: "A verification code was sent recently. Wait one minute before requesting another." });
    if (!user) {
      user = new User({ name, email, role: process.env.ADMIN_EMAIL?.trim().toLowerCase() === email ? "admin" : "customer" });
      await user.setPassword(password);
    } else {
      user.name = name;
      user.role = process.env.ADMIN_EMAIL?.trim().toLowerCase() === email ? "admin" : "customer";
      await user.setPassword(password);
    }
    const delivery = await createAndSendOtp(user);
    res.status(201).json({ success: true, requiresVerification: true, delivery, message: delivery === "development-console" ? "Development OTP printed in the backend terminal." : "A verification code has been emailed to you." });
  } catch (error) { next(error); }
});

router.post("/verify-email", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const code = String(req.body.code || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code)) return res.status(400).json({ success: false, message: "Enter your email and the six-digit verification code" });
    const user = await User.findOne({ email }).select("+emailOtpHash +emailOtpExpiresAt +emailOtpAttempts");
    if (!user) return res.status(404).json({ success: false, message: "Account not found. Please register again." });
    if (user.emailVerifiedAt) { setAuthCookie(res, user.id); return res.json({ success: true, user: publicUser(user) }); }
    if ((user.emailOtpAttempts || 0) >= 5) return res.status(429).json({ success: false, message: "Too many incorrect codes. Request a new code and try again." });
    if (!user.emailOtpHash || !user.emailOtpExpiresAt || user.emailOtpExpiresAt < new Date()) return res.status(400).json({ success: false, message: "The verification code expired. Request a new code." });
    if (user.emailOtpHash !== hashCode(code)) { user.emailOtpAttempts = (user.emailOtpAttempts || 0) + 1; await user.save(); return res.status(400).json({ success: false, message: "Incorrect verification code. Check the code and try again." }); }
    user.emailVerifiedAt = new Date(); user.emailOtpHash = undefined; user.emailOtpExpiresAt = undefined; user.emailOtpRequestedAt = undefined; user.emailOtpAttempts = 0;
    await user.save(); setAuthCookie(res, user.id);
    res.json({ success: true, user: publicUser(user) });
  } catch (error) { next(error); }
});

router.post("/resend-otp", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const user = await User.findOne({ email }).select("+emailOtpHash +emailOtpExpiresAt +emailOtpRequestedAt +emailOtpAttempts");
    if (!user || user.emailVerifiedAt) return res.status(400).json({ success: false, message: "No pending verification was found for this email" });
    if (user.emailOtpRequestedAt && Date.now() - user.emailOtpRequestedAt.getTime() < 60_000) return res.status(429).json({ success: false, message: "Wait one minute before requesting another code" });
    const delivery = await createAndSendOtp(user);
    res.json({ success: true, delivery, message: delivery === "development-console" ? "New development OTP printed in backend terminal." : "A new code has been emailed." });
  } catch (error) { next(error); }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await user.checkPassword(String(req.body.password || "")))) return res.status(401).json({ success: false, message: "Email or password is incorrect" });
    if (!user.emailVerifiedAt) return res.status(403).json({ success: false, message: "Verify your email first. Use resend verification code if needed." });
    const guestId = req.get("x-session-id");
    if (guestId && /^[a-zA-Z0-9_-]{16,100}$/.test(guestId)) {
      const guest = await GuestState.findOne({ sessionId: guestId });
      if (guest) {
        const merged = new Map(user.cart.map((item) => [item.key, item]));
        for (const item of guest.cart) { const plain = typeof item.toObject === "function" ? item.toObject() : item; const prev = merged.get(item.key); merged.set(item.key, prev ? { ...plain, quantity: prev.quantity + item.quantity } : plain); }
        user.cart = [...merged.values()]; user.wishlist = [...new Set([...user.wishlist, ...guest.wishlist])]; await user.save(); await GuestState.deleteOne({ _id: guest._id });
      }
    }
    setAuthCookie(res, user.id); res.json({ success: true, user: publicUser(user) });
  } catch (error) { next(error); }
});
router.post("/logout", (req, res) => { res.clearCookie("styleiq_session", { path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production" }); res.json({ success: true }); });
router.get("/me", requireAuth, (req, res) => res.json({ success: true, user: publicUser(req.user) }));
router.patch("/profile", requireAuth, async (req, res, next) => { try { if (typeof req.body.name === "string") req.user.name = req.body.name.trim().slice(0, 100); await req.user.save(); res.json({ success: true, user: publicUser(req.user) }); } catch (error) { next(error); } });

router.get("/addresses", requireAuth, (req, res) => res.json({ success: true, addresses: req.user.addresses }));
router.post("/addresses", requireAuth, async (req, res, next) => {
  try {
    const a = req.body || {};
    const address = { label: String(a.label || "Home").trim().slice(0, 40), fullName: String(a.fullName || req.user.name).trim(), phone: String(a.phone || "").trim(), line1: String(a.line1 || "").trim(), line2: String(a.line2 || "").trim(), city: String(a.city || "").trim(), state: String(a.state || "").trim(), postalCode: String(a.postalCode || "").trim(), country: String(a.country || "India").trim(), isDefault: Boolean(a.isDefault) };
    if (!address.line1 || !address.city || !address.state || !/^[A-Za-z0-9 -]{4,12}$/.test(address.postalCode) || address.phone.length < 7) return res.status(400).json({ success: false, message: "Enter a valid phone number and complete address" });
    if (address.isDefault) req.user.addresses.forEach((item) => { item.isDefault = false; });
    if (!req.user.addresses.length) address.isDefault = true;
    req.user.addresses.push(address); await req.user.save();
    res.status(201).json({ success: true, addresses: req.user.addresses });
  } catch (error) { next(error); }
});
router.delete("/addresses/:id", requireAuth, async (req, res, next) => {
  try { req.user.addresses = req.user.addresses.filter((item) => String(item._id) !== req.params.id); await req.user.save(); res.json({ success: true, addresses: req.user.addresses }); } catch (error) { next(error); }
});
export default router;
