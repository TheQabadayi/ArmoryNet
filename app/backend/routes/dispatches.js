const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

// GET /api/dispatches — List convoy dispatches (role-scoped)
router.get('/', requireAuth, async (req, res) => {
  try {
    let sql = 'SELECT * FROM v_DispatchSummary';
    const params = [];

    if (req.user.role === 'COMMANDER') {
      sql += ' WHERE DestinationUnitID = ?';
      params.push(req.user.unitId);
    }
    sql += ' ORDER BY DispatchID DESC';

    const dispatches = await db.query(sql, params);

    let allocations = [];
    if (dispatches.length) {
      const ids = dispatches.map((d) => d.DispatchID);
      const placeholders = ids.map(() => '?').join(',');
      allocations = await db.query(
        `SELECT a.AllocationID, a.DispatchID, a.TicketID, a.ItemID, a.StockID, a.Quantity,
                i.ItemName, i.Category, i.UnitOfIssue, i.UnitWeightKg, s.LotNumber, s.ExpiryDate
           FROM Allocations a
           JOIN Items i ON i.ItemID = a.ItemID
           JOIN Stocks s ON s.StockID = a.StockID
          WHERE a.DispatchID IN (${placeholders})
            AND a.ReleasedAt IS NULL
          ORDER BY a.AllocationID ASC`,
        ids
      );
    }

    const byDispatch = new Map();
    for (const a of allocations) {
      if (!byDispatch.has(a.DispatchID)) byDispatch.set(a.DispatchID, []);
      byDispatch.get(a.DispatchID).push(a);
    }

    return res.json({
      dispatches: dispatches.map((d) => ({
        ...d,
        allocations: byDispatch.get(d.DispatchID) || []
      }))
    });
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

// GET /api/dispatches/queue — Approved supply orders waiting for dispatch (DISPATCHER & SYS_GENERAL)
router.get('/queue', requireAuth, requireRole('DISPATCHER', 'SYS_GENERAL'), async (req, res) => {
  try {
    const [assignedOrders, unassignedAllocations] = await Promise.all([
      db.query(
        `SELECT t.*,
                (SELECT COUNT(*) FROM Allocations a WHERE a.TicketID = t.TicketID AND a.DispatchID IS NULL AND a.ReleasedAt IS NULL) AS PendingAllocationCount
           FROM v_TicketOverview t
          WHERE t.Status IN ('APPROVED', 'DISPATCHED', 'IN_TRANSIT')
          ORDER BY FIELD(t.Priority, 'EMERGENCY', 'URGENT', 'PRIORITY', 'ROUTINE'), t.TicketID DESC`
      ),
      db.query(
        `SELECT a.AllocationID, a.StockID, a.TicketID, t.TicketNumber, t.SoldierCount, t.Priority,
                t.RequestingUnitID, u.UnitCode, u.UnitName, u.City,
                t.AssignedDispatcherID,
                a.DepotID, d.DepotCode, d.DepotName, d.DepotType,
                a.ItemID, i.ItemName, i.Category, i.UnitOfIssue, i.UnitWeightKg,
                a.Quantity, s.LotNumber, s.ExpiryDate
           FROM Allocations a
           JOIN SupplyTickets t ON t.TicketID = a.TicketID
           JOIN Units u ON u.UnitID = t.RequestingUnitID
           JOIN Depots d ON d.DepotID = a.DepotID
           JOIN Items i ON i.ItemID = a.ItemID
           JOIN Stocks s ON s.StockID = a.StockID
          WHERE a.DispatchID IS NULL
            AND a.ReleasedAt IS NULL
          ORDER BY a.TicketID DESC, a.DepotID ASC, a.AllocationID ASC`
      )
    ]);

    return res.json({ assignedOrders, unassignedAllocations });
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

// POST /api/dispatches — Dispatcher creates a convoy dispatch & attaches allocations from that depot (optionally dispatches immediately)
router.post('/', requireAuth, requireRole('DISPATCHER'), async (req, res) => {
  try {
    const ticketId = Number(req.body.ticketId);
    const originDepotId = Number(req.body.originDepotId);
    const convoyCode = String(req.body.convoyCode || '').trim().toUpperCase() || `CNV-${Math.floor(1000 + Math.random() * 9000)}`;
    const assignedSoldiers = Number(req.body.assignedSoldiers || 0);
    const plannedDeparture = String(req.body.plannedDeparture || '').trim().replace('T', ' ');
    const expectedArrival = String(req.body.expectedArrival || '').trim().replace('T', ' ');
    const dispatchImmediately = Boolean(req.body.dispatchImmediately);

    if (!Number.isInteger(ticketId) || ticketId <= 0 || !Number.isInteger(originDepotId) || originDepotId <= 0) {
      return res.status(400).json({ error: 'Talep ve çıkış tesisi seçimi zorunludur.' });
    }
    if (!plannedDeparture || !expectedArrival) {
      return res.status(400).json({ error: 'Planlanan çıkış ve tahmini varış tarihleri zorunludur.' });
    }

    let dispatchNumber;

    const result = await db.withTransaction(req.user.personnelId, async (conn) => {
      dispatchNumber = await db.nextDocumentNumber(conn, 'DSP');
      const [ins] = await conn.execute(
        `INSERT INTO Dispatches
           (DispatchNumber, TicketID, OriginDepotID, DispatcherID, ConvoyCode, AssignedSoldiers, PlannedDeparture, ExpectedArrival)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [dispatchNumber, ticketId, originDepotId, req.user.personnelId, convoyCode, assignedSoldiers, plannedDeparture, expectedArrival]
      );
      const dispatchId = ins.insertId;

      const [upd] = await conn.execute(
        `UPDATE Allocations
            SET DispatchID = ?
          WHERE TicketID = ?
            AND DepotID = ?
            AND DispatchID IS NULL
            AND ReleasedAt IS NULL`,
        [dispatchId, ticketId, originDepotId]
      );

      if (upd.affectedRows === 0) {
        const e = new Error('Bu talep ve çıkış tesisi için sevkiyata atanmamış rezervasyon bulunamadı.');
        e.httpStatus = 400;
        throw e;
      }

      if (dispatchImmediately) {
        await conn.execute(
          "UPDATE Dispatches SET Status = 'DISPATCHED', DispatchedAt = NOW() WHERE DispatchID = ?",
          [dispatchId]
        );
      }

      return { dispatchId, attachedCount: upd.affectedRows, status: dispatchImmediately ? 'DISPATCHED' : 'PLANNED' };
    });

    return res.status(201).json({ dispatchNumber, ...result });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    return db.handleDbError(err, req, res);
  }
});

// POST /api/dispatches/:id/dispatch — Move PLANNED -> DISPATCHED (trigger deducts QuantityOnHand once)
router.post('/:id/dispatch', requireAuth, requireRole('DISPATCHER'), async (req, res) => {
  try {
    const dispatchId = Number(req.params.id);
    if (!Number.isInteger(dispatchId) || dispatchId <= 0) {
      return res.status(400).json({ error: 'Geçersiz sevkiyat ID.' });
    }

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [rows] = await conn.execute('SELECT DispatchID FROM Dispatches WHERE DispatchID = ? FOR UPDATE', [dispatchId]);
      if (!rows.length) {
        const e = new Error('Sevkiyat kaydı bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }
      await conn.execute(
        "UPDATE Dispatches SET Status = 'DISPATCHED', DispatchedAt = NOW() WHERE DispatchID = ?",
        [dispatchId]
      );
    });

    return res.json({ ok: true, status: 'DISPATCHED' });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    return db.handleDbError(err, req, res);
  }
});

// POST /api/dispatches/:id/transit — Move DISPATCHED -> IN_TRANSIT (DISPATCHER only)
router.post('/:id/transit', requireAuth, requireRole('DISPATCHER'), async (req, res) => {
  try {
    const dispatchId = Number(req.params.id);
    if (!Number.isInteger(dispatchId) || dispatchId <= 0) {
      return res.status(400).json({ error: 'Geçersiz sevkiyat ID.' });
    }

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [rows] = await conn.execute('SELECT DispatchID FROM Dispatches WHERE DispatchID = ? FOR UPDATE', [dispatchId]);
      if (!rows.length) {
        const e = new Error('Sevkiyat kaydı bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }
      await conn.execute("UPDATE Dispatches SET Status = 'IN_TRANSIT' WHERE DispatchID = ?", [dispatchId]);
    });

    return res.json({ ok: true, status: 'IN_TRANSIT' });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    return db.handleDbError(err, req, res);
  }
});

// POST /api/dispatches/:id/deliver — Confirm delivery (Requesting Unit COMMANDER or DISPATCHER)
router.post('/:id/deliver', requireAuth, requireRole('COMMANDER', 'DISPATCHER'), async (req, res) => {
  try {
    const dispatchId = Number(req.params.id);
    if (!Number.isInteger(dispatchId) || dispatchId <= 0) {
      return res.status(400).json({ error: 'Geçersiz sevkiyat ID.' });
    }

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [rows] = await conn.execute(
        `SELECT d.DispatchID, t.RequestingUnitID, t.CommanderID
           FROM Dispatches d
           JOIN SupplyTickets t ON t.TicketID = d.TicketID
          WHERE d.DispatchID = ?
          FOR UPDATE`,
        [dispatchId]
      );
      if (!rows.length) {
        const e = new Error('Sevkiyat kaydı bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }
      const row = rows[0];

      if (req.user.role === 'COMMANDER' && Number(row.RequestingUnitID) !== Number(req.user.unitId)) {
        const e = new Error('Yalnızca kendi birliğinize gelen sevkiyatları teslim alabilirsiniz.');
        e.httpStatus = 403;
        throw e;
      }

      const receiverId = req.user.role === 'COMMANDER'
        ? req.user.personnelId
        : (req.body.receivedById ? Number(req.body.receivedById) : row.CommanderID);

      await conn.execute(
        `UPDATE Dispatches
            SET Status = 'DELIVERED',
                DeliveredAt = GREATEST(NOW(), DATE_ADD(DispatchedAt, INTERVAL 1 SECOND)),
                ReceivedByID = ?
          WHERE DispatchID = ?`,
        [receiverId, dispatchId]
      );
    });

    return res.json({ ok: true, status: 'DELIVERED' });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    return db.handleDbError(err, req, res);
  }
});

// POST /api/dispatches/:id/cancel — Cancel PLANNED dispatch and detach allocations (DISPATCHER only)
router.post('/:id/cancel', requireAuth, requireRole('DISPATCHER'), async (req, res) => {
  try {
    const dispatchId = Number(req.params.id);
    if (!Number.isInteger(dispatchId) || dispatchId <= 0) {
      return res.status(400).json({ error: 'Geçersiz sevkiyat ID.' });
    }

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [rows] = await conn.execute('SELECT Status FROM Dispatches WHERE DispatchID = ? FOR UPDATE', [dispatchId]);
      if (!rows.length) {
        const e = new Error('Sevkiyat kaydı bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }
      if (rows[0].Status !== 'PLANNED') {
        const e = new Error('Yalnızca PLANNED durumundaki sevkiyatlar iptal edilebilir.');
        e.httpStatus = 400;
        throw e;
      }
      await conn.execute('UPDATE Allocations SET DispatchID = NULL WHERE DispatchID = ? AND ReleasedAt IS NULL', [dispatchId]);
      await conn.execute("UPDATE Dispatches SET Status = 'CANCELLED' WHERE DispatchID = ?", [dispatchId]);
    });

    return res.json({ ok: true, status: 'CANCELLED' });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    return db.handleDbError(err, req, res);
  }
});

// POST /api/dispatches/:id/recall — Recall DISPATCHED/IN_TRANSIT convoy back to depot and restore stock (DISPATCHER only)
router.post('/:id/recall', requireAuth, requireRole('DISPATCHER'), async (req, res) => {
  try {
    const dispatchId = Number(req.params.id);
    if (!Number.isInteger(dispatchId) || dispatchId <= 0) {
      return res.status(400).json({ error: 'Geçersiz sevkiyat ID.' });
    }

    await db.withTransaction(req.user.personnelId, async (conn) => {
      const [rows] = await conn.execute('SELECT Status FROM Dispatches WHERE DispatchID = ? FOR UPDATE', [dispatchId]);
      if (!rows.length) {
        const e = new Error('Sevkiyat kaydı bulunamadı.');
        e.httpStatus = 404;
        throw e;
      }
      if (!['DISPATCHED', 'IN_TRANSIT'].includes(rows[0].Status)) {
        const e = new Error('Yalnızca DISPATCHED veya IN_TRANSIT durumundaki sevkiyatlar geri çağrılabilir.');
        e.httpStatus = 400;
        throw e;
      }
      await conn.execute("UPDATE Dispatches SET Status = 'RECALLED' WHERE DispatchID = ?", [dispatchId]);
    });

    return res.json({ ok: true, status: 'RECALLED' });
  } catch (err) {
    if (err.httpStatus) return res.status(err.httpStatus).json({ error: err.message });
    return db.handleDbError(err, req, res);
  }
});

module.exports = router;
