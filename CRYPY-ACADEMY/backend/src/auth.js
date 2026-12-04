import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);
const SESSION_COOKIE = "crypy_academy_session";
const SESSION_DAYS = 7;
const PASSWORD_MIN = 12;
const RATE_WINDOW_MS = 60_000;
const rateBuckets = new Map();

const send = (res, status, data, headers = {}) => {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers });
  res.end(JSON.stringify(data));
};
const parseCookies = (header = "") => Object.fromEntries(header.split(";").map((part) => {
  const i = part.indexOf("=");
  return i < 0 ? ["", ""] : [part.slice(0, i).trim(), decodeURIComponent(part.slice(i + 1).trim())];
}).filter(([key]) => key));
const readBody = async (req) => {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > 16 * 1024) throw new Error("BODY_TOO_LARGE");
  }
  try { return raw ? JSON.parse(raw) : {}; } catch { throw new Error("INVALID_JSON"); }
};
const rateLimit = (req, key, limit) => {
  const now = Date.now();
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
  const id = key + ":" + ip;
  const bucket = rateBuckets.get(id) || { start: now, count: 0 };
  if (now - bucket.start >= RATE_WINDOW_MS) { bucket.start = now; bucket.count = 0; }
  bucket.count += 1;
  rateBuckets.set(id, bucket);
  if (rateBuckets.size > 5000) for (const [k, v] of rateBuckets) if (now - v.start > RATE_WINDOW_MS) rateBuckets.delete(k);
  return bucket.count <= limit;
};
const normalizeEmail = (value) => String(value || "").trim().toLowerCase();
const validEmail = (email) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16);
  const derived = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return "scrypt$16384$8$1$" + salt.toString("hex") + "$" + Buffer.from(derived).toString("hex");
};
const verifyPassword = async (password, encoded) => {
  const [scheme, n, r, p, saltHex, hashHex] = String(encoded || "").split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  try {
    const expected = Buffer.from(hashHex, "hex");
    const actual = Buffer.from(await scrypt(password, Buffer.from(saltHex, "hex"), expected.length, { N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024 }));
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch { return false; }
};
const tokenDigest = (token) => crypto.createHash("sha256").update(token).digest("hex");
const cookieOptions = (maxAge) => `${SESSION_COOKIE}=${maxAge ? "" : ""}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=${maxAge}`;
const sessionCookie = (token) => `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=${SESSION_DAYS * 86400}`;
const clearCookie = () => `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=0`;
const issueSession = async (pool, userId) => {
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await pool.query("INSERT INTO academy_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)", [userId, tokenDigest(token), expiresAt]);
  return token;
};
const currentUser = async (pool, req) => {
  const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
  if (!token || token.length > 128) return null;
  const result = await pool.query(
    "SELECT u.id, u.full_name, u.email FROM academy_sessions s JOIN academy_users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > NOW()",
    [tokenDigest(token)]
  );
  return result.rows[0] || null;
};

export async function handleAcademyAuth(req, res, url, pool) {
  if (!url.pathname.startsWith("/api/auth/")) return false;
  if (!pool) { send(res, 503, { ok: false, error: "DATABASE_UNAVAILABLE" }); return true; }
  try {
    if (req.method === "POST" && url.pathname === "/api/auth/register") {
      if (!rateLimit(req, "register", 5)) { send(res, 429, { ok: false, error: "TOO_MANY_REQUESTS" }); return true; }
      const body = await readBody(req);
      const fullName = String(body.fullName || "").trim();
      const email = normalizeEmail(body.email);
      const password = String(body.password || "");
      if (fullName.length < 2 || fullName.length > 120 || !validEmail(email) || password.length < PASSWORD_MIN || password.length > 128) {
        send(res, 400, { ok: false, error: "INVALID_REGISTRATION_DATA", requirements: { fullName: "2-120 characters", email: "valid email", password: "12-128 characters" } }); return true;
      }
      const passwordHash = await hashPassword(password);
      let created;
      try {
        created = await pool.query(
          "INSERT INTO academy_users (full_name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, full_name, email",
          [fullName, email, passwordHash]
        );
      } catch (error) {
        if (error.code === "23505") { send(res, 409, { ok: false, error: "ACCOUNT_ALREADY_EXISTS" }); return true; }
        throw error;
      }
      const user = created.rows[0];
      const token = await issueSession(pool, user.id);
      send(res, 201, { ok: true, user }, { "set-cookie": sessionCookie(token) });
      return true;
    }
    if (req.method === "POST" && url.pathname === "/api/auth/login") {
      if (!rateLimit(req, "login", 10)) { send(res, 429, { ok: false, error: "TOO_MANY_REQUESTS" }); return true; }
      const body = await readBody(req);
      const email = normalizeEmail(body.email);
      const password = String(body.password || "");
      if (!validEmail(email) || !password || password.length > 128) { send(res, 401, { ok: false, error: "INVALID_CREDENTIALS" }); return true; }
      const result = await pool.query("SELECT id, full_name, email, password_hash FROM academy_users WHERE email = $1 LIMIT 1", [email]);
      const account = result.rows[0];
      const valid = account ? await verifyPassword(password, account.password_hash) : await hashPassword("timing-only-password-value");
      if (!account || !valid) { send(res, 401, { ok: false, error: "INVALID_CREDENTIALS" }); return true; }
      const token = await issueSession(pool, account.id);
      send(res, 200, { ok: true, user: { id: account.id, full_name: account.full_name, email: account.email } }, { "set-cookie": sessionCookie(token) });
      return true;
    }
    if (req.method === "GET" && url.pathname === "/api/auth/me") {
      const user = await currentUser(pool, req);
      send(res, user ? 200 : 401, user ? { ok: true, user } : { ok: false, error: "UNAUTHENTICATED" });
      return true;
    }
    if (req.method === "POST" && url.pathname === "/api/auth/logout") {
      const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
      if (token && token.length <= 128) await pool.query("UPDATE academy_sessions SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL", [tokenDigest(token)]);
      send(res, 200, { ok: true }, { "set-cookie": clearCookie() });
      return true;
    }
    send(res, 405, { ok: false, error: "METHOD_NOT_ALLOWED" }, { allow: "GET, POST" });
    return true;
  } catch (error) {
    const status = error.message === "BODY_TOO_LARGE" ? 413 : error.message === "INVALID_JSON" ? 400 : 500;
    send(res, status, { ok: false, error: status === 500 ? "AUTHENTICATION_SERVICE_ERROR" : error.message });
    return true;
  }
}
