const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const VALID_RANKS = new Set(['PVT', 'CPL', 'SGT', 'SSG']);
const VALID_SPECIALTIES = new Set(['INFANTRY', 'TANK_CREW', 'AVIATION_TECH', 'ORDNANCE', 'CONVOY_ESCORT']);
const VALID_STATUSES = new Set(['ACTIVE', 'DEPLOYED', 'ON_LEAVE', 'DISCHARGED']);
const VALID_BLOOD = new Set(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);
const VALID_CLEARANCE = new Set(['CONFIDENTIAL', 'SECRET', 'TOP_SECRET']);

// GET /api/soldiers — List soldiers with full military ID card fields + search/unit/status filters
router.get('/', requireAuth, async (req, res) => {
  try {
    const conditions = [];
    const params = [];

    if (req.user.role === 'COMMANDER') {
      conditions.push('s.UnitID = ?');
      params.push(req.user.unitId);
    } else if (req.query.unitId && Number.isInteger(Number(req.query.unitId))) {
      conditions.push('s.UnitID = ?');
      params.push(Number(req.query.unitId));
    }

    if (req.query.status && VALID_STATUSES.has(req.query.status)) {
      conditions.push('s.Status = ?');
      params.push(req.query.status);
    }

    if (req.query.specialty && VALID_SPECIALTIES.has(req.query.specialty)) {
      conditions.push('s.Specialty = ?');
      params.push(req.query.specialty);
    }

    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      const term = `%${req.query.q.trim()}%`;
      conditions.push('(s.ServiceNumber LIKE ? OR s.FirstName LIKE ? OR s.LastName LIKE ? OR s.Callsign LIKE ? OR s.BirthCity LIKE ?)');
      params.push(term, term, term, term, term);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const soldiers = await db.query(
      `SELECT s.SoldierID, s.ServiceNumber, s.FirstName, s.LastName, s.RankCode,
              s.UnitID, s.Specialty, s.BloodType, s.BirthDate, s.BirthCity,
              s.EnlistmentDate, s.Callsign, s.ClearanceLevel, s.WeaponQualification,
              s.EmergencyContact, s.ServiceNotes, s.Status, s.RegisteredAt,
              u.UnitCode, u.UnitName, u.UnitType, u.City AS UnitCity,
              CONCAT(p.RankCode, ' ', p.FirstName, ' ', p.LastName) AS RegisteredByName
         FROM Soldiers s
         JOIN Units u ON u.UnitID = s.UnitID
         JOIN Personnel p ON p.PersonnelID = s.RegisteredByID
        ${whereClause}
        ORDER BY s.SoldierID ASC`,
      params
    );

    return res.json({ soldiers, total: soldiers.length });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// POST /api/soldiers — Register a new soldier with complete ID card dossier (REGISTRAR only)
router.post('/', requireAuth, requireRole('REGISTRAR'), async (req, res) => {
  try {
    const serviceNumber = String(req.body.serviceNumber || '').trim().toUpperCase();
    const firstName = String(req.body.firstName || '').trim();
    const lastName = String(req.body.lastName || '').trim();
    const rankCode = req.body.rankCode;
    const unitId = Number(req.body.unitId);
    const specialty = req.body.specialty;
    const bloodType = VALID_BLOOD.has(req.body.bloodType) ? req.body.bloodType : 'O+';
    const birthDate = String(req.body.birthDate || '2000-05-15').trim();
    const birthCity = String(req.body.birthCity || 'Ankara').trim();
    const enlistmentDate = String(req.body.enlistmentDate || new Date().toISOString().slice(0, 10)).trim();
    const callsign = String(req.body.callsign || `ASK-${Math.floor(100 + Math.random() * 899)}`).trim().toUpperCase();
    const clearanceLevel = VALID_CLEARANCE.has(req.body.clearanceLevel) ? req.body.clearanceLevel : 'CONFIDENTIAL';
    const weaponQualification = String(req.body.weaponQualification || 'MPT-76 Standart Piyade Tufegi').trim();
    const emergencyContact = String(req.body.emergencyContact || `${firstName} Yakini`).trim();
    const serviceNotes = typeof req.body.serviceNotes === 'string' && req.body.serviceNotes.trim()
      ? req.body.serviceNotes.trim()
      : 'Temel birlik egitimi tamamlandi.';

    if (serviceNumber.length !== 10) {
      return res.status(400).json({ error: 'Asker sicil numarası 10 karakter olmalıdır (örn: AS20260421).' });
    }
    if (!firstName || !lastName || !VALID_RANKS.has(rankCode) || !VALID_SPECIALTIES.has(specialty)) {
      return res.status(400).json({ error: 'Ad, soyad, geçerli rütbe ve branş seçimi zorunludur.' });
    }
    if (!Number.isInteger(unitId) || unitId <= 0) {
      return res.status(400).json({ error: 'Geçerli bir askeri birlik seçiniz.' });
    }

    const result = await db.query(
      `INSERT INTO Soldiers
         (ServiceNumber, FirstName, LastName, RankCode, UnitID, Specialty, BloodType,
          BirthDate, BirthCity, EnlistmentDate, Callsign, ClearanceLevel, WeaponQualification,
          EmergencyContact, ServiceNotes, Status, RegisteredByID)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)`,
      [
        serviceNumber, firstName, lastName, rankCode, unitId, specialty, bloodType,
        birthDate, birthCity, enlistmentDate, callsign, clearanceLevel, weaponQualification,
        emergencyContact, serviceNotes, req.user.personnelId
      ]
    );
    return res.status(201).json({ soldierId: result.insertId });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// PATCH /api/soldiers/:id — Update soldier status, unit, or specialty (REGISTRAR only)
router.patch('/:id', requireAuth, requireRole('REGISTRAR'), async (req, res) => {
  try {
    const soldierId = Number(req.params.id);
    if (!Number.isInteger(soldierId) || soldierId <= 0) {
      return res.status(400).json({ error: 'Geçersiz asker ID.' });
    }
    const existing = await db.query('SELECT * FROM Soldiers WHERE SoldierID = ?', [soldierId]);
    if (!existing.length) {
      return res.status(404).json({ error: 'Asker kaydı bulunamadı.' });
    }
    const cur = existing[0];

    const nextRank = req.body.rankCode && VALID_RANKS.has(req.body.rankCode) ? req.body.rankCode : cur.RankCode;
    const nextUnit = req.body.unitId !== undefined ? Number(req.body.unitId) : cur.UnitID;
    const nextSpec = req.body.specialty && VALID_SPECIALTIES.has(req.body.specialty) ? req.body.specialty : cur.Specialty;
    const nextStatus = req.body.status && VALID_STATUSES.has(req.body.status) ? req.body.status : cur.Status;

    await db.query(
      'UPDATE Soldiers SET RankCode = ?, UnitID = ?, Specialty = ?, Status = ? WHERE SoldierID = ?',
      [nextRank, nextUnit, nextSpec, nextStatus, soldierId]
    );

    return res.json({ ok: true });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

module.exports = router;
