const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const winston = require('winston');

const LOGS_DIR = path.join(__dirname, '..', 'logs');
const DB_ERROR_LOG_FILE = path.join(LOGS_DIR, 'db-errors.log');
const COMBINED_LOG_FILE = path.join(LOGS_DIR, 'combined.log');

if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true, mode: 0o700 });
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  defaultMeta: { service: 'armorynet-backend' },
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: COMBINED_LOG_FILE,
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5
    }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    })
  ]
});

const dbErrorLogger = winston.createLogger({
  level: 'warn',
  defaultMeta: { service: 'armorynet-db-errors' },
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: DB_ERROR_LOG_FILE,
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5
    }),
    new winston.transports.File({
      filename: COMBINED_LOG_FILE,
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5
    }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    })
  ]
});

const MAX_MEMORY_ENTRIES = 200;
const recentDbErrors = [];

function extractConstraintName(err) {
  const msg = String((err && (err.sqlMessage || err.message)) || '');
  if (!msg) return null;

  // MySQL 1062: Duplicate entry '...' for key 'table.uq_name'
  const dupMatch = msg.match(/for key '([^']+)'/i);
  if (dupMatch && dupMatch[1]) {
    const raw = dupMatch[1];
    const parts = raw.split('.');
    return parts[parts.length - 1];
  }

  // MySQL 1451 / 1452: CONSTRAINT `fk_name` FOREIGN KEY (...)
  const fkMatch = msg.match(/CONSTRAINT `([^`]+)`/i);
  if (fkMatch && fkMatch[1]) {
    return fkMatch[1];
  }

  // MySQL 3819: Check constraint 'ck_name' is violated.
  const ckMatch = msg.match(/Check constraint '([^']+)'/i);
  if (ckMatch && ckMatch[1]) {
    return ckMatch[1];
  }

  return null;
}

function extractRequestMeta(req) {
  if (!req) return null;
  const routePath = `${req.baseUrl || ''}${req.path || ''}` || req.url || '/';
  return {
    method: req.method || null,
    path: String(routePath).split('?')[0],
    ip: req.ip || (req.socket && req.socket.remoteAddress) || null
  };
}

function extractActorMeta(req) {
  if (!req || !req.user) return null;
  return {
    personnelId: req.user.personnelId || null,
    fullName: req.user.fullName || null,
    rankCode: req.user.rankCode || null,
    role: req.user.role || null,
    unitCode: req.user.unitCode || null,
    serviceNumberMasked: req.user.serviceNumberMasked || null
  };
}

function logDbError({ err, req, mappedStatus, mappedMessage }) {
  if (!err) return null;

  const errno = Number(err.errno || 0) || null;
  const is1062 = errno === 1062;
  const is1451 = errno === 1451 || errno === 1217;
  const isUnexpected = mappedStatus >= 500;

  if (!is1062 && !is1451 && !isUnexpected) {
    return null;
  }

  const level = is1062 ? 'warn' : 'error';
  const category = is1062
    ? 'DUPLICATE_ENTRY'
    : is1451
      ? 'REFERENTIAL_INTEGRITY'
      : 'DATABASE_ERROR';

  const parsedConstraint = extractConstraintName(err);
  const constraint = parsedConstraint || (is1451 ? 'FOREIGN_KEY_RESTRICT' : null);

  const entry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    level,
    event: is1062 || is1451 ? 'MYSQL_CONSTRAINT_ERROR' : 'MYSQL_DB_ERROR',
    category,
    errno,
    code: err.code || (is1062 ? 'ER_DUP_ENTRY' : is1451 ? 'ER_ROW_IS_REFERENCED_2' : 'DB_ERROR'),
    sqlState: err.sqlState || null,
    constraint,
    httpStatus: mappedStatus || 500,
    userMessage: mappedMessage || 'Veritabanı hatası.',
    sqlMessage: err.sqlMessage || err.message || null,
    request: extractRequestMeta(req),
    actor: extractActorMeta(req),
    stack: typeof err.stack === 'string' ? err.stack : null
  };

  dbErrorLogger.log(level, `${entry.code} (${entry.errno || 'N/A'}): ${entry.constraint || entry.userMessage}`, entry);

  recentDbErrors.unshift(entry);
  if (recentDbErrors.length > MAX_MEMORY_ENTRIES) {
    recentDbErrors.length = MAX_MEMORY_ENTRIES;
  }

  return entry;
}

function readDbErrorLogs({ errno = 'ALL', limit = 100 } = {}) {
  const safeLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 100, 1), 200);
  const allowedFilter = new Set(['ALL', '1062', '1451']);
  const normalizedFilter = allowedFilter.has(String(errno).toUpperCase())
    ? String(errno).toUpperCase()
    : 'ALL';

  const byId = new Map();

  if (fs.existsSync(DB_ERROR_LOG_FILE)) {
    try {
      const content = fs.readFileSync(DB_ERROR_LOG_FILE, 'utf-8');
      const lines = content.split('\n').filter((line) => line.trim().length > 0);
      for (const line of lines) {
        try {
          const parsed = JSON.parse(line);
          if (!parsed || typeof parsed !== 'object') continue;
          const key = parsed.id || `${parsed.timestamp || ''}-${parsed.errno || ''}-${parsed.constraint || ''}-${byId.size}`;
          byId.set(key, {
            id: parsed.id || key,
            timestamp: parsed.timestamp || null,
            level: parsed.level || 'error',
            event: parsed.event || 'MYSQL_DB_ERROR',
            category: parsed.category || 'DATABASE_ERROR',
            errno: parsed.errno ?? null,
            code: parsed.code || null,
            sqlState: parsed.sqlState || null,
            constraint: parsed.constraint || null,
            httpStatus: parsed.httpStatus || 500,
            userMessage: parsed.userMessage || parsed.message || '',
            sqlMessage: parsed.sqlMessage || null,
            request: parsed.request || null,
            actor: parsed.actor || null,
            stack: parsed.stack || null
          });
        } catch {
          // Skip malformed JSON log lines
        }
      }
    } catch {
      // Fall back to in-memory buffer if file read fails
    }
  }

  for (const item of recentDbErrors) {
    if (item && item.id && !byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  const allEntries = Array.from(byId.values()).sort((a, b) => {
    const ta = a.timestamp ? Date.parse(a.timestamp) : 0;
    const tb = b.timestamp ? Date.parse(b.timestamp) : 0;
    return tb - ta;
  });

  const isFkParentErr = (e) => Number(e.errno) === 1451 || Number(e.errno) === 1217;

  const stats = {
    total: allEntries.length,
    count1062: allEntries.filter((e) => Number(e.errno) === 1062).length,
    count1451: allEntries.filter(isFkParentErr).length,
    countOther: allEntries.filter((e) => Number(e.errno) !== 1062 && !isFkParentErr(e)).length
  };

  const filtered = normalizedFilter === 'ALL'
    ? allEntries
    : normalizedFilter === '1451'
      ? allEntries.filter(isFkParentErr)
      : allEntries.filter((e) => String(e.errno) === normalizedFilter);

  return {
    logs: filtered.slice(0, safeLimit),
    stats,
    filter: normalizedFilter
  };
}

module.exports = {
  logger,
  dbErrorLogger,
  LOGS_DIR,
  DB_ERROR_LOG_FILE,
  extractConstraintName,
  logDbError,
  readDbErrorLogs
};
