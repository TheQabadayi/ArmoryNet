const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authStore = require('../models/authStore');
const { requireAuth, requireRole } = require('../middleware/auth');
const { invalidateAllUserSessions, maskServiceNumber } = require('../config/security');

const VALID_ROLES = new Set(['REGISTRAR', 'COMMANDER', 'SYS_GENERAL', 'DISPATCHER']);
const VALID_RANKS = new Set(['LT', 'CPT', 'MAJ', 'LTC', 'COL', 'BG', 'MG', 'GEN']);
const VALID_CLEARANCES = new Set(['CONFIDENTIAL', 'SECRET', 'TOP_SECRET']);
const VALID_STATUSES = new Set(['ACTIVE', 'ON_LEAVE', 'DISCHARGED']);

// GET /api/command/units — List military units with active soldier counts & commander
router.get('/units', requireAuth, async (req, res) => {
  try {
    const units = await db.query(
      `SELECT u.UnitID, u.UnitCode, u.UnitName, u.UnitType, u.City, u.Region,
              u.CommanderID, u.AuthorizedStrength, u.IsActive,
              CONCAT(c.RankCode, ' ', c.FirstName, ' ', c.LastName) AS CommanderName,
              (SELECT COUNT(*) FROM Soldiers s WHERE s.UnitID = u.UnitID AND s.Status IN ('ACTIVE', 'DEPLOYED')) AS RegisteredSoldiers
         FROM Units u
         LEFT JOIN Personnel c ON c.PersonnelID = u.CommanderID
        ORDER BY u.UnitID ASC`
    );
    return res.json({ units });
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

// GET /api/command/dispatchers — Active dispatchers list for SYS_GENERAL approval assignment
router.get('/dispatchers', requireAuth, async (req, res) => {
  try {
    const dispatchers = await db.query(
      `SELECT p.PersonnelID, p.RankCode, p.FirstName, p.LastName, p.UnitID, u.UnitCode, u.UnitName,
              (SELECT COUNT(*) FROM SupplyTickets t WHERE t.AssignedDispatcherID = p.PersonnelID AND t.Status IN ('APPROVED', 'DISPATCHED', 'IN_TRANSIT')) AS ActiveAssignments
         FROM Personnel p
         JOIN Units u ON u.UnitID = p.UnitID
        WHERE p.Role = 'DISPATCHER'
          AND p.Status = 'ACTIVE'
        ORDER BY p.PersonnelID ASC`
    );
    return res.json({ dispatchers });
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

// GET /api/command/personnel — List 4-role personnel roster
router.get('/personnel', requireAuth, async (req, res) => {
  try {
    const rows = await db.query(
      `SELECT p.PersonnelID, p.ServiceNumber, p.FirstName, p.LastName, p.RankCode,
              p.Role, p.UnitID, p.ClearanceLevel, p.Status, p.CreatedAt,
              u.UnitCode, u.UnitName,
              (u.CommanderID = p.PersonnelID) AS IsAssignedCommander,
              CONCAT(r.RankCode, ' ', r.FirstName, ' ', r.LastName) AS RegisteredByName
         FROM Personnel p
         JOIN Units u ON u.UnitID = p.UnitID
         LEFT JOIN Personnel r ON r.PersonnelID = p.RegisteredByID
        ORDER BY FIELD(p.Role, 'SYS_GENERAL', 'COMMANDER', 'REGISTRAR', 'DISPATCHER'), p.PersonnelID ASC`
    );

    const personnel = rows.map((p) => ({
      ...p,
      ServiceNumber: req.user.role === 'SYS_GENERAL' ? p.ServiceNumber : maskServiceNumber(p.ServiceNumber)
    }));

    return res.json({ personnel });
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

// POST /api/command/commanders — Register a new Commander (or 4-role personnel) by SYS_GENERAL
router.post('/commanders', requireAuth, requireRole('SYS_GENERAL'), async (req, res) => {
  try {
    const serviceNumber = String(req.body.serviceNumber || '').trim().toUpperCase();
    const firstName = String(req.body.firstName || '').trim();
    const lastName = String(req.body.lastName || '').trim();
    const rankCode = req.body.rankCode || 'COL';
    const role = VALID_ROLES.has(req.body.role) ? req.body.role : 'COMMANDER';
    const unitId = Number(req.body.unitId);
    const clearanceLevel = VALID_CLEARANCES.has(req.body.clearanceLevel) ? req.body.clearanceLevel : 'SECRET';
    const assignAsUnitCommander = Boolean(req.body.assignAsUnitCommander);
    const loginPassword = typeof req.body.loginPassword === 'string' ? req.body.loginPassword : '';

    if (serviceNumber.length !== 10) {
      return res.status(400).json({ error: 'Sicil numarası tam olarak 10 karakter olmalıdır (örn: AN20260020).' });
    }
    if (!firstName || !lastName || !VALID_RANKS.has(rankCode) || !Number.isInteger(unitId) || unitId <= 0) {
      return res.status(400).json({ error: 'Ad, soyad, rütbe ve birlik bilgisi zorunludur.' });
    }
    if (loginPassword) {
      const pwErr = authStore.validatePasswordStrength(loginPassword);
      if (pwErr) return res.status(400).json({ error: pwErr });
    }

    const personnelId = await db.withTransaction(req.user.personnelId, async (conn) => {
      const [result] = await conn.execute(
        `INSERT INTO Personnel
           (ServiceNumber, FirstName, LastName, RankCode, Role, UnitID, ClearanceLevel, Status, RegisteredByID)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)`,
        [serviceNumber, firstName, lastName, rankCode, role, unitId, clearanceLevel, req.user.personnelId]
      );
      const newId = result.insertId;

      if (role === 'COMMANDER' && assignAsUnitCommander) {
        await conn.execute('UPDATE Units SET CommanderID = ? WHERE UnitID = ?', [newId, unitId]);
      }

      await conn.execute(
        `INSERT INTO AuditLog (EntityType, EntityID, FieldName, OldValue, NewValue, ChangedByID)
         VALUES ('Personnel', ?, 'Registered', NULL, ?, ?)`,
        [newId, `${role} (${serviceNumber})`, req.user.personnelId]
      );

      return newId;
    });

    if (loginPassword) {
      authStore.registerCredential({
        username: serviceNumber,
        serviceNumber,
        label: `${rankCode} ${firstName} ${lastName} (${role})`,
        password: loginPassword
      });
    }

    return res.status(201).json({ personnelId, serviceNumber, role });
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

// PATCH /api/command/personnel/:id — Update personnel status/clearance/unit (SYS_GENERAL only)
router.patch('/personnel/:id', requireAuth, requireRole('SYS_GENERAL'), async (req, res) => {
  try {
    const personnelId = Number(req.params.id);
    if (!Number.isInteger(personnelId) || personnelId <= 0) {
      return res.status(400).json({ error: 'Geçersiz personel ID.' });
    }
    const existing = await db.query('SELECT * FROM Personnel WHERE PersonnelID = ?', [personnelId]);
    if (!existing.length) return res.status(404).json({ error: 'Personel bulunamadı.' });
    const cur = existing[0];

    const nextRank = req.body.rankCode && VALID_RANKS.has(req.body.rankCode) ? req.body.rankCode : cur.RankCode;
    const nextRole = req.body.role && VALID_ROLES.has(req.body.role) ? req.body.role : cur.Role;
    const nextUnit = req.body.unitId !== undefined ? Number(req.body.unitId) : cur.UnitID;
    const nextClearance = req.body.clearanceLevel && VALID_CLEARANCES.has(req.body.clearanceLevel) ? req.body.clearanceLevel : cur.ClearanceLevel;
    const nextStatus = req.body.status && VALID_STATUSES.has(req.body.status) ? req.body.status : cur.Status;

    await db.withActor(req.user.personnelId, async (conn) => {
      await conn.execute('CALL sp_update_personnel(?, ?, ?, ?, ?, ?)', [
        personnelId,
        nextRank,
        nextRole,
        nextUnit,
        nextClearance,
        nextStatus
      ]);
    });

    if (nextStatus !== 'ACTIVE' || Number(nextUnit) !== Number(cur.UnitID)) {
      invalidateAllUserSessions(personnelId, req.sessionStore);
    }

    return res.json({ ok: true });
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

// PATCH /api/command/units/:id/commander — Assign unit commander (SYS_GENERAL only)
router.patch('/units/:id/commander', requireAuth, requireRole('SYS_GENERAL'), async (req, res) => {
  try {
    const unitId = Number(req.params.id);
    const commanderId = req.body.commanderId ? Number(req.body.commanderId) : null;
    if (!Number.isInteger(unitId) || unitId <= 0) {
      return res.status(400).json({ error: 'Geçersiz birlik ID.' });
    }

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [unitRows] = await conn.execute('SELECT CommanderID FROM Units WHERE UnitID = ? FOR UPDATE', [unitId]);
      if (!unitRows.length) {
        const e = new Error('Birlik bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }

      if (commanderId !== null) {
        const [candRows] = await conn.execute(
          'SELECT PersonnelID, RankCode, Role, UnitID, ClearanceLevel, Status FROM Personnel WHERE PersonnelID = ? FOR UPDATE',
          [commanderId]
        );
        if (!candRows.length) {
          const e = new Error('Atanacak komutan bulunamadı.');
          e.httpStatus = 404;
          throw e;
        }
        const cand = candRows[0];
        if (cand.Status !== 'ACTIVE' || !['COMMANDER', 'SYS_GENERAL'].includes(cand.Role)) {
          const e = new Error('Yalnızca aktif COMMANDER veya SYS_GENERAL birlik komutanı olarak atanabilir.');
          e.httpStatus = 400;
          throw e;
        }
        if (Number(cand.UnitID) !== unitId) {
          await conn.execute('CALL sp_update_personnel(?, ?, ?, ?, ?, ?)', [
            commanderId,
            cand.RankCode,
            cand.Role,
            unitId,
            cand.ClearanceLevel,
            cand.Status
          ]);
          invalidateAllUserSessions(commanderId, req.sessionStore);
        }
      }

      await conn.execute('UPDATE Units SET CommanderID = ? WHERE UnitID = ?', [commanderId, unitId]);
      await conn.execute(
        `INSERT INTO AuditLog (EntityType, EntityID, FieldName, OldValue, NewValue, ChangedByID)
         VALUES ('Units', ?, 'CommanderID', ?, ?, ?)`,
        [unitId, unitRows[0].CommanderID ? String(unitRows[0].CommanderID) : null, commanderId ? String(commanderId) : null, req.user.personnelId]
      );
    });

    return res.json({ ok: true });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    return db.handleDbError(err, req, res);
  }
});

module.exports = router;
