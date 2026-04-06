import crypto from "node:crypto";

const COOKIE = "admin_session";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function getSessionSecret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (s && s.length >= 16) return s;
  const fallback = `${process.env.ADMIN_EMAIL || ""}|${process.env.ADMIN_PASSWORD || ""}|admin`;
  return crypto.createHash("sha256").update(fallback).digest("hex");
}

export function parseCookies(header) {
  const out = {};
  if (!header || typeof header !== "string") return out;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i === -1) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

export function createSessionToken() {
  const payload = Buffer.from(JSON.stringify({ t: Date.now() })).toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return false;
  const dot = token.lastIndexOf(".");
  if (dot === -1) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) {
    return false;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data.t !== "number" || Date.now() - data.t > MAX_AGE_MS) return false;
    return true;
  } catch {
    return false;
  }
}

export function getSessionCookie(req) {
  return parseCookies(req.headers.cookie)[COOKIE];
}

export function requireAdmin(req, res, next) {
  if (!verifySessionToken(getSessionCookie(req))) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

export function loginMatches(username, password) {
  const u = String(username || "").trim();
  const p = String(password || "");
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const id = (process.env.ADMIN_ID || "").trim();
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!email || !expected) return false;
  if (p !== expected) return false;
  const un = u.toLowerCase();
  return un === email || (id.length > 0 && u === id);
}

export function setSessionCookie(res, token, isProd) {
  const parts = [
    `${COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.floor(MAX_AGE_MS / 1000)}`,
  ];
  if (isProd) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

export function clearSessionCookie(res, isProd) {
  const parts = [`${COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (isProd) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}
