import jwt from "jsonwebtoken";
import User from "../models/User.js";

const secret = () => { if (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith("replace-")) throw new Error("Set a private JWT_SECRET in backend/.env"); return process.env.JWT_SECRET; };
export function setAuthCookie(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, secret(), { expiresIn: "7d", issuer: "styleiq" });
  res.cookie("styleiq_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000, path: "/" });
}
async function readAuth(req) {
  const token = req.cookies?.styleiq_session;
  if (!token) return null;
  const payload = jwt.verify(token, secret(), { issuer: "styleiq" });
  return User.findById(payload.sub);
}
export async function optionalAuth(req, res, next) {
  try { req.user = await readAuth(req); next(); }
  catch { req.user = null; next(); }
}
export async function requireAuth(req, res, next) {
  try {
    const user = await readAuth(req);
    if (!user) return res.status(401).json({ success: false, message: "Sign in required" });
    if (!user.emailVerifiedAt) return res.status(403).json({ success: false, message: "Verify your email address before continuing" });
    req.user = user; next();
  } catch { res.status(401).json({ success: false, message: "Session expired" }); }
}
export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ success: false, message: "Admin access required" });
  next();
}
