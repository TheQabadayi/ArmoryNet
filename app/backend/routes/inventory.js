const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { requireAuth, requireRole } = require('../middleware/auth');

const VALID_CATEGORIES = new Set(['AIRCRAFT', 'TANK', 'AMMUNITION']);
const VALID_UNITS = new Set(['UNIT', 'CRATE', 'PACK']);

// GET /api/inventory/depots — List Hangar & Ammunition Depot facilities
router.get('/depots', requireAuth, async (req, res) => {
  try {
    const depots = await db.query(
      `SELECT d.*, u.UnitCode, u.UnitName AS OperatingUnitName,
              CONCAT(p.RankCode, ' ', p.FirstName, ' ', p.LastName) AS ManagerName
         FROM Depots d
         JOIN Units u ON u.UnitID = d.OperatingUnitID
         JOIN Personnel p ON p.PersonnelID = d.ManagerID
        WHERE d.IsActive = TRUE
        ORDER BY d.DepotType ASC, d.DepotID ASC`
    );
    return res.json({ depots });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// GET /api/inventory/items — Catalog (AIRCRAFT, TANK, AMMUNITION) with live total available count
router.get('/items', requireAuth, async (req, res) => {
  try {
    const category = typeof req.query.category === 'string' && VALID_CATEGORIES.has(req.query.category)
      ? req.query.category
      : null;

    const sql = `
      SELECT i.*,
             COALESCE(SUM(CASE WHEN v.IsQuarantined = FALSE AND v.IsExpired = FALSE THEN v.QuantityOnHand ELSE 0 END), 0) AS TotalOnHand,
             COALESCE(SUM(CASE WHEN v.IsQuarantined = FALSE AND v.IsExpired = FALSE THEN v.ReservedQuantity ELSE 0 END), 0) AS TotalReserved,
             COALESCE(SUM(CASE WHEN v.IsQuarantined = FALSE AND v.IsExpired = FALSE THEN v.Available ELSE 0 END), 0) AS TotalAvailable
        FROM Items i
        LEFT JOIN v_LotAvailability v ON v.ItemID = i.ItemID
       WHERE i.IsActive = TRUE
         ${category ? 'AND i.Category = ?' : ''}
       GROUP BY i.ItemID
       ORDER BY FIELD(i.Category, 'AIRCRAFT', 'TANK', 'AMMUNITION'), i.ItemName ASC
    `;
    const items = await db.query(sql, category ? [category] : []);
    return res.json({ items });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// GET /api/inventory/stocks — Full Hangar + Ammunition lot listing + depot summary + hangar summary
router.get('/stocks', requireAuth, async (req, res) => {
  try {
    const depotType = req.query.depotType;
    const category = req.query.category;

    const conditions = [];
    const params = [];
    if (depotType === 'HANGAR' || depotType === 'AMMUNITION_DEPOT') {
      conditions.push('v.DepotType = ?');
      params.push(depotType);
    }
    if (VALID_CATEGORIES.has(category)) {
      conditions.push('v.Category = ?');
      params.push(category);
    }
    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [lots, depotSummary, hangarSummary] = await Promise.all([
      db.query(
        `SELECT v.*,
                CONCAT(p.RankCode, ' ', p.FirstName, ' ', p.LastName) AS ReceivedByName
           FROM v_LotAvailability v
           JOIN Stocks s ON s.StockID = v.StockID
           JOIN Personnel p ON p.PersonnelID = s.ReceivedByID
          ${whereClause}
          ORDER BY v.DepotType ASC, v.IsQuarantined ASC, v.IsExpired ASC,
                   (v.ExpiryDate IS NULL) ASC, v.ExpiryDate ASC, v.StockID DESC`,
        params
      ),
      db.query('SELECT * FROM v_DepotInventory ORDER BY IsBelowReorder DESC, DepotType ASC, Category ASC, ItemName ASC'),
      db.query('SELECT * FROM v_HangarSummary ORDER BY Category ASC, DepotCode ASC, ItemName ASC')
    ]);

    return res.json({ lots, depotSummary, hangarSummary });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// GET /api/inventory/items/:id — Single asset full 3D inspect dossier + live hangar/depot lots (All 4 roles)
router.get('/items/:id', requireAuth, async (req, res) => {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: 'Geçersiz envanter kalemi ID.' });
    }
    const [items, lots] = await Promise.all([
      db.query(
        `SELECT i.*,
                COALESCE(SUM(CASE WHEN v.IsQuarantined = FALSE AND v.IsExpired = FALSE THEN v.QuantityOnHand ELSE 0 END), 0) AS TotalOnHand,
                COALESCE(SUM(CASE WHEN v.IsQuarantined = FALSE AND v.IsExpired = FALSE THEN v.ReservedQuantity ELSE 0 END), 0) AS TotalReserved,
                COALESCE(SUM(CASE WHEN v.IsQuarantined = FALSE AND v.IsExpired = FALSE THEN v.Available ELSE 0 END), 0) AS TotalAvailable,
                COALESCE(SUM(CASE WHEN v.IsQuarantined = TRUE THEN v.QuantityOnHand ELSE 0 END), 0) AS MaintenanceUnits
           FROM Items i
           LEFT JOIN v_LotAvailability v ON v.ItemID = i.ItemID
          WHERE i.ItemID = ?
          GROUP BY i.ItemID`,
        [itemId]
      ),
      db.query(
        `SELECT v.StockID, v.DepotID, v.DepotCode, v.DepotName, v.DepotType, v.LotNumber,
                v.ReceivedQuantity, v.QuantityOnHand, v.ReservedQuantity, v.Available,
                v.ReceivedDate, v.ExpiryDate, v.DaysToExpiry, v.IsQuarantined, v.IsExpired
           FROM v_LotAvailability v
          WHERE v.ItemID = ?
          ORDER BY v.IsQuarantined ASC, (v.ExpiryDate IS NULL) ASC, v.ExpiryDate ASC, v.StockID ASC`,
        [itemId]
      )
    ]);
    if (!items.length) {
      return res.status(404).json({ error: 'Envanter kalemi bulunamadı.' });
    }
    return res.json({ item: items[0], lots });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// POST /api/inventory/items — Add a new catalog item (REGISTRAR only)
router.post('/items', requireAuth, requireRole('REGISTRAR'), async (req, res) => {
  try {
    const {
      nsn, modelCode, itemName, category, unitOfIssue, unitWeightKg, shelfLifeDays, reorderLevel,
      manufacturer, originCountry, crewCapacity, maxSpeedKmh, rangeKm,
      primaryArmament, armorOrAirframe, engineSpec, roleDescription
    } = req.body;
    const cleanNsn = String(nsn || '').trim();
    const cleanName = String(itemName || '').trim();
    const cleanCode = String(modelCode || `${category}-${cleanNsn.slice(-4)}`).trim().toUpperCase();

    if (!/^[0-9]{13}$/.test(cleanNsn)) {
      return res.status(400).json({ error: 'NSN kodu tam olarak 13 rakam olmalıdır.' });
    }
    if (!cleanName || !VALID_CATEGORIES.has(category)) {
      return res.status(400).json({ error: 'Ürün adı ve geçerli kategori (AIRCRAFT, TANK, AMMUNITION) zorunludur.' });
    }
    const uoi = VALID_UNITS.has(unitOfIssue) ? unitOfIssue : (category === 'AMMUNITION' ? 'CRATE' : 'UNIT');
    const weight = Number(unitWeightKg);
    if (!Number.isFinite(weight) || weight <= 0) {
      return res.status(400).json({ error: 'Birim ağırlık sıfırdan büyük olmalıdır.' });
    }
    const isHazardous = category === 'AMMUNITION' ? 1 : 0;

    const result = await db.query(
      `INSERT INTO Items
         (NSN, ModelCode, ItemName, Category, UnitOfIssue, UnitWeightKg, IsHazardous, ShelfLifeDays, ReorderLevel,
          Manufacturer, OriginCountry, CrewCapacity, MaxSpeedKmh, RangeKm,
          PrimaryArmament, ArmorOrAirframe, EngineSpec, RoleDescription, IsActive)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [
        cleanNsn,
        cleanCode,
        cleanName,
        category,
        uoi,
        weight,
        isHazardous,
        category === 'AMMUNITION' && shelfLifeDays ? Number(shelfLifeDays) : null,
        Number(reorderLevel || 0),
        manufacturer ? String(manufacturer).trim() : null,
        originCountry ? String(originCountry).trim() : null,
        crewCapacity !== undefined && crewCapacity !== '' ? Number(crewCapacity) : null,
        maxSpeedKmh !== undefined && maxSpeedKmh !== '' ? Number(maxSpeedKmh) : null,
        rangeKm !== undefined && rangeKm !== '' ? Number(rangeKm) : null,
        primaryArmament ? String(primaryArmament).trim() : null,
        armorOrAirframe ? String(armorOrAirframe).trim() : null,
        engineSpec ? String(engineSpec).trim() : null,
        roleDescription ? String(roleDescription).trim() : null
      ]
    );
    return res.status(201).json({ itemId: result.insertId, modelCode: cleanCode });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// POST /api/inventory/stocks — Receive new Hangar asset batch or Ammunition lot (REGISTRAR only)
router.post('/stocks', requireAuth, requireRole('REGISTRAR'), async (req, res) => {
  try {
    const depotId = Number(req.body.depotId);
    const itemId = Number(req.body.itemId);
    const qty = Number(req.body.receivedQuantity);
    const lotNumber = String(req.body.lotNumber || '').trim();
    const receivedDate = String(req.body.receivedDate || '').trim();
    const expiryDate = req.body.expiryDate ? String(req.body.expiryDate).trim() : null;

    if (!Number.isInteger(depotId) || depotId <= 0 || !Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: 'Geçerli tesis ve envanter kalemi seçiniz.' });
    }
    if (!lotNumber || !receivedDate || !Number.isInteger(qty) || qty <= 0) {
      return res.status(400).json({ error: 'Lot/Filo kodu, giriş tarihi ve pozitif adet zorunludur.' });
    }

    const result = await db.query(
      `INSERT INTO Stocks
         (DepotID, ItemID, LotNumber, ReceivedQuantity, QuantityOnHand, ReceivedDate, ReceivedByID, ExpiryDate, IsQuarantined)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, FALSE)`,
      [depotId, itemId, lotNumber, qty, qty, receivedDate, req.user.personnelId, expiryDate]
    );

    return res.status(201).json({ stockId: result.insertId });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

// PATCH /api/inventory/stocks/:id/quarantine — Toggle maintenance/quarantine hold (REGISTRAR only)
router.patch('/stocks/:id/quarantine', requireAuth, requireRole('REGISTRAR'), async (req, res) => {
  try {
    const stockId = Number(req.params.id);
    if (!Number.isInteger(stockId) || stockId <= 0) {
      return res.status(400).json({ error: 'Geçersiz stok kaydı.' });
    }
    const isQuarantined = req.body.isQuarantined === true || req.body.isQuarantined === 1 || req.body.isQuarantined === '1';

    const result = await db.query(
      'UPDATE Stocks SET IsQuarantined = ? WHERE StockID = ?',
      [isQuarantined ? 1 : 0, stockId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Stok kaydı bulunamadı.' });
    }
    return res.json({ ok: true, stockId, isQuarantined });
  } catch (err) {
    const mapped = db.mapDbError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
});

module.exports = router;
