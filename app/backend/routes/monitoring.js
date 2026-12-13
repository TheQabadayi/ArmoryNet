const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { readDbErrorLogs } = require('../config/logger');
const { requireAuth, requireRole } = require('../middleware/auth');

// GET /api/monitoring/overview — Role-aware dashboard KPIs, Hangar, Ammunition & Tickets snapshot
router.get('/overview', requireAuth, async (req, res) => {
  try {
    const isUnitScoped = req.user.role === 'COMMANDER';

    const [
      [aircraftAgg],
      [tankAgg],
      [ammoAgg],
      [soldiersAgg],
      [pendingTickets],
      [activeDispatches],
      [lowStock],
      recentTickets,
      unitStrength,
      hangarAssets
    ] = await Promise.all([
      db.query("SELECT COALESCE(SUM(ReadyUnits), 0) AS ready, COALESCE(SUM(TotalUnits), 0) AS total FROM v_HangarSummary WHERE Category = 'AIRCRAFT'"),
      db.query("SELECT COALESCE(SUM(ReadyUnits), 0) AS ready, COALESCE(SUM(TotalUnits), 0) AS total FROM v_HangarSummary WHERE Category = 'TANK'"),
      db.query("SELECT COALESCE(SUM(Available), 0) AS available, COALESCE(SUM(QuantityOnHand), 0) AS onHand FROM v_LotAvailability WHERE Category = 'AMMUNITION' AND IsQuarantined = FALSE AND IsExpired = FALSE"),
      isUnitScoped
        ? db.query("SELECT COUNT(*) AS cnt FROM Soldiers WHERE UnitID = ? AND Status IN ('ACTIVE', 'DEPLOYED')", [req.user.unitId])
        : db.query("SELECT COUNT(*) AS cnt FROM Soldiers WHERE Status IN ('ACTIVE', 'DEPLOYED')"),
      isUnitScoped
        ? db.query("SELECT COUNT(*) AS cnt FROM SupplyTickets WHERE RequestingUnitID = ? AND Status IN ('DRAFT', 'PENDING', 'APPROVED')", [req.user.unitId])
        : db.query("SELECT COUNT(*) AS cnt FROM SupplyTickets WHERE Status = 'PENDING'"),
      isUnitScoped
        ? db.query("SELECT COUNT(*) AS cnt FROM v_DispatchSummary WHERE DestinationUnitID = ? AND Status IN ('PLANNED', 'DISPATCHED', 'IN_TRANSIT')", [req.user.unitId])
        : db.query("SELECT COUNT(*) AS cnt FROM Dispatches WHERE Status IN ('PLANNED', 'DISPATCHED', 'IN_TRANSIT')"),
      db.query('SELECT COUNT(*) AS cnt FROM v_DepotInventory WHERE IsBelowReorder = TRUE'),
      db.query(
        `SELECT * FROM v_TicketOverview
          ${isUnitScoped ? 'WHERE RequestingUnitID = ?' : ''}
          ORDER BY IsOverdue DESC, TicketID DESC
          LIMIT 8`,
        isUnitScoped ? [req.user.unitId] : []
      ),
      db.query(
        `SELECT u.UnitID, u.UnitCode, u.UnitName, u.UnitType, u.City, u.AuthorizedStrength,
                COUNT(CASE WHEN s.Status IN ('ACTIVE', 'DEPLOYED') THEN 1 END) AS RegisteredSoldiers,
                CONCAT(c.RankCode, ' ', c.FirstName, ' ', c.LastName) AS CommanderName
           FROM Units u
           LEFT JOIN Soldiers s ON s.UnitID = u.UnitID
           LEFT JOIN Personnel c ON c.PersonnelID = u.CommanderID
          ${isUnitScoped ? 'WHERE u.UnitID = ?' : ''}
          GROUP BY u.UnitID, u.UnitCode, u.UnitName, u.UnitType, u.City, u.AuthorizedStrength,
                   c.RankCode, c.FirstName, c.LastName
          ORDER BY u.UnitID ASC`,
        isUnitScoped ? [req.user.unitId] : []
      ),
      db.query('SELECT * FROM v_HangarSummary ORDER BY Category ASC, ReadyUnits DESC')
    ]);

    return res.json({
      kpis: {
        aircraftReady: Number(aircraftAgg.ready || 0),
        aircraftTotal: Number(aircraftAgg.total || 0),
        tankReady: Number(tankAgg.ready || 0),
        tankTotal: Number(tankAgg.total || 0),
        ammoAvailable: Number(ammoAgg.available || 0),
        ammoOnHand: Number(ammoAgg.onHand || 0),
        registeredSoldiers: Number(soldiersAgg.cnt || 0),
        pendingTickets: Number(pendingTickets.cnt || 0),
        activeDispatches: Number(activeDispatches.cnt || 0),
        belowReorder: Number(lowStock.cnt || 0)
      },
      recentTickets,
      unitStrength,
      hangarAssets
    });
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

// GET /api/monitoring/audit — SYS_GENERAL central monitoring: all tickets, ammunition, hangar, audit log & Winston DB error logs
router.get('/audit', requireAuth, requireRole('SYS_GENERAL'), async (req, res) => {
  try {
    const [tickets, hangar, ammunition, dispatches, auditLog, trace] = await Promise.all([
      db.query('SELECT * FROM v_TicketOverview ORDER BY TicketID DESC'),
      db.query('SELECT * FROM v_HangarSummary ORDER BY Category ASC, DepotCode ASC, ItemName ASC'),
      db.query(
        `SELECT * FROM v_LotAvailability
          WHERE Category = 'AMMUNITION'
          ORDER BY IsQuarantined ASC, IsExpired ASC, (ExpiryDate IS NULL) ASC, ExpiryDate ASC`
      ),
      db.query('SELECT * FROM v_DispatchSummary ORDER BY DispatchID DESC'),
      db.query(
        `SELECT l.*, CONCAT(p.RankCode, ' ', p.FirstName, ' ', p.LastName) AS ActorName
           FROM AuditLog l
           LEFT JOIN Personnel p ON p.PersonnelID = l.ChangedByID
          ORDER BY l.LogID DESC
          LIMIT 100`
      ),
      db.query(
        `SELECT t.TicketNumber, t.Status AS TicketStatus, t.SoldierCount, t.Priority,
                u.UnitCode, u.UnitName,
                i.Category, i.ItemName, ti.QuantityRequested, ti.QuantityApproved,
                s.LotNumber, d.DepotCode, d.DepotType, a.Quantity AS AllocatedQty,
                dsp.DispatchNumber, dsp.ConvoyCode, dsp.Status AS DispatchStatus,
                dsp.DispatchedAt, dsp.DeliveredAt
           FROM SupplyTickets t
           JOIN Units u ON u.UnitID = t.RequestingUnitID
           JOIN TicketItems ti ON ti.TicketID = t.TicketID
           JOIN Items i ON i.ItemID = ti.ItemID
           LEFT JOIN Allocations a ON a.TicketItemID = ti.TicketItemID AND a.ReleasedAt IS NULL
           LEFT JOIN Stocks s ON s.StockID = a.StockID
           LEFT JOIN Depots d ON d.DepotID = a.DepotID
           LEFT JOIN Dispatches dsp ON dsp.DispatchID = a.DispatchID
          ORDER BY t.TicketID DESC, ti.TicketItemID ASC
          LIMIT 200`
      )
    ]);

    const winstonDbErrors = readDbErrorLogs({ errno: 'ALL', limit: 100 });

    return res.json({
      tickets,
      hangar,
      ammunition,
      dispatches,
      auditLog,
      trace,
      dbErrorLogs: winstonDbErrors.logs,
      dbErrorStats: winstonDbErrors.stats
    });
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

// GET /api/monitoring/db-errors — SYS_GENERAL live Winston DB error log feed (1062 / 1451)
router.get('/db-errors', requireAuth, requireRole('SYS_GENERAL'), (req, res) => {
  try {
    const errno = typeof req.query.errno === 'string' ? req.query.errno : 'ALL';
    const limit = req.query.limit;
    const result = readDbErrorLogs({ errno, limit });
    return res.json(result);
  } catch (err) {
    return db.handleDbError(err, req, res);
  }
});

module.exports = router;
