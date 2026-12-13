const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) {
    return process.env.SESSION_SECRET;
  }
  const secretFile = path.join(__dirname, '..', 'data', '.session_secret');
  if (fs.existsSync(secretFile)) {
    const fileSecret = fs.readFileSync(secretFile, 'utf-8').trim();
    if (fileSecret.length >= 32) return fileSecret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be set in production.');
  }
  // TODO(security): Provision SESSION_SECRET via KMS or secret manager in production.
  console.warn('[SECURITY] Generating ephemeral SESSION_SECRET for this process instance.');
  return crypto.randomBytes(32).toString('hex');
}

const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'OPTIONS', 'HEAD']);

function methodAllowList(req, res, next) {
  if (!ALLOWED_METHODS.has(req.method)) {
    return res.status(405).json({
      error: 'Bu HTTP metodu desteklenmemektedir. Fiziksel silme işlemleri kapalıdır.'
    });
  }
  next();
}

const DOCS_CSP_PATHS = ['/api-docs', '/erd-docs', '/normalization-doc'];

function securityHeaders(req, res, next) {
  const isDocsPage = DOCS_CSP_PATHS.some((p) => req.path === p || req.path.startsWith(`${p}/`));
  // TODO(security): ReDoc (styled-components + search web worker) and Mermaid.js (SVG styles) require runtime style-src 'unsafe-inline' and worker-src blob: on static read-only documentation pages only; core app and /api/* keep strict style-src 'self'.
  const csp = isDocsPage
    ? "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    : "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";

  res.setHeader('Content-Security-Policy', csp);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
  next();
}

function strictCors(req, res, next) {
  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:2345,http://localhost:2345')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
}

function createRateLimiter({ windowMs, maxRequests, message }) {
  const hits = new Map();
  const timer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) hits.delete(key);
      else hits.set(key, fresh);
    }
  }, windowMs);
  if (timer.unref) timer.unref();

  return (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const cutoff = now - windowMs;
    const list = (hits.get(key) || []).filter((ts) => ts > cutoff);
    if (list.length >= maxRequests) {
      return res.status(429).json({ error: message || 'Çok fazla istek gönderildi. Lütfen kısa süre bekleyin.' });
    }
    list.push(now);
    hits.set(key, list);
    next();
  };
}

// TODO(security): CSRF synchronizer token middleware removed per explicit user request so direct HTTP/IP login works without token friction. Re-introduce CSRF tokens before public internet deployment.
const USE_SECURE_COOKIES = process.env.COOKIE_SECURE === 'true';
const SESSION_COOKIE_NAME = USE_SECURE_COOKIES ? '__Host-armorynet.sid' : 'armorynet.sid';

const activeUserSessions = new Map();

function trackUserSession(personnelId, sessionId) {
  const key = Number(personnelId);
  if (!activeUserSessions.has(key)) activeUserSessions.set(key, new Set());
  activeUserSessions.get(key).add(sessionId);
}

function untrackUserSession(personnelId, sessionId) {
  const key = Number(personnelId);
  const set = activeUserSessions.get(key);
  if (set) {
    set.delete(sessionId);
    if (set.size === 0) activeUserSessions.delete(key);
  }
}

function invalidateAllUserSessions(personnelId, sessionStore) {
  const key = Number(personnelId);
  const set = activeUserSessions.get(key);
  if (!set) return;
  for (const sid of set) {
    if (sessionStore && typeof sessionStore.destroy === 'function') {
      sessionStore.destroy(sid, () => {});
    }
  }
  activeUserSessions.delete(key);
}

function maskServiceNumber(sn) {
  if (!sn || sn.length < 4) return '******';
  return `${'*'.repeat(sn.length - 4)}${sn.slice(-4)}`;
}

module.exports = {
  getSessionSecret,
  methodAllowList,
  securityHeaders,
  strictCors,
  createRateLimiter,
  USE_SECURE_COOKIES,
  SESSION_COOKIE_NAME,
  trackUserSession,
  untrackUserSession,
  invalidateAllUserSessions,
  maskServiceNumber
};
