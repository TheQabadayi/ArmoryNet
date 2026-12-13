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

-- 9. Muhimmat Lotlari FEFO Sirasi ve Depo Payi
SELECT
    d.DepotCode,
    i.ItemName,
    s.LotNumber,
    s.ExpiryDate,
    s.QuantityOnHand,
    ROW_NUMBER() OVER (PARTITION BY s.ItemID ORDER BY s.ExpiryDate) AS FefoOrder,
    SUM(s.QuantityOnHand) OVER (PARTITION BY s.DepotID)              AS DepotTotal,
    ROUND(100 * s.QuantityOnHand / SUM(s.QuantityOnHand) OVER (PARTITION BY s.DepotID), 1) AS PctOfDepot
FROM Stocks s
JOIN Items  i ON i.ItemID  = s.ItemID
JOIN Depots d ON d.DepotID = s.DepotID
WHERE i.Category = 'AMMUNITION'
  AND s.IsQuarantined = FALSE
ORDER BY i.ItemName, FefoOrder;

-- 10. Birlik Bazinda Talep / Onay Orani ve Siralamasi
WITH unit_demand AS (
    SELECT
        t.RequestingUnitID,
        COUNT(DISTINCT t.TicketID)              AS TicketCount,
        SUM(ti.QuantityRequested)               AS TotalRequested,
        COALESCE(SUM(ti.QuantityApproved), 0)   AS TotalApproved
    FROM SupplyTickets t
    JOIN TicketItems ti ON ti.TicketID = t.TicketID
    WHERE t.Status <> 'DRAFT'
    GROUP BY t.RequestingUnitID
)
SELECT
    u.UnitCode,
    u.UnitName,
    ud.TicketCount,
    ud.TotalRequested,
    ud.TotalApproved,
    ROUND(100 * ud.TotalApproved / ud.TotalRequested, 1) AS ApprovalPct,
    RANK() OVER (ORDER BY ud.TotalRequested DESC)        AS DemandRank
FROM unit_demand ud
JOIN Units u ON u.UnitID = ud.RequestingUnitID
ORDER BY DemandRank;

-- 11. Acik Taleplerin Kullanilabilir Stoga Orani (Riskli Kalemler)
WITH open_demand AS (
    SELECT ti.ItemID, SUM(ti.QuantityRequested) AS OpenRequested
    FROM TicketItems ti
    JOIN SupplyTickets t ON t.TicketID = ti.TicketID
    WHERE t.Status IN ('PENDING', 'APPROVED')
    GROUP BY ti.ItemID
),
available AS (
    SELECT ItemID, SUM(GREATEST(Available, 0)) AS AvailableQty
    FROM v_LotAvailability
    WHERE IsQuarantined = FALSE
    GROUP BY ItemID
)
SELECT
    i.Category,
    i.ItemName,
    od.OpenRequested,
    COALESCE(av.AvailableQty, 0)                     AS AvailableQty,
    ROUND(100 * od.OpenRequested / NULLIF(COALESCE(av.AvailableQty, 0), 0), 1) AS DemandPctOfStock
FROM open_demand od
JOIN Items i          ON i.ItemID  = od.ItemID
LEFT JOIN available av ON av.ItemID = od.ItemID
GROUP BY i.Category, i.ItemName, od.OpenRequested, av.AvailableQty
HAVING od.OpenRequested > 0.10 * COALESCE(av.AvailableQty, 0)
ORDER BY DemandPctOfStock DESC;

-- 12. Depo Bazinda Kumulatif Lot Girisi
SELECT
    d.DepotCode,
    s.ReceivedDate,
    i.ItemName,
    s.ReceivedQuantity,
    SUM(s.ReceivedQuantity) OVER (PARTITION BY s.DepotID ORDER BY s.ReceivedDate, s.StockID) AS RunningReceived,
    DATEDIFF(s.ReceivedDate,
             LAG(s.ReceivedDate) OVER (PARTITION BY s.DepotID ORDER BY s.ReceivedDate, s.StockID)) AS DaysSincePrevLot
FROM Stocks s
JOIN Depots d ON d.DepotID = s.DepotID
JOIN Items  i ON i.ItemID  = s.ItemID
ORDER BY d.DepotCode, s.ReceivedDate, s.StockID;
