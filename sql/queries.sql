-- ============================================================================
-- ARMORYNET: ANALITIK VE IZLEME SQL SORGULARI
-- ============================================================================

USE armorynet;

-- 1. Hangar Varlik Ozeti (AIRCRAFT ve TANK hazirlik durumu)
SELECT * FROM v_HangarSummary
ORDER BY Category, DepotCode, ItemName;

-- 2. Muhimmat Deposu FEFO Lot Durumu (Ilk sona eren ilk cikar siralamasi)
SELECT
    StockID, DepotCode, DepotName, ItemName, LotNumber,
    QuantityOnHand, ReservedQuantity, Available,
    ExpiryDate, DaysToExpiry, IsQuarantined
FROM v_LotAvailability
WHERE Category = 'AMMUNITION'
ORDER BY ItemID, IsQuarantined ASC, (ExpiryDate IS NULL) ASC, ExpiryDate ASC;

-- 3. Kritik Stok Seviyesinin Altindaki Kalemler
SELECT * FROM v_DepotInventory
WHERE IsBelowReorder = TRUE
ORDER BY TotalAvailable ASC;

-- 4. Tum Tedarik Talepleri (Supply Tickets) ve SLA Durumu
SELECT
    TicketNumber, UnitCode, CommanderName, ApprovedByName, AssignedDispatcherName,
    SoldierCount, Priority, Status, LineCount, TotalRequested, TotalApproved,
    FulfillmentPct, DecisionDeadline, IsOverdue
FROM v_TicketOverview
ORDER BY IsOverdue DESC, TicketID DESC;

-- 5. Dagitici (Dispatcher) Bekleyen ve Aktif Sevkiyat Kuyrugu
SELECT
    DispatchNumber, ConvoyCode, Status, TicketNumber, Priority,
    OriginDepotName, DestinationUnitName, DispatcherName,
    AssignedSoldiers, TotalCargoUnits, TotalWeightKg,
    PlannedDeparture, ExpectedArrival, DispatchedAt, DeliveredAt
FROM v_DispatchSummary
ORDER BY DispatchID DESC;

-- 6. Birlik Bazinda Aktif Asker Mevcudu ve Komutan Listesi
SELECT
    u.UnitCode, u.UnitName, u.UnitType, u.City, u.AuthorizedStrength,
    COUNT(CASE WHEN s.Status IN ('ACTIVE', 'DEPLOYED') THEN 1 END) AS RegisteredSoldiers,
    CONCAT(c.RankCode, ' ', c.FirstName, ' ', c.LastName) AS CommanderName
FROM Units u
LEFT JOIN Soldiers  s ON s.UnitID = u.UnitID
LEFT JOIN Personnel c ON c.PersonnelID = u.CommanderID
GROUP BY u.UnitID, u.UnitCode, u.UnitName, u.UnitType, u.City, u.AuthorizedStrength,
         c.RankCode, c.FirstName, c.LastName
ORDER BY u.UnitID;

-- 7. Uctan Uca Tedarik Zinciri Izlenebilirlik Sorgusu
SELECT
    t.TicketNumber, t.Status AS TicketStatus, t.SoldierCount,
    u.UnitCode, i.Category, i.ItemName,
    ti.QuantityRequested, ti.QuantityApproved,
    s.LotNumber, a.Quantity AS AllocatedQty,
    d.DispatchNumber, d.ConvoyCode, d.Status AS DispatchStatus
FROM SupplyTickets t
JOIN Units u            ON u.UnitID = t.RequestingUnitID
JOIN TicketItems ti     ON ti.TicketID = t.TicketID
JOIN Items i            ON i.ItemID = ti.ItemID
LEFT JOIN Allocations a ON a.TicketItemID = ti.TicketItemID AND a.ReleasedAt IS NULL
LEFT JOIN Stocks s      ON s.StockID = a.StockID
LEFT JOIN Dispatches d  ON d.DispatchID = a.DispatchID
ORDER BY t.TicketID DESC, ti.TicketItemID ASC;

-- 8. Sistem Denetim Kayitlari (AuditLog)
SELECT
    l.LogID, l.EntityType, l.EntityID, l.FieldName, l.OldValue, l.NewValue,
    CONCAT(a.RankCode, ' ', a.FirstName, ' ', a.LastName) AS ChangedBy,
    l.ChangedAt
FROM AuditLog l
LEFT JOIN Personnel a ON a.PersonnelID = l.ChangedByID
ORDER BY l.ChangedAt DESC;
