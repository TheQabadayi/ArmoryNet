const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('../config/db');
const { maskServiceNumber } = require('../config/security');

const CRED_FILE = path.join(__dirname, '..', 'data', 'credentials.json');

function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(plainPassword, storedHash) {
  if (!storedHash || !storedHash.startsWith('scrypt$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hexHash] = parts;
  const derived = crypto.scryptSync(plainPassword, salt, 64, { N: 16384, r: 8, p: 1 });
  const expected = Buffer.from(hexHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

// TODO(security): Integrate OAuth2/OIDC SSO, MFA, and leaked-password checks for production deployments.
function validatePasswordStrength(password) {
  if (typeof password !== 'string') return 'Parola geçerli bir metin olmalıdır.';
  if (password.length < 8) return 'Parola en az 8 karakter uzunluğunda olmalıdır.';
  if (password.length > 128) return 'Parola en fazla 128 karakter olabilir.';
  return null;
}

const DEFAULT_ACCOUNTS = [
  { username: 'AN20260001', serviceNumber: 'AN20260001', label: 'Sistem Generali (Üst Komutanlık)' },
  { username: 'AN20260002', serviceNumber: 'AN20260002', label: 'Kayıt & Envanter Sorumlusu (Hangar)' },
  { username: 'AN20260003', serviceNumber: 'AN20260003', label: 'Kayıt & Envanter Sorumlusu (Mühimmat)' },
  { username: 'AN20260004', serviceNumber: 'AN20260004', label: 'Dağıtıcı (Sevkiyat Merkezi 1)' },
  { username: 'AN20260005', serviceNumber: 'AN20260005', label: 'Dağıtıcı (Sevkiyat Merkezi 2)' },
  { username: 'AN20260006', serviceNumber: 'AN20260006', label: 'Birlik Komutanı (1. Mekanize Piyade)' },
  { username: 'AN20260007', serviceNumber: 'AN20260007', label: 'Birlik Komutanı (2. Zırhlı Tank)' },
  { username: 'AN20260008', serviceNumber: 'AN20260008', label: 'Birlik Komutanı (3. Ana Jet Üssü)' },
  { username: 'AN20260009', serviceNumber: 'AN20260009', label: 'Birlik Komutanı (4. Ağır Topçu)' },
  { username: 'AN20260010', serviceNumber: 'AN20260010', label: 'Birlik Komutanı (5. Doğu Zırhlı)' }
];

const INITIAL_DEMO_PASS = process.env.DEMO_DEFAULT_PASSWORD || 'ArmoryNet2026!';

function ensureCredentialsStore() {
  const dir = path.dirname(CRED_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(CRED_FILE)) {
    const seeded = DEFAULT_ACCOUNTS.map((acc) => ({
      username: acc.username,
      serviceNumber: acc.serviceNumber,
      label: acc.label,
      passwordHash: hashPassword(INITIAL_DEMO_PASS)
    }));
    fs.writeFileSync(CRED_FILE, JSON.stringify(seeded, null, 2), { mode: 0o600 });
  }
  return JSON.parse(fs.readFileSync(CRED_FILE, 'utf-8'));
}

function registerCredential({ username, serviceNumber, label, password }) {
  const err = validatePasswordStrength(password);
  if (err) throw new Error(err);

  const accounts = ensureCredentialsStore();
  const normalized = String(username || '').trim();
  const filtered = accounts.filter((a) => a.username.toLowerCase() !== normalized.toLowerCase());
  filtered.push({
    username: normalized,
    serviceNumber: String(serviceNumber || '').trim(),
    label: label || normalized,
    passwordHash: hashPassword(password)
  });
  fs.writeFileSync(CRED_FILE, JSON.stringify(filtered, null, 2), { mode: 0o600 });
}

async function resolvePersonnelContext(serviceNumber, label) {
  const rows = await db.query(
    `SELECT p.PersonnelID, p.ServiceNumber, p.FirstName, p.LastName, p.RankCode,
            p.Role, p.UnitID, p.ClearanceLevel, p.Status,
            u.UnitCode, u.UnitName, u.UnitType, u.City, u.CommanderID, u.IsActive AS UnitIsActive
       FROM Personnel p
       JOIN Units u ON u.UnitID = p.UnitID
      WHERE p.ServiceNumber = ?
      LIMIT 1`,
    [serviceNumber]
  );

  if (!rows.length) return null;
  const p = rows[0];
  if (p.Status !== 'ACTIVE') {
    return { blocked: true, reason: 'Hesap aktif değil. Yalnızca aktif personel sisteme erişebilir.' };
  }

  return {
    blocked: false,
    user: {
      personnelId: p.PersonnelID,
      serviceNumberMasked: maskServiceNumber(p.ServiceNumber),
      firstName: p.FirstName,
      lastName: p.LastName,
      fullName: `${p.FirstName} ${p.LastName}`,
      rankCode: p.RankCode,
      role: p.Role,
      roleLabel: label || p.Role,
      unitId: p.UnitID,
      unitCode: p.UnitCode,
      unitName: p.UnitName,
      unitCity: p.City,
      unitIsActive: Boolean(p.UnitIsActive),
      clearanceLevel: p.ClearanceLevel,
      status: p.Status
    }
  };
}

async function authenticate(username, password) {
  const accounts = ensureCredentialsStore();
  const normalized = String(username || '').trim().toLowerCase();
  const account = accounts.find((a) => a.username.toLowerCase() === normalized);
  if (!account) return { ok: false, message: 'Geçersiz kullanıcı adı veya parola.' };

  const valid = verifyPassword(String(password || ''), account.passwordHash);
  if (!valid) return { ok: false, message: 'Geçersiz kullanıcı adı veya parola.' };

  const resolved = await resolvePersonnelContext(account.serviceNumber, account.label);
  if (!resolved) return { ok: false, message: 'Geçersiz kullanıcı adı veya parola.' };
  if (resolved.blocked) return { ok: false, message: resolved.reason };

  return {
    ok: true,
    user: resolved.user,
    serviceNumber: account.serviceNumber
  };
}

module.exports = {
  ensureCredentialsStore,
  registerCredential,
  validatePasswordStrength,
  resolvePersonnelContext,
  authenticate
};
