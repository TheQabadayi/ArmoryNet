const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const VALID_PRIORITIES = new Set(['ROUTINE', 'PRIORITY', 'URGENT', 'EMERGENCY']);
const VALID_STATUSES = new Set(['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED']);

// GET /api/tickets — List supply tickets scoped by role
router.get('/', requireAuth, async (req, res) => {
  try {
    const conditions = [];
    const params = [];

    if (req.user.role === 'COMMANDER') {
      conditions.push('t.RequestingUnitID = ?');
      params.push(req.user.unitId);
    } else if (req.user.role === 'DISPATCHER') {
      conditions.push("t.Status IN ('APPROVED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED')");
    }

    if (req.query.status && VALID_STATUSES.has(req.query.status)) {
      conditions.push('t.Status = ?');
      params.push(req.query.status);
    }
    if (req.query.priority && VALID_PRIORITIES.has(req.query.priority)) {
      conditions.push('t.Priority = ?');
      params.push(req.query.priority);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const tickets = await db.query(
      `SELECT * FROM v_TicketOverview t ${whereClause} ORDER BY t.TicketID DESC`,
      params
    );

    return res.json({ tickets });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// GET /api/tickets/:id — Full ticket detail with items, allocations, dispatches & candidate stock
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({ error: 'Geçersiz talep ID.' });
    }

    const rows = await db.query('SELECT * FROM v_TicketOverview WHERE TicketID = ?', [ticketId]);
    if (!rows.length) {
      return res.status(404).json({ error: 'Tedarik talebi bulunamadı.' });
    }
    const ticket = rows[0];

    if (req.user.role === 'COMMANDER' && Number(ticket.RequestingUnitID) !== Number(req.user.unitId)) {
      return res.status(403).json({ error: 'Yalnızca kendi birliğinize ait tedarik taleplerini görüntüleyebilirsiniz.' });
    }

    const [items, allocations, dispatches] = await Promise.all([
      db.query(
        `SELECT ti.*, i.NSN, i.ItemName, i.Category, i.UnitOfIssue, i.UnitWeightKg, i.IsHazardous
           FROM TicketItems ti
           JOIN Items i ON i.ItemID = ti.ItemID
          WHERE ti.TicketID = ?
          ORDER BY ti.TicketItemID ASC`,
        [ticketId]
      ),
      db.query(
        `SELECT a.*, i.ItemName, i.Category, i.UnitOfIssue, s.LotNumber, s.ExpiryDate,
                d.DepotCode, d.DepotName, d.DepotType,
                dsp.DispatchNumber, dsp.ConvoyCode, dsp.Status AS DispatchStatus,
                CONCAT(ap.RankCode, ' ', ap.FirstName, ' ', ap.LastName) AS AllocatedByName
           FROM Allocations a
           JOIN Items i ON i.ItemID = a.ItemID
           JOIN Stocks s ON s.StockID = a.StockID
           JOIN Depots d ON d.DepotID = a.DepotID
           JOIN Personnel ap ON ap.PersonnelID = a.AllocatedByID
           LEFT JOIN Dispatches dsp ON dsp.DispatchID = a.DispatchID
          WHERE a.TicketID = ?
          ORDER BY a.AllocationID ASC`,
        [ticketId]
      ),
      db.query(
        'SELECT * FROM v_DispatchSummary WHERE TicketID = ? ORDER BY DispatchID DESC',
        [ticketId]
      )
    ]);

    let candidateLots = [];
    if (items.length && (req.user.role === 'SYS_GENERAL' || req.user.role === 'REGISTRAR')) {
      const itemIds = items.map((l) => l.ItemID);
      const placeholders = itemIds.map(() => '?').join(',');
      candidateLots = await db.query(
        `SELECT * FROM v_LotAvailability
          WHERE ItemID IN (${placeholders})
          ORDER BY ItemID ASC, IsQuarantined ASC, IsExpired ASC, (ExpiryDate IS NULL) ASC, ExpiryDate ASC, StockID ASC`,
        itemIds
      );
    }

    return res.json({ ticket, items, allocations, dispatches, candidateLots });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// POST /api/tickets — Commander creates a Supply Ticket (with SoldierCount + Hangar/Ammo items)
router.post('/', requireAuth, requireRole('COMMANDER'), async (req, res) => {
  try {
    const { priority, requiredByDate, justification, soldierCount, items, submitNow } = req.body;
    const prio = VALID_PRIORITIES.has(priority) ? priority : 'ROUTINE';
    const justif = typeof justification === 'string' ? justification.trim() : '';
    const soldiers = Number(soldierCount);

    if (!requiredByDate || !justif) {
      return res.status(400).json({ error: 'Gerekli tarih ve görev gerekçesi zorunludur.' });
    }
    if (!Number.isInteger(soldiers) || soldiers < 0 || soldiers > 10000) {
      return res.status(400).json({ error: 'Konvoy asker sayısı geçerli bir tam sayı olmalıdır.' });
    }
    if (!Array.isArray(items) || items.length < 1 || items.length > 25) {
      return res.status(400).json({ error: 'Talep en az 1, en fazla 25 envanter kalemi içermelidir.' });
    }

    const ticketNumber = `TCK-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const ticketId = await db.withTransaction(req.user.personnelId, async (conn) => {
      const [result] = await conn.execute(
        `INSERT INTO SupplyTickets
           (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [ticketNumber, req.user.unitId, req.user.personnelId, soldiers, prio, requiredByDate, justif]
      );
      const newId = result.insertId;

      for (const line of items) {
        const itemId = Number(line.itemId);
        const qty = Number(line.quantityRequested);
        await conn.execute(
          'INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (?, ?, ?)',
          [newId, itemId, qty]
        );
      }

      if (submitNow) {
        await conn.execute(
          "UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = NOW() WHERE TicketID = ?",
          [newId]
        );
      }

      return newId;
    });

    return res.status(201).json({ ticketId, ticketNumber, status: submitNow ? 'PENDING' : 'DRAFT' });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// PATCH /api/tickets/:id — Edit DRAFT supply ticket (COMMANDER only)
router.patch('/:id', requireAuth, requireRole('COMMANDER'), async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({ error: 'Geçersiz talep ID.' });
    }
    const { priority, requiredByDate, justification, soldierCount, addLine, updateLines } = req.body;

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [rows] = await conn.execute(
        'SELECT TicketID, RequestingUnitID, Status FROM SupplyTickets WHERE TicketID = ? FOR UPDATE',
        [ticketId]
      );
      if (!rows.length) {
        const e = new Error('Tedarik talebi bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }
      if (Number(rows[0].RequestingUnitID) !== Number(req.user.unitId)) {
        const e = new Error('Yalnızca kendi birliğinize ait taslak talepleri düzenleyebilirsiniz.');
        e.httpStatus = 403;
        throw e;
      }
      if (rows[0].Status !== 'DRAFT') {
        const e = new Error('Yalnızca DRAFT durumundaki talepler düzenlenebilir.');
        e.httpStatus = 400;
        throw e;
      }

      if (priority || requiredByDate || justification || soldierCount !== undefined) {
        await conn.execute(
          `UPDATE SupplyTickets
              SET Priority = COALESCE(?, Priority),
                  RequiredByDate = COALESCE(?, RequiredByDate),
                  Justification = COALESCE(?, Justification),
                  SoldierCount = COALESCE(?, SoldierCount)
            WHERE TicketID = ?`,
          [
            VALID_PRIORITIES.has(priority) ? priority : null,
            requiredByDate || null,
            typeof justification === 'string' && justification.trim() ? justification.trim() : null,
            soldierCount !== undefined ? Number(soldierCount) : null,
            ticketId
          ]
        );
      }

      if (addLine && addLine.itemId !== undefined) {
        await conn.execute(
          'INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (?, ?, ?)',
          [ticketId, Number(addLine.itemId), Number(addLine.quantityRequested)]
        );
      }

      if (Array.isArray(updateLines)) {
        for (const line of updateLines) {
          await conn.execute(
            'UPDATE TicketItems SET QuantityRequested = ? WHERE TicketItemID = ? AND TicketID = ?',
            [Number(line.quantityRequested), Number(line.ticketItemId), ticketId]
          );
        }
      }
    });

    return res.json({ ok: true });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// POST /api/tickets/:id/submit — Commander submits DRAFT -> PENDING to SYS_GENERAL
router.post('/:id/submit', requireAuth, requireRole('COMMANDER'), async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({ error: 'Geçersiz talep ID.' });
    }

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [rows] = await conn.execute(
        'SELECT TicketID, RequestingUnitID FROM SupplyTickets WHERE TicketID = ? FOR UPDATE',
        [ticketId]
      );
      if (!rows.length) {
        const e = new Error('Tedarik talebi bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }
      if (Number(rows[0].RequestingUnitID) !== Number(req.user.unitId)) {
        const e = new Error('Yalnızca kendi birliğinize ait talepleri onaya gönderebilirsiniz.');
        e.httpStatus = 403;
        throw e;
      }
      await conn.execute(
        "UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = NOW() WHERE TicketID = ?",
        [ticketId]
      );
    });

    return res.json({ ok: true, status: 'PENDING' });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// POST /api/tickets/:id/approve — SYS_GENERAL approves ticket, reserves Hangar/Ammo stock & assigns to DISPATCHER
router.post('/:id/approve', requireAuth, requireRole('SYS_GENERAL'), async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    const dispatcherId = Number(req.body.dispatcherId);
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({ error: 'Geçersiz talep ID.' });
    }
    if (!Number.isInteger(dispatcherId) || dispatcherId <= 0) {
      return res.status(400).json({ error: 'Onay sırasında bir Dağıtıcı (Dispatcher) seçilmelidir.' });
    }

    const customApprovals = Array.isArray(req.body.approvals) ? req.body.approvals : null;

    if (!customApprovals || customApprovals.length === 0) {
      await db.query('CALL sp_approve_ticket(?, ?, ?)', [ticketId, req.user.personnelId, dispatcherId]);
      return res.json({ ok: true, status: 'APPROVED', assignedDispatcherId: dispatcherId });
    }

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [tRows] = await conn.execute(
        'SELECT TicketID, Status FROM SupplyTickets WHERE TicketID = ? FOR UPDATE',
        [ticketId]
      );
      if (!tRows.length) {
        const e = new Error('Tedarik talebi bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }
      if (tRows[0].Status !== 'PENDING') {
        const e = new Error('Yalnızca PENDING durumundaki talepler onaylanabilir.');
        e.httpStatus = 400;
        throw e;
      }

      const [lineRows] = await conn.execute(
        'SELECT TicketItemID, ItemID, QuantityRequested FROM TicketItems WHERE TicketID = ? ORDER BY TicketItemID ASC',
        [ticketId]
      );

      const approvalMap = new Map();
      for (const entry of customApprovals) {
        approvalMap.set(Number(entry.ticketItemId), Number(entry.quantityApproved));
      }

      let totalApproved = 0;
      for (const line of lineRows) {
        const qtyApproved = approvalMap.has(line.TicketItemID)
          ? approvalMap.get(line.TicketItemID)
          : line.QuantityRequested;
        if (!Number.isInteger(qtyApproved) || qtyApproved < 0) {
          const e = new Error('Onay miktarı 0 ile talep miktarı arasında bir tam sayı olmalıdır.');
          e.httpStatus = 400;
          throw e;
        }
        await conn.execute(
          'UPDATE TicketItems SET QuantityApproved = ? WHERE TicketItemID = ?',
          [qtyApproved, line.TicketItemID]
        );
        line.QuantityApproved = qtyApproved;
        totalApproved += qtyApproved;
      }

      if (totalApproved === 0) {
        const e = new Error('En az bir kalem için onay miktarı 0 dan büyük olmalıdır. Reddetmek için Ret seçeneğini kullanın.');
        e.httpStatus = 400;
        throw e;
      }

      const [upd] = await conn.execute(
        `UPDATE SupplyTickets
            SET Status = 'APPROVED', ApprovedByID = ?, AssignedDispatcherID = ?, DecidedAt = NOW()
          WHERE TicketID = ? AND Status = 'PENDING'`,
        [req.user.personnelId, dispatcherId, ticketId]
      );
      if (upd.affectedRows !== 1) {
        const e = new Error('Eşzamanlı işlem tespit edildi: Talep artık PENDING durumunda değil.');
        e.httpStatus = 409;
        throw e;
      }

      for (const line of lineRows) {
        let remaining = line.QuantityApproved;
        if (remaining === 0) continue;

        const [lots] = await conn.execute(
          `SELECT s.StockID, s.DepotID, s.QuantityOnHand
             FROM Stocks s
             JOIN Depots d ON d.DepotID = s.DepotID
            WHERE s.ItemID = ?
              AND d.IsActive = TRUE
              AND s.IsQuarantined = FALSE
              AND (s.ExpiryDate IS NULL OR s.ExpiryDate > CURRENT_DATE)
              AND s.QuantityOnHand > 0
            ORDER BY (s.ExpiryDate IS NULL) ASC, s.ExpiryDate ASC, s.StockID ASC
            FOR UPDATE`,
          [line.ItemID]
        );

        for (const lot of lots) {
          if (remaining === 0) break;
          const [resRows] = await conn.execute(
            `SELECT COALESCE(SUM(a.Quantity), 0) AS ReservedQty
               FROM Allocations a
               LEFT JOIN Dispatches d ON d.DispatchID = a.DispatchID
              WHERE a.StockID = ?
                AND a.ReleasedAt IS NULL
                AND (a.DispatchID IS NULL OR d.Status = 'PLANNED')`,
            [lot.StockID]
          );
          const available = Number(lot.QuantityOnHand) - Number(resRows[0].ReservedQty);
          if (available > 0) {
            const take = Math.min(remaining, available);
            await conn.execute(
              `INSERT INTO Allocations
                 (TicketItemID, TicketID, ItemID, StockID, DepotID, DispatchID, Quantity, AllocatedByID)
               VALUES (?, ?, ?, ?, ?, NULL, ?, ?)`,
              [line.TicketItemID, ticketId, line.ItemID, lot.StockID, lot.DepotID, take, req.user.personnelId]
            );
            remaining -= take;
          }
        }

        if (remaining > 0) {
          const e = new Error('Onaylanan miktarı karşılayacak yeterli hangar veya mühimmat stoğu bulunmamaktadır.');
          e.httpStatus = 409;
          throw e;
        }
      }
    });

    return res.json({ ok: true, status: 'APPROVED', assignedDispatcherId: dispatcherId });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// POST /api/tickets/:id/reject — SYS_GENERAL rejects ticket with reason
router.post('/:id/reject', requireAuth, requireRole('SYS_GENERAL'), async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    const reason = typeof req.body.rejectionReason === 'string' ? req.body.rejectionReason.trim() : '';
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({ error: 'Geçersiz talep ID.' });
    }
    if (!reason) {
      return res.status(400).json({ error: 'Ret gerekçesi boş bırakılamaz.' });
    }

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [rows] = await conn.execute('SELECT Status FROM SupplyTickets WHERE TicketID = ? FOR UPDATE', [ticketId]);
      if (!rows.length) {
        const e = new Error('Tedarik talebi bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }
      await conn.execute(
        `UPDATE SupplyTickets
            SET Status = 'REJECTED', ApprovedByID = ?, DecidedAt = NOW(), RejectionReason = ?
          WHERE TicketID = ?`,
        [req.user.personnelId, reason, ticketId]
      );
    });

    return res.json({ ok: true, status: 'REJECTED' });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// POST /api/tickets/:id/cancel — Cancel before dispatch (COMMANDER for own unit, or SYS_GENERAL)
router.post('/:id/cancel', requireAuth, requireRole('COMMANDER', 'SYS_GENERAL'), async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({ error: 'Geçersiz talep ID.' });
    }
    const rows = await db.query('SELECT RequestingUnitID FROM SupplyTickets WHERE TicketID = ?', [ticketId]);
    if (!rows.length) {
      return res.status(404).json({ error: 'Tedarik talebi bulunamadı.' });
    }
    if (req.user.role === 'COMMANDER' && Number(rows[0].RequestingUnitID) !== Number(req.user.unitId)) {
      return res.status(403).json({ error: 'Yalnızca kendi birliğinize ait talepleri iptal edebilirsiniz.' });
    }

    await db.query('CALL sp_cancel_ticket(?, ?)', [ticketId, req.user.personnelId]);
    return res.json({ ok: true, status: 'CANCELLED' });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

module.exports = router;
