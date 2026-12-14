-- ============================================================================
-- ARMORYNET: ASKERI IKMAL VE LOJISTIK YONETIM SISTEMI
-- MySQL 8.0 (InnoDB) Veritabani Semasi
--
-- Roller (4 Rol):
--   * REGISTRAR   : Hangar (AIRCRAFT, TANK), Muhimmat Deposu (AMMUNITION) ve Asker Kaydi
--   * COMMANDER   : Konvoy asker sayisi ve envanter secimli Supply Ticket olusturma & takip
--   * SYS_GENERAL : Supply Ticket onay/ret, Dispatcher atama, Commander kaydi, tam izleme
--   * DISPATCHER  : Onaylanan tedarik emirlerinin dagitim listesi ve konvoy sevkiyati
--
-- Envanter Kategorileri (3 Kategori):
--   * AIRCRAFT   (HANGAR tesislerinde)
--   * TANK       (HANGAR tesislerinde)
--   * AMMUNITION (AMMUNITION_DEPOT tesislerinde)
-- ============================================================================

DROP DATABASE IF EXISTS armorynet;
CREATE DATABASE armorynet
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE armorynet;

-- ============================================================================
-- BOLUM 1: TEMEL TABLOLAR
-- ============================================================================

-- 1. BIRLIKLER (Units)
CREATE TABLE Units (
    UnitID             INT UNSIGNED AUTO_INCREMENT,
    UnitCode           VARCHAR(12)  NOT NULL,
    UnitName           VARCHAR(100) NOT NULL,
    UnitType           ENUM('INFANTRY', 'ARMOR', 'AIR_WING', 'ARTILLERY', 'LOGISTICS') NOT NULL,
    City               VARCHAR(60)  NOT NULL,
    Region             ENUM('NORTH', 'SOUTH', 'EAST', 'WEST', 'CENTRAL') NOT NULL,
    CommanderID        INT UNSIGNED NULL,
    AuthorizedStrength SMALLINT UNSIGNED NOT NULL,
    IsActive           BOOLEAN      NOT NULL DEFAULT TRUE,

    PRIMARY KEY (UnitID),
    UNIQUE KEY uq_units_code      (UnitCode),
    UNIQUE KEY uq_units_commander (CommanderID),
    CONSTRAINT ck_unit_strength CHECK (AuthorizedStrength > 0)
) ENGINE=InnoDB;

-- 2. YETKILI PERSONEL (Personnel — 4 Sistem Rolu)
CREATE TABLE Personnel (
    PersonnelID     INT UNSIGNED AUTO_INCREMENT,
    ServiceNumber   CHAR(10)     NOT NULL,
    FirstName       VARCHAR(50)  NOT NULL,
    LastName        VARCHAR(50)  NOT NULL,
    RankCode        ENUM('LT', 'CPT', 'MAJ', 'LTC', 'COL', 'BG', 'MG', 'GEN') NOT NULL,
    Role            ENUM('REGISTRAR', 'COMMANDER', 'SYS_GENERAL', 'DISPATCHER') NOT NULL,
    UnitID          INT UNSIGNED NOT NULL,
    ClearanceLevel  ENUM('CONFIDENTIAL', 'SECRET', 'TOP_SECRET') NOT NULL DEFAULT 'SECRET',
    Status          ENUM('ACTIVE', 'ON_LEAVE', 'DISCHARGED') NOT NULL DEFAULT 'ACTIVE',
    RegisteredByID  INT UNSIGNED NULL,
    CreatedAt       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (PersonnelID),
    UNIQUE KEY uq_pers_service_no (ServiceNumber),
    UNIQUE KEY uq_pers_id_unit    (PersonnelID, UnitID),
    KEY idx_pers_unit_role        (UnitID, Role, Status),
    KEY idx_pers_registered_by    (RegisteredByID),

    CONSTRAINT fk_pers_unit
        FOREIGN KEY (UnitID) REFERENCES Units (UnitID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_pers_registered_by
        FOREIGN KEY (RegisteredByID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- Birlik komutani ayni birlige ait olmalidir (bilesik FK)
ALTER TABLE Units
    ADD CONSTRAINT fk_units_commander
        FOREIGN KEY (CommanderID, UnitID)
        REFERENCES Personnel (PersonnelID, UnitID)
        ON DELETE RESTRICT ON UPDATE RESTRICT;

-- 3. KAYITLI ASKERLER (Soldiers — Registrar tarafindan kaydedilen birlik askerleri ve kimlik bilgileri)
CREATE TABLE Soldiers (
    SoldierID           INT UNSIGNED AUTO_INCREMENT,
    ServiceNumber       CHAR(10)     NOT NULL,
    FirstName           VARCHAR(50)  NOT NULL,
    LastName            VARCHAR(50)  NOT NULL,
    RankCode            ENUM('PVT', 'CPL', 'SGT', 'SSG') NOT NULL,
    UnitID              INT UNSIGNED NOT NULL,
    Specialty           ENUM('INFANTRY', 'TANK_CREW', 'AVIATION_TECH', 'ORDNANCE', 'CONVOY_ESCORT') NOT NULL,
    BloodType           ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL DEFAULT 'O+',
    BirthDate           DATE         NOT NULL,
    BirthCity           VARCHAR(50)  NOT NULL,
    EnlistmentDate      DATE         NOT NULL,
    Callsign            VARCHAR(30)  NOT NULL,
    ClearanceLevel      ENUM('CONFIDENTIAL', 'SECRET', 'TOP_SECRET') NOT NULL DEFAULT 'CONFIDENTIAL',
    WeaponQualification VARCHAR(80)  NOT NULL DEFAULT 'MPT-76 Standart Piyade Tufegi',
    EmergencyContact    VARCHAR(90)  NOT NULL,
    ServiceNotes        VARCHAR(250) NULL,
    Status              ENUM('ACTIVE', 'DEPLOYED', 'ON_LEAVE', 'DISCHARGED') NOT NULL DEFAULT 'ACTIVE',
    RegisteredByID      INT UNSIGNED NOT NULL,
    RegisteredAt        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (SoldierID),
    UNIQUE KEY uq_soldier_service_no (ServiceNumber),
    KEY idx_soldier_unit_status      (UnitID, Status),
    KEY idx_soldier_registered_by    (RegisteredByID),

    CONSTRAINT fk_soldier_unit
        FOREIGN KEY (UnitID) REFERENCES Units (UnitID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_soldier_registered_by
        FOREIGN KEY (RegisteredByID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- 4. TESISLER (Depots — HANGAR ve AMMUNITION_DEPOT)
CREATE TABLE Depots (
    DepotID         INT UNSIGNED AUTO_INCREMENT,
    DepotCode       VARCHAR(16)  NOT NULL,
    DepotName       VARCHAR(100) NOT NULL,
    DepotType       ENUM('HANGAR', 'AMMUNITION_DEPOT') NOT NULL,
    OperatingUnitID INT UNSIGNED NOT NULL,
    ManagerID       INT UNSIGNED NOT NULL,
    Location        VARCHAR(100) NOT NULL,
    IsActive        BOOLEAN      NOT NULL DEFAULT TRUE,

    PRIMARY KEY (DepotID),
    UNIQUE KEY uq_depots_code (DepotCode),
    KEY idx_depots_type       (DepotType, IsActive),
    KEY idx_depots_unit       (OperatingUnitID),
    KEY idx_depots_manager    (ManagerID),

    CONSTRAINT fk_depots_unit
        FOREIGN KEY (OperatingUnitID) REFERENCES Units (UnitID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_depots_manager
        FOREIGN KEY (ManagerID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- 5. ENVANTER KALOGU (Items — Sadece 3 Kategori: AIRCRAFT, TANK, AMMUNITION + Teknik Ozellikler)
CREATE TABLE Items (
    ItemID          INT UNSIGNED AUTO_INCREMENT,
    NSN             CHAR(13)       NOT NULL,
    ModelCode       VARCHAR(32)    NOT NULL,
    ItemName        VARCHAR(120)   NOT NULL,
    Category        ENUM('AIRCRAFT', 'TANK', 'AMMUNITION') NOT NULL,
    UnitOfIssue     ENUM('UNIT', 'CRATE', 'PACK') NOT NULL,
    UnitWeightKg    DECIMAL(12,2)  NOT NULL,
    IsHazardous     BOOLEAN        NOT NULL DEFAULT FALSE,
    ShelfLifeDays   SMALLINT UNSIGNED NULL,
    ReorderLevel    INT UNSIGNED   NOT NULL DEFAULT 0,
    Manufacturer    VARCHAR(90)    NULL,
    OriginCountry   VARCHAR(50)    NULL,
    CrewCapacity    SMALLINT UNSIGNED NULL,
    MaxSpeedKmh     SMALLINT UNSIGNED NULL,
    RangeKm         INT UNSIGNED   NULL,
    PrimaryArmament VARCHAR(150)   NULL,
    ArmorOrAirframe VARCHAR(140)   NULL,
    EngineSpec      VARCHAR(130)   NULL,
    RoleDescription VARCHAR(240)   NULL,
    IsActive        BOOLEAN        NOT NULL DEFAULT TRUE,

    PRIMARY KEY (ItemID),
    UNIQUE KEY uq_items_nsn        (NSN),
    UNIQUE KEY uq_items_model_code (ModelCode),
    KEY idx_items_category         (Category, IsActive),

    CONSTRAINT ck_item_nsn    CHECK (REGEXP_LIKE(NSN, '^[0-9]{13}$')),
    CONSTRAINT ck_item_weight CHECK (UnitWeightKg > 0),
    CONSTRAINT ck_item_hazmat CHECK (Category <> 'AMMUNITION' OR IsHazardous = TRUE)
) ENGINE=InnoDB;

-- 6. STOK VE HANGAR ENVANTERI (Stocks)
CREATE TABLE Stocks (
    StockID          BIGINT UNSIGNED AUTO_INCREMENT,
    DepotID          INT UNSIGNED NOT NULL,
    ItemID           INT UNSIGNED NOT NULL,
    LotNumber        VARCHAR(24)  NOT NULL,
    ReceivedQuantity INT UNSIGNED NOT NULL,
    QuantityOnHand   INT UNSIGNED NOT NULL,
    ReceivedDate     DATE         NOT NULL,
    ReceivedByID     INT UNSIGNED NOT NULL,
    ExpiryDate       DATE         NULL,
    IsQuarantined    BOOLEAN      NOT NULL DEFAULT FALSE,

    PRIMARY KEY (StockID),
    UNIQUE KEY uq_stock_depot_item_lot (DepotID, ItemID, LotNumber),
    UNIQUE KEY uq_stock_composite      (StockID, ItemID, DepotID),
    KEY idx_stock_fefo                 (ItemID, IsQuarantined, ExpiryDate),
    KEY idx_stock_received_by          (ReceivedByID),

    CONSTRAINT fk_stock_depot
        FOREIGN KEY (DepotID) REFERENCES Depots (DepotID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_stock_item
        FOREIGN KEY (ItemID) REFERENCES Items (ItemID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_stock_received_by
        FOREIGN KEY (ReceivedByID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,

    CONSTRAINT ck_stock_recv   CHECK (ReceivedQuantity > 0),
    CONSTRAINT ck_stock_onhand CHECK (QuantityOnHand <= ReceivedQuantity),
    CONSTRAINT ck_stock_exp    CHECK (ExpiryDate IS NULL OR ExpiryDate > ReceivedDate)
) ENGINE=InnoDB;

-- 7. TEDARIK TALEPLERI (SupplyTickets — Commander -> Sys General -> Dispatcher)
CREATE TABLE SupplyTickets (
    TicketID             BIGINT UNSIGNED AUTO_INCREMENT,
    TicketNumber         VARCHAR(20)  NOT NULL,
    RequestingUnitID     INT UNSIGNED NOT NULL,
    CommanderID          INT UNSIGNED NOT NULL,
    ApprovedByID         INT UNSIGNED NULL,
    AssignedDispatcherID INT UNSIGNED NULL,
    CancelledByID        INT UNSIGNED NULL,
    SoldierCount         INT UNSIGNED NOT NULL DEFAULT 0,
    Priority             ENUM('ROUTINE', 'PRIORITY', 'URGENT', 'EMERGENCY') NOT NULL DEFAULT 'ROUTINE',
    Status               ENUM(
                             'DRAFT', 'PENDING', 'APPROVED', 'REJECTED',
                             'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'
                         ) NOT NULL DEFAULT 'DRAFT',
    CreatedAt            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    SubmittedAt          DATETIME     NULL,
    DecidedAt            DATETIME     NULL,
    CancelledAt          DATETIME     NULL,
    RequiredByDate       DATE         NOT NULL,
    Justification        VARCHAR(500) NOT NULL,
    RejectionReason      VARCHAR(300) NULL,

    PRIMARY KEY (TicketID),
    UNIQUE KEY uq_tck_number        (TicketNumber),
    KEY idx_tck_unit_status         (RequestingUnitID, Status),
    KEY idx_tck_priority_status     (Priority, Status, SubmittedAt),
    KEY idx_tck_commander           (CommanderID),
    KEY idx_tck_approved_by         (ApprovedByID),
    KEY idx_tck_assigned_dispatcher (AssignedDispatcherID),
    KEY idx_tck_cancelled_by        (CancelledByID),

    CONSTRAINT fk_tck_unit
        FOREIGN KEY (RequestingUnitID) REFERENCES Units (UnitID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_tck_commander
        FOREIGN KEY (CommanderID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_tck_approved_by
        FOREIGN KEY (ApprovedByID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_tck_dispatcher
        FOREIGN KEY (AssignedDispatcherID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_tck_cancelled_by
        FOREIGN KEY (CancelledByID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,

    CONSTRAINT ck_tck_sod CHECK (
        ApprovedByID IS NULL OR ApprovedByID <> CommanderID
    ),
    CONSTRAINT ck_tck_sub_state CHECK (
        (Status = 'DRAFT' AND SubmittedAt IS NULL)
        OR (Status IN ('PENDING', 'APPROVED', 'REJECTED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED') AND SubmittedAt IS NOT NULL)
        OR (Status = 'CANCELLED')
    ),
    CONSTRAINT ck_tck_dec_pair CHECK (
        (ApprovedByID IS NULL AND DecidedAt IS NULL)
        OR (ApprovedByID IS NOT NULL AND DecidedAt IS NOT NULL)
    ),
    CONSTRAINT ck_tck_dec_state CHECK (
        (Status IN ('APPROVED', 'REJECTED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED') AND ApprovedByID IS NOT NULL)
        OR (Status IN ('DRAFT', 'PENDING') AND ApprovedByID IS NULL)
        OR (Status = 'CANCELLED')
    ),
    CONSTRAINT ck_tck_dec_order CHECK (
        DecidedAt IS NULL OR (SubmittedAt IS NOT NULL AND DecidedAt >= SubmittedAt)
    ),
    CONSTRAINT ck_tck_disp_assign CHECK (
        (Status IN ('APPROVED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED') AND AssignedDispatcherID IS NOT NULL)
        OR (Status IN ('DRAFT', 'PENDING', 'REJECTED') AND AssignedDispatcherID IS NULL)
        OR (Status = 'CANCELLED')
    ),
    CONSTRAINT ck_tck_reject CHECK (
        (Status = 'REJECTED' AND RejectionReason IS NOT NULL AND CHAR_LENGTH(TRIM(RejectionReason)) > 0)
        OR (Status <> 'REJECTED' AND RejectionReason IS NULL)
    ),
    CONSTRAINT ck_tck_can_pair CHECK (
        (CancelledByID IS NULL AND CancelledAt IS NULL)
        OR (CancelledByID IS NOT NULL AND CancelledAt IS NOT NULL)
    ),
    CONSTRAINT ck_tck_can_state CHECK (
        (Status = 'CANCELLED' AND CancelledByID IS NOT NULL)
        OR (Status <> 'CANCELLED' AND CancelledByID IS NULL)
    )
) ENGINE=InnoDB;

-- 8. TALEP KALEMLERI (TicketItems)
CREATE TABLE TicketItems (
    TicketItemID      BIGINT UNSIGNED AUTO_INCREMENT,
    TicketID          BIGINT UNSIGNED NOT NULL,
    ItemID            INT UNSIGNED    NOT NULL,
    QuantityRequested INT UNSIGNED    NOT NULL,
    QuantityApproved  INT UNSIGNED    NULL,

    PRIMARY KEY (TicketItemID),
    UNIQUE KEY uq_ti_ticket_item (TicketID, ItemID),
    UNIQUE KEY uq_ti_composite   (TicketItemID, TicketID, ItemID),
    KEY idx_ti_item              (ItemID),

    CONSTRAINT fk_ti_ticket
        FOREIGN KEY (TicketID) REFERENCES SupplyTickets (TicketID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_ti_item
        FOREIGN KEY (ItemID) REFERENCES Items (ItemID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,

    CONSTRAINT ck_ti_req  CHECK (QuantityRequested > 0),
    CONSTRAINT ck_ti_appr CHECK (QuantityApproved IS NULL OR QuantityApproved <= QuantityRequested)
) ENGINE=InnoDB;

-- 9. KONVOY SEVKIYATLARI (Dispatches — Dispatcher tarafindan yonetilir)
CREATE TABLE Dispatches (
    DispatchID       BIGINT UNSIGNED AUTO_INCREMENT,
    DispatchNumber   VARCHAR(20)  NOT NULL,
    TicketID         BIGINT UNSIGNED NOT NULL,
    OriginDepotID    INT UNSIGNED NOT NULL,
    DispatcherID     INT UNSIGNED NOT NULL,
    ConvoyCode       VARCHAR(30)  NOT NULL,
    AssignedSoldiers INT UNSIGNED NOT NULL DEFAULT 0,
    Status           ENUM('PLANNED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED', 'RECALLED') NOT NULL DEFAULT 'PLANNED',
    PlannedDeparture DATETIME     NOT NULL,
    ExpectedArrival  DATETIME     NOT NULL,
    DispatchedAt     DATETIME     NULL,
    DeliveredAt      DATETIME     NULL,
    ReceivedByID     INT UNSIGNED NULL,

    PRIMARY KEY (DispatchID),
    UNIQUE KEY uq_dsp_number    (DispatchNumber),
    UNIQUE KEY uq_dsp_composite (DispatchID, TicketID, OriginDepotID),
    KEY idx_dsp_ticket          (TicketID, Status),
    KEY idx_dsp_depot           (OriginDepotID),
    KEY idx_dsp_dispatcher      (DispatcherID),
    KEY idx_dsp_received_by     (ReceivedByID),

    CONSTRAINT fk_dsp_ticket
        FOREIGN KEY (TicketID) REFERENCES SupplyTickets (TicketID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_dsp_depot
        FOREIGN KEY (OriginDepotID) REFERENCES Depots (DepotID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_dsp_dispatcher
        FOREIGN KEY (DispatcherID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_dsp_received_by
        FOREIGN KEY (ReceivedByID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,

    CONSTRAINT ck_dsp_eta CHECK (ExpectedArrival > PlannedDeparture),
    CONSTRAINT ck_dsp_disp_state CHECK (
        (Status IN ('DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'RECALLED') AND DispatchedAt IS NOT NULL)
        OR (Status IN ('PLANNED', 'CANCELLED') AND DispatchedAt IS NULL)
    ),
    CONSTRAINT ck_dsp_del_pair CHECK (
        (ReceivedByID IS NULL AND DeliveredAt IS NULL)
        OR (ReceivedByID IS NOT NULL AND DeliveredAt IS NOT NULL)
    ),
    CONSTRAINT ck_dsp_del_state CHECK (
        (Status = 'DELIVERED' AND ReceivedByID IS NOT NULL)
        OR (Status <> 'DELIVERED' AND ReceivedByID IS NULL)
    ),
    CONSTRAINT ck_dsp_del_order CHECK (
        DeliveredAt IS NULL OR (DispatchedAt IS NOT NULL AND DeliveredAt > DispatchedAt)
    )
) ENGINE=InnoDB;

-- 10. STOK REZERVASYONLARI (Allocations)
CREATE TABLE Allocations (
    AllocationID  BIGINT UNSIGNED AUTO_INCREMENT,
    TicketItemID  BIGINT UNSIGNED NOT NULL,
    TicketID      BIGINT UNSIGNED NOT NULL,
    ItemID        INT UNSIGNED    NOT NULL,
    StockID       BIGINT UNSIGNED NOT NULL,
    DepotID       INT UNSIGNED    NOT NULL,
    DispatchID    BIGINT UNSIGNED NULL,
    Quantity      INT UNSIGNED    NOT NULL,
    AllocatedByID INT UNSIGNED    NOT NULL,
    AllocatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ReleasedByID  INT UNSIGNED    NULL,
    ReleasedAt    DATETIME        NULL,

    PRIMARY KEY (AllocationID),
    KEY idx_al_ticket_item  (TicketItemID, TicketID, ItemID),
    KEY idx_al_stock        (StockID, ReleasedAt),
    KEY idx_al_dispatch     (DispatchID, TicketID, DepotID),
    KEY idx_al_allocated_by (AllocatedByID),
    KEY idx_al_released_by  (ReleasedByID),

    CONSTRAINT fk_al_ticket_item_comp
        FOREIGN KEY (TicketItemID, TicketID, ItemID)
        REFERENCES TicketItems (TicketItemID, TicketID, ItemID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_al_stock_comp
        FOREIGN KEY (StockID, ItemID, DepotID)
        REFERENCES Stocks (StockID, ItemID, DepotID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_al_dispatch_comp
        FOREIGN KEY (DispatchID, TicketID, DepotID)
        REFERENCES Dispatches (DispatchID, TicketID, OriginDepotID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_al_allocated_by
        FOREIGN KEY (AllocatedByID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_al_released_by
        FOREIGN KEY (ReleasedByID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT,

    CONSTRAINT ck_al_qty CHECK (Quantity > 0),
    CONSTRAINT ck_al_rel_pair CHECK (
        (ReleasedByID IS NULL AND ReleasedAt IS NULL)
        OR (ReleasedByID IS NOT NULL AND ReleasedAt IS NOT NULL)
    ),
    CONSTRAINT ck_al_rel_dsp CHECK (
        ReleasedAt IS NULL OR DispatchID IS NULL
    )
) ENGINE=InnoDB;

-- 11. DENETIM KAYDI (AuditLog)
CREATE TABLE AuditLog (
    LogID       BIGINT UNSIGNED AUTO_INCREMENT,
    EntityType  VARCHAR(40)  NOT NULL,
    EntityID    BIGINT UNSIGNED NOT NULL,
    FieldName   VARCHAR(50)  NOT NULL,
    OldValue    VARCHAR(120) NULL,
    NewValue    VARCHAR(120) NULL,
    ChangedByID INT UNSIGNED NULL,
    ChangedAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (LogID),
    KEY idx_audit_entity     (EntityType, EntityID, ChangedAt),
    KEY idx_audit_changed_by (ChangedByID),

    CONSTRAINT fk_audit_changed_by
        FOREIGN KEY (ChangedByID) REFERENCES Personnel (PersonnelID)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;

-- 12. BELGE NUMARA SAYACLARI (DocumentSequences)
CREATE TABLE DocumentSequences (
    DocType    ENUM('TCK', 'DSP') NOT NULL,
    SeqYear    SMALLINT UNSIGNED  NOT NULL,
    LastNumber INT UNSIGNED       NOT NULL DEFAULT 0,

    PRIMARY KEY (DocType, SeqYear)
) ENGINE=InnoDB;

-- ============================================================================
-- BOLUM 2: TURETILMIS GORUNUMLER (VIEWS)
-- ============================================================================

-- Lot / Hangar kaydi bazinda kullanilabilir miktar
CREATE OR REPLACE VIEW v_LotAvailability AS
SELECT
    s.StockID,
    s.DepotID,
    d.DepotCode,
    d.DepotName,
    d.DepotType,
    s.ItemID,
    i.NSN,
    i.ModelCode,
    i.ItemName,
    i.Category,
    i.UnitOfIssue,
    i.UnitWeightKg,
    i.IsHazardous,
    i.Manufacturer,
    i.OriginCountry,
    i.CrewCapacity,
    i.MaxSpeedKmh,
    i.RangeKm,
    i.PrimaryArmament,
    i.ArmorOrAirframe,
    i.EngineSpec,
    i.RoleDescription,
    s.LotNumber,
    s.ReceivedQuantity,
    s.QuantityOnHand,
    COALESCE(SUM(
        CASE
            WHEN a.ReleasedAt IS NULL
                 AND (a.DispatchID IS NULL OR dsp.Status = 'PLANNED')
            THEN a.Quantity
            ELSE 0
        END
    ), 0) AS ReservedQuantity,
    CAST(s.QuantityOnHand AS SIGNED) - COALESCE(SUM(
        CASE
            WHEN a.ReleasedAt IS NULL
                 AND (a.DispatchID IS NULL OR dsp.Status = 'PLANNED')
            THEN a.Quantity
            ELSE 0
        END
    ), 0) AS Available,
    s.ReceivedDate,
    s.ExpiryDate,
    CASE
        WHEN s.ExpiryDate IS NULL THEN NULL
        ELSE DATEDIFF(s.ExpiryDate, CURRENT_DATE)
    END AS DaysToExpiry,
    s.IsQuarantined,
    (s.ExpiryDate IS NOT NULL AND s.ExpiryDate <= CURRENT_DATE) AS IsExpired,
    (s.QuantityOnHand = 0) AS IsDepleted
FROM Stocks s
JOIN Depots d ON d.DepotID = s.DepotID
JOIN Items  i ON i.ItemID  = s.ItemID
LEFT JOIN Allocations a   ON a.StockID    = s.StockID
LEFT JOIN Dispatches  dsp ON dsp.DispatchID = a.DispatchID
GROUP BY
    s.StockID, s.DepotID, d.DepotCode, d.DepotName, d.DepotType,
    s.ItemID, i.NSN, i.ModelCode, i.ItemName, i.Category, i.UnitOfIssue, i.UnitWeightKg, i.IsHazardous,
    i.Manufacturer, i.OriginCountry, i.CrewCapacity, i.MaxSpeedKmh, i.RangeKm,
    i.PrimaryArmament, i.ArmorOrAirframe, i.EngineSpec, i.RoleDescription,
    s.LotNumber, s.ReceivedQuantity, s.QuantityOnHand, s.ReceivedDate, s.ExpiryDate, s.IsQuarantined;

-- Tesis ve urun bazinda toplu stok ve kritik seviye uyarilari
CREATE OR REPLACE VIEW v_DepotInventory AS
SELECT
    d.DepotID,
    d.DepotCode,
    d.DepotName,
    d.DepotType,
    d.Location,
    i.ItemID,
    i.NSN,
    i.ItemName,
    i.Category,
    i.UnitOfIssue,
    i.ReorderLevel,
    COALESCE(SUM(v.QuantityOnHand), 0)   AS TotalOnHand,
    COALESCE(SUM(v.ReservedQuantity), 0) AS TotalReserved,
    COALESCE(SUM(v.Available), 0)        AS TotalAvailable,
    (COALESCE(SUM(v.Available), 0) < i.ReorderLevel) AS IsBelowReorder
FROM Depots d
JOIN Items i
    ON (d.DepotType = 'AMMUNITION_DEPOT' AND i.Category = 'AMMUNITION')
    OR (d.DepotType = 'HANGAR' AND i.Category IN ('AIRCRAFT', 'TANK'))
LEFT JOIN v_LotAvailability v
    ON v.DepotID = d.DepotID
   AND v.ItemID  = i.ItemID
   AND v.IsQuarantined = FALSE
   AND v.IsExpired = FALSE
WHERE d.IsActive = TRUE
  AND i.IsActive = TRUE
GROUP BY
    d.DepotID, d.DepotCode, d.DepotName, d.DepotType, d.Location,
    i.ItemID, i.NSN, i.ItemName, i.Category, i.UnitOfIssue, i.ReorderLevel
HAVING COALESCE(SUM(v.ReceivedQuantity), 0) > 0;

-- Hangar varlik ozeti (AIRCRAFT ve TANK hazirlik durumu + 3D teknik ozellikler)
CREATE OR REPLACE VIEW v_HangarSummary AS
SELECT
    d.DepotID,
    d.DepotCode,
    d.DepotName,
    d.Location,
    i.ItemID,
    i.NSN,
    i.ModelCode,
    i.ItemName,
    i.Category,
    i.UnitWeightKg,
    i.Manufacturer,
    i.OriginCountry,
    i.CrewCapacity,
    i.MaxSpeedKmh,
    i.RangeKm,
    i.PrimaryArmament,
    i.ArmorOrAirframe,
    i.EngineSpec,
    i.RoleDescription,
    COALESCE(SUM(v.QuantityOnHand), 0)   AS TotalUnits,
    COALESCE(SUM(v.ReservedQuantity), 0) AS ReservedUnits,
    COALESCE(SUM(CASE WHEN v.IsQuarantined = TRUE THEN v.QuantityOnHand ELSE 0 END), 0) AS MaintenanceUnits,
    COALESCE(SUM(CASE WHEN v.IsQuarantined = FALSE THEN v.Available ELSE 0 END), 0) AS ReadyUnits
FROM Depots d
JOIN Items i ON i.Category IN ('AIRCRAFT', 'TANK') AND i.IsActive = TRUE
LEFT JOIN v_LotAvailability v ON v.DepotID = d.DepotID AND v.ItemID = i.ItemID
WHERE d.DepotType = 'HANGAR'
  AND d.IsActive = TRUE
GROUP BY
    d.DepotID, d.DepotCode, d.DepotName, d.Location,
    i.ItemID, i.NSN, i.ModelCode, i.ItemName, i.Category, i.UnitWeightKg,
    i.Manufacturer, i.OriginCountry, i.CrewCapacity, i.MaxSpeedKmh, i.RangeKm,
    i.PrimaryArmament, i.ArmorOrAirframe, i.EngineSpec, i.RoleDescription
HAVING COALESCE(SUM(v.QuantityOnHand), 0) > 0;

-- Tedarik talepleri genel gorunumu, SLA suresi ve karsilama orani
CREATE OR REPLACE VIEW v_TicketOverview AS
SELECT
    t.TicketID,
    t.TicketNumber,
    t.RequestingUnitID,
    u.UnitCode,
    u.UnitName,
    u.City AS UnitCity,
    t.CommanderID,
    CONCAT(cmd.RankCode, ' ', cmd.FirstName, ' ', cmd.LastName) AS CommanderName,
    t.ApprovedByID,
    CONCAT(gen.RankCode, ' ', gen.FirstName, ' ', gen.LastName) AS ApprovedByName,
    t.AssignedDispatcherID,
    CONCAT(dsp.RankCode, ' ', dsp.FirstName, ' ', dsp.LastName) AS AssignedDispatcherName,
    t.SoldierCount,
    t.Priority,
    t.Status,
    t.CreatedAt,
    t.SubmittedAt,
    t.DecidedAt,
    t.CancelledAt,
    t.RequiredByDate,
    t.Justification,
    t.RejectionReason,
    CASE t.Priority
        WHEN 'EMERGENCY' THEN DATE_ADD(t.SubmittedAt, INTERVAL 2 HOUR)
        WHEN 'URGENT'    THEN DATE_ADD(t.SubmittedAt, INTERVAL 24 HOUR)
        WHEN 'PRIORITY'  THEN DATE_ADD(t.SubmittedAt, INTERVAL 72 HOUR)
        WHEN 'ROUTINE'   THEN DATE_ADD(t.SubmittedAt, INTERVAL 7 DAY)
    END AS DecisionDeadline,
    CASE
        WHEN t.SubmittedAt IS NULL THEN FALSE
        WHEN COALESCE(t.DecidedAt, NOW()) >
            CASE t.Priority
                WHEN 'EMERGENCY' THEN DATE_ADD(t.SubmittedAt, INTERVAL 2 HOUR)
                WHEN 'URGENT'    THEN DATE_ADD(t.SubmittedAt, INTERVAL 24 HOUR)
                WHEN 'PRIORITY'  THEN DATE_ADD(t.SubmittedAt, INTERVAL 72 HOUR)
                WHEN 'ROUTINE'   THEN DATE_ADD(t.SubmittedAt, INTERVAL 7 DAY)
            END
        THEN TRUE
        ELSE FALSE
    END AS IsOverdue,
    COALESCE(ti_agg.LineCount, 0)      AS LineCount,
    COALESCE(ti_agg.TotalRequested, 0) AS TotalRequested,
    COALESCE(ti_agg.TotalApproved, 0)  AS TotalApproved,
    COALESCE(ti_agg.TotalWeightKg, 0)  AS EstimatedWeightKg,
    COALESCE(al_agg.TotalAllocated, 0) AS TotalAllocated,
    COALESCE(al_agg.TotalDelivered, 0) AS TotalDelivered,
    CASE
        WHEN COALESCE(ti_agg.TotalApproved, 0) = 0 THEN 0.00
        ELSE ROUND((COALESCE(al_agg.TotalDelivered, 0) / ti_agg.TotalApproved) * 100, 2)
    END AS FulfillmentPct
FROM SupplyTickets t
JOIN Units u         ON u.UnitID = t.RequestingUnitID
JOIN Personnel cmd   ON cmd.PersonnelID = t.CommanderID
LEFT JOIN Personnel gen ON gen.PersonnelID = t.ApprovedByID
LEFT JOIN Personnel dsp ON dsp.PersonnelID = t.AssignedDispatcherID
LEFT JOIN (
    SELECT ti.TicketID,
           COUNT(*) AS LineCount,
           SUM(ti.QuantityRequested) AS TotalRequested,
           SUM(COALESCE(ti.QuantityApproved, 0)) AS TotalApproved,
           SUM(COALESCE(ti.QuantityApproved, ti.QuantityRequested) * i.UnitWeightKg) AS TotalWeightKg
      FROM TicketItems ti
      JOIN Items i ON i.ItemID = ti.ItemID
     GROUP BY ti.TicketID
) ti_agg ON ti_agg.TicketID = t.TicketID
LEFT JOIN (
    SELECT a.TicketID,
           SUM(CASE WHEN a.ReleasedAt IS NULL THEN a.Quantity ELSE 0 END) AS TotalAllocated,
           SUM(CASE WHEN a.ReleasedAt IS NULL AND d.Status = 'DELIVERED' THEN a.Quantity ELSE 0 END) AS TotalDelivered
      FROM Allocations a
      LEFT JOIN Dispatches d ON d.DispatchID = a.DispatchID
     GROUP BY a.TicketID
) al_agg ON al_agg.TicketID = t.TicketID;

-- Konvoy sevkiyat ozeti
CREATE OR REPLACE VIEW v_DispatchSummary AS
SELECT
    dsp.DispatchID,
    dsp.DispatchNumber,
    dsp.ConvoyCode,
    dsp.Status,
    dsp.TicketID,
    t.TicketNumber,
    t.Priority,
    t.RequestingUnitID AS DestinationUnitID,
    u.UnitCode         AS DestinationUnitCode,
    u.UnitName         AS DestinationUnitName,
    u.City             AS DestinationCity,
    dsp.OriginDepotID,
    dep.DepotCode      AS OriginDepotCode,
    dep.DepotName      AS OriginDepotName,
    dep.DepotType      AS OriginDepotType,
    dsp.DispatcherID,
    CONCAT(p.RankCode, ' ', p.FirstName, ' ', p.LastName) AS DispatcherName,
    dsp.AssignedSoldiers,
    COALESCE(SUM(CASE WHEN a.ReleasedAt IS NULL THEN a.Quantity ELSE 0 END), 0) AS TotalCargoUnits,
    COALESCE(SUM(CASE WHEN a.ReleasedAt IS NULL THEN a.Quantity * i.UnitWeightKg ELSE 0 END), 0.00) AS TotalWeightKg,
    dsp.PlannedDeparture,
    dsp.ExpectedArrival,
    dsp.DispatchedAt,
    dsp.DeliveredAt,
    dsp.ReceivedByID,
    CONCAT(rec.RankCode, ' ', rec.FirstName, ' ', rec.LastName) AS ReceivedByName
FROM Dispatches dsp
JOIN SupplyTickets t  ON t.TicketID = dsp.TicketID
JOIN Units u          ON u.UnitID   = t.RequestingUnitID
JOIN Depots dep       ON dep.DepotID = dsp.OriginDepotID
JOIN Personnel p      ON p.PersonnelID = dsp.DispatcherID
LEFT JOIN Personnel rec ON rec.PersonnelID = dsp.ReceivedByID
LEFT JOIN Allocations a ON a.DispatchID = dsp.DispatchID
LEFT JOIN Items i       ON i.ItemID = a.ItemID
GROUP BY
    dsp.DispatchID, dsp.DispatchNumber, dsp.ConvoyCode, dsp.Status,
    dsp.TicketID, t.TicketNumber, t.Priority,
    t.RequestingUnitID, u.UnitCode, u.UnitName, u.City,
    dsp.OriginDepotID, dep.DepotCode, dep.DepotName, dep.DepotType,
    dsp.DispatcherID, p.RankCode, p.FirstName, p.LastName,
    dsp.AssignedSoldiers, dsp.PlannedDeparture, dsp.ExpectedArrival,
    dsp.DispatchedAt, dsp.DeliveredAt, dsp.ReceivedByID,
    rec.RankCode, rec.FirstName, rec.LastName;

-- ============================================================================
-- BOLUM 3: TETIKLEYICILER (TRIGGERS)
-- ============================================================================

DELIMITER $$

-- 3.1 Soldiers BEFORE INSERT: Sadece aktif REGISTRAR veya SYS_GENERAL asker kaydedebilir
CREATE TRIGGER trg_soldier_bi
BEFORE INSERT ON Soldiers
FOR EACH ROW
BEGIN
    DECLARE v_role        VARCHAR(20);
    DECLARE v_status      VARCHAR(20);
    DECLARE v_unit_active BOOLEAN;

    SELECT IsActive INTO v_unit_active FROM Units WHERE UnitID = NEW.UnitID;
    IF v_unit_active IS NULL OR v_unit_active = FALSE THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Asker kaydi yalnizca aktif bir askeri birlige yapilabilir.';
    END IF;

    SELECT Role, Status INTO v_role, v_status
      FROM Personnel
     WHERE PersonnelID = NEW.RegisteredByID;

    IF v_status <> 'ACTIVE' OR v_role NOT IN ('REGISTRAR', 'SYS_GENERAL') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Asker kaydi yalnizca aktif REGISTRAR veya SYS_GENERAL tarafindan yapilabilir.';
    END IF;
END$$

-- 3.2 Stocks BEFORE INSERT: Kategori-Tesis uyumu ve REGISTRAR yetkisi
CREATE TRIGGER trg_stock_bi
BEFORE INSERT ON Stocks
FOR EACH ROW
BEGIN
    DECLARE v_depot_type VARCHAR(25);
    DECLARE v_item_cat   VARCHAR(20);
    DECLARE v_rec_status VARCHAR(20);
    DECLARE v_rec_role   VARCHAR(20);

    SELECT DepotType INTO v_depot_type FROM Depots WHERE DepotID = NEW.DepotID;
    SELECT Category  INTO v_item_cat   FROM Items  WHERE ItemID  = NEW.ItemID;
    SELECT Status, Role INTO v_rec_status, v_rec_role FROM Personnel WHERE PersonnelID = NEW.ReceivedByID;

    IF v_rec_status <> 'ACTIVE' OR v_rec_role <> 'REGISTRAR' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Envanter girisi yalnizca aktif REGISTRAR tarafindan yapilabilir.';
    END IF;

    IF v_item_cat = 'AMMUNITION' AND v_depot_type <> 'AMMUNITION_DEPOT' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'AMMUNITION kalemleri yalnizca AMMUNITION_DEPOT tesislerine kaydedilebilir.';
    END IF;

    IF v_item_cat IN ('AIRCRAFT', 'TANK') AND v_depot_type <> 'HANGAR' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'AIRCRAFT ve TANK varliklari yalnizca HANGAR tesislerine kaydedilebilir.';
    END IF;
END$$

-- 3.3 Stocks BEFORE UPDATE: Lot kimlik bilgileri ve ilk giris miktari degistirilemez
CREATE TRIGGER trg_stock_bu
BEFORE UPDATE ON Stocks
FOR EACH ROW
BEGIN
    IF OLD.ReceivedQuantity <> NEW.ReceivedQuantity
       OR OLD.DepotID <> NEW.DepotID
       OR OLD.ItemID <> NEW.ItemID
       OR OLD.LotNumber <> NEW.LotNumber
       OR OLD.ReceivedDate <> NEW.ReceivedDate
       OR OLD.ReceivedByID <> NEW.ReceivedByID THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Stok lotunun temel kayit bilgileri ve ilk giris miktari degistirilemez.';
    END IF;
END$$

-- 3.4 SupplyTickets BEFORE INSERT: Sadece birligin aktif COMMANDER personeli talep acabilir
CREATE TRIGGER trg_ticket_bi
BEFORE INSERT ON SupplyTickets
FOR EACH ROW
BEGIN
    DECLARE v_status      VARCHAR(20);
    DECLARE v_role        VARCHAR(20);
    DECLARE v_unit_id     INT UNSIGNED;
    DECLARE v_unit_active BOOLEAN;

    SELECT IsActive INTO v_unit_active FROM Units WHERE UnitID = NEW.RequestingUnitID;
    IF v_unit_active IS NULL OR v_unit_active = FALSE THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Tedarik talebi yalnizca aktif bir birlik adina olusturulabilir.';
    END IF;

    SELECT Status, Role, UnitID INTO v_status, v_role, v_unit_id
      FROM Personnel
     WHERE PersonnelID = NEW.CommanderID;

    IF v_status <> 'ACTIVE' OR v_role <> 'COMMANDER' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Tedarik talebi yalnizca aktif COMMANDER rolu tarafindan acilabilir.';
    END IF;

    IF v_unit_id <> NEW.RequestingUnitID THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Komutan yalnizca kendi birligi adina tedarik talebi acabilir.';
    END IF;

    IF NEW.Status <> 'DRAFT' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Yeni tedarik talepleri DRAFT durumunda baslamalidir.';
    END IF;
END$$

-- 3.5 SupplyTickets BEFORE UPDATE: Durum gecisleri, SYS_GENERAL onayi, DISPATCHER atamasi
CREATE TRIGGER trg_ticket_bu
BEFORE UPDATE ON SupplyTickets
FOR EACH ROW
BEGIN
    DECLARE v_line_count     INT;
    DECLARE v_gen_status     VARCHAR(20);
    DECLARE v_gen_role       VARCHAR(20);
    DECLARE v_dsp_status     VARCHAR(20);
    DECLARE v_dsp_role       VARCHAR(20);
    DECLARE v_dispatched_cnt INT;

    IF OLD.Status IN ('DELIVERED', 'REJECTED', 'CANCELLED') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Tamamlanmis, reddedilmis veya iptal edilmis talepler degistirilemez.';
    END IF;

    IF OLD.Status <> NEW.Status THEN
        IF NOT (
            (OLD.Status = 'DRAFT'      AND NEW.Status IN ('PENDING', 'CANCELLED')) OR
            (OLD.Status = 'PENDING'    AND NEW.Status IN ('APPROVED', 'REJECTED', 'CANCELLED')) OR
            (OLD.Status = 'APPROVED'   AND NEW.Status IN ('DISPATCHED', 'DELIVERED', 'CANCELLED')) OR
            (OLD.Status = 'DISPATCHED' AND NEW.Status IN ('IN_TRANSIT', 'DELIVERED', 'CANCELLED')) OR
            (OLD.Status = 'IN_TRANSIT' AND NEW.Status IN ('DELIVERED', 'CANCELLED'))
        ) THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Gecersiz tedarik talebi durum gecisi.';
        END IF;
    END IF;

    IF OLD.Status = 'DRAFT' AND NEW.Status = 'PENDING' THEN
        SELECT COUNT(*) INTO v_line_count
          FROM TicketItems
         WHERE TicketID = NEW.TicketID;

        IF v_line_count < 1 OR v_line_count > 25 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Onaya gonderilecek talepte en az 1, en fazla 25 kalem bulunmalidir.';
        END IF;
    END IF;

    IF OLD.Status = 'PENDING' AND NEW.Status IN ('APPROVED', 'REJECTED') THEN
        SELECT Status, Role INTO v_gen_status, v_gen_role
          FROM Personnel
         WHERE PersonnelID = NEW.ApprovedByID;

        IF v_gen_status <> 'ACTIVE' OR v_gen_role <> 'SYS_GENERAL' THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Tedarik taleplerini yalnizca aktif SYS_GENERAL onaylayabilir veya reddedebilir.';
        END IF;

        IF NEW.Status = 'APPROVED' THEN
            SELECT Status, Role INTO v_dsp_status, v_dsp_role
              FROM Personnel
             WHERE PersonnelID = NEW.AssignedDispatcherID;

            IF v_dsp_status <> 'ACTIVE' OR v_dsp_role <> 'DISPATCHER' THEN
                SIGNAL SQLSTATE '45000'
                    SET MESSAGE_TEXT = 'Onaylanan talep yalnizca aktif bir DISPATCHER personeline atanabilir.';
            END IF;
        END IF;
    END IF;

    IF NEW.Status = 'CANCELLED' THEN
        SELECT COUNT(*) INTO v_dispatched_cnt
          FROM Dispatches
         WHERE TicketID = NEW.TicketID
           AND Status IN ('DISPATCHED', 'IN_TRANSIT', 'DELIVERED');

        IF v_dispatched_cnt > 0 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Sevkiyati baslamis bir tedarik talebi iptal edilemez.';
        END IF;
    END IF;
END$$

-- 3.6 Fiziksel silme engelleri
CREATE TRIGGER trg_ticket_bd
BEFORE DELETE ON SupplyTickets
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Tedarik talepleri fiziksel olarak silinemez; iptal durumuna aliniz.';
END$$

CREATE TRIGGER trg_ti_bd
BEFORE DELETE ON TicketItems
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Talep kalemleri fiziksel olarak silinemez; taslak talebi iptal edip yeniden aciniz.';
END$$

CREATE TRIGGER trg_alloc_bd
BEFORE DELETE ON Allocations
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Stok rezervasyonlari fiziksel olarak silinemez; serbest birakma islemi kullaniniz.';
END$$

-- 3.7 TicketItems BEFORE INSERT & UPDATE
CREATE TRIGGER trg_ti_bi
BEFORE INSERT ON TicketItems
FOR EACH ROW
BEGIN
    DECLARE v_tck_status VARCHAR(20);
    DECLARE v_line_count INT;

    SELECT Status INTO v_tck_status FROM SupplyTickets WHERE TicketID = NEW.TicketID;
    IF v_tck_status <> 'DRAFT' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Talep kalemleri yalnizca DRAFT durumundaki taleplere eklenebilir.';
    END IF;

    SELECT COUNT(*) INTO v_line_count FROM TicketItems WHERE TicketID = NEW.TicketID;
    IF v_line_count >= 25 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Bir tedarik talebine en fazla 25 kalem eklenebilir.';
    END IF;
END$$

CREATE TRIGGER trg_ti_bu
BEFORE UPDATE ON TicketItems
FOR EACH ROW
BEGIN
    DECLARE v_tck_status VARCHAR(20);

    SELECT Status INTO v_tck_status FROM SupplyTickets WHERE TicketID = NEW.TicketID;

    IF OLD.TicketID <> NEW.TicketID OR OLD.ItemID <> NEW.ItemID OR OLD.QuantityRequested <> NEW.QuantityRequested THEN
        IF v_tck_status <> 'DRAFT' THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Talep edilen kalem ve miktarlar yalnizca DRAFT durumundayken duzenlenebilir.';
        END IF;
    END IF;

    IF NOT (OLD.QuantityApproved <=> NEW.QuantityApproved) THEN
        IF v_tck_status <> 'PENDING' THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Onay miktari yalnizca PENDING durumundaki taleplerde belirlenebilir.';
        END IF;
    END IF;
END$$

-- 3.8 Allocations BEFORE INSERT: Karantina, SKT ve musait stok kontrolu
CREATE TRIGGER trg_alloc_bi
BEFORE INSERT ON Allocations
FOR EACH ROW
BEGIN
    DECLARE v_on_hand     INT UNSIGNED;
    DECLARE v_reserved    INT UNSIGNED;
    DECLARE v_quarantined BOOLEAN;
    DECLARE v_expiry      DATE;
    DECLARE v_available   BIGINT;

    SELECT QuantityOnHand, IsQuarantined, ExpiryDate
      INTO v_on_hand, v_quarantined, v_expiry
      FROM Stocks
     WHERE StockID = NEW.StockID;

    IF v_quarantined = TRUE THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Karantinadaki veya bakimdaki stok lotundan rezervasyon yapilamaz.';
    END IF;

    IF v_expiry IS NOT NULL AND v_expiry <= CURRENT_DATE THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Son kullanma tarihi gecmis muhimmat lotundan rezervasyon yapilamaz.';
    END IF;

    SELECT COALESCE(SUM(a.Quantity), 0)
      INTO v_reserved
      FROM Allocations a
      LEFT JOIN Dispatches d ON d.DispatchID = a.DispatchID
     WHERE a.StockID = NEW.StockID
       AND a.ReleasedAt IS NULL
       AND (a.DispatchID IS NULL OR d.Status = 'PLANNED');

    SET v_available = CAST(v_on_hand AS SIGNED) - CAST(v_reserved AS SIGNED);
    IF v_available < NEW.Quantity THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Secilen stok lotunda yeterli kullanilabilir miktar bulunmamaktadir.';
    END IF;
END$$

-- 3.9 Dispatches BEFORE INSERT: Sadece aktif DISPATCHER onayli talep icin sevkiyat olusturabilir
CREATE TRIGGER trg_dispatch_bi
BEFORE INSERT ON Dispatches
FOR EACH ROW
BEGIN
    DECLARE v_tck_status VARCHAR(20);
    DECLARE v_dsp_status VARCHAR(20);
    DECLARE v_dsp_role   VARCHAR(20);

    SELECT Status INTO v_tck_status FROM SupplyTickets WHERE TicketID = NEW.TicketID;
    IF v_tck_status NOT IN ('APPROVED', 'DISPATCHED', 'IN_TRANSIT') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Sevkiyat yalnizca onaylanmis tedarik talepleri icin planlanabilir.';
    END IF;

    SELECT Status, Role INTO v_dsp_status, v_dsp_role
      FROM Personnel
     WHERE PersonnelID = NEW.DispatcherID;

    IF v_dsp_status <> 'ACTIVE' OR v_dsp_role <> 'DISPATCHER' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Sevkiyat yalnizca aktif DISPATCHER tarafindan olusturulabilir.';
    END IF;
END$$

-- 3.10 Dispatches BEFORE UPDATE: Durum gecisleri, cikis oncesi stok dogrulama, teslimat kontrolu
CREATE TRIGGER trg_dispatch_bu
BEFORE UPDATE ON Dispatches
FOR EACH ROW
BEGIN
    DECLARE v_alloc_count INT;
    DECLARE v_bad_lots    INT;
    DECLARE v_req_unit_id INT UNSIGNED;
    DECLARE v_rec_unit_id INT UNSIGNED;
    DECLARE v_rec_status  VARCHAR(20);

    IF OLD.Status IN ('DELIVERED', 'CANCELLED', 'RECALLED') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Teslim edilmis, iptal edilmis veya geri cagrilmis sevkiyatlar degistirilemez.';
    END IF;

    IF OLD.Status <> NEW.Status THEN
        IF NOT (
            (OLD.Status = 'PLANNED'    AND NEW.Status IN ('DISPATCHED', 'CANCELLED')) OR
            (OLD.Status = 'DISPATCHED' AND NEW.Status IN ('IN_TRANSIT', 'DELIVERED', 'RECALLED')) OR
            (OLD.Status = 'IN_TRANSIT' AND NEW.Status IN ('DELIVERED', 'RECALLED'))
        ) THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Gecersiz sevkiyat durum gecisi.';
        END IF;
    END IF;

    IF OLD.Status = 'PLANNED' AND NEW.Status = 'DISPATCHED' THEN
        SELECT COUNT(*) INTO v_alloc_count
          FROM Allocations
         WHERE DispatchID = NEW.DispatchID
           AND ReleasedAt IS NULL;

        IF v_alloc_count = 0 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Rezerve kalem baglanmamis sevkiyat cikis yapamaz.';
        END IF;

        SELECT COUNT(*) INTO v_bad_lots
          FROM Allocations a
          JOIN Stocks s ON s.StockID = a.StockID
         WHERE a.DispatchID = NEW.DispatchID
           AND a.ReleasedAt IS NULL
           AND (
               s.IsQuarantined = TRUE
               OR (s.ExpiryDate IS NOT NULL AND s.ExpiryDate <= CURRENT_DATE)
               OR s.QuantityOnHand < a.Quantity
           );

        IF v_bad_lots > 0 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Sevkiyatta karantinada, suresi dolmus veya yetersiz stok lotu bulunuyor.';
        END IF;
    END IF;

    IF OLD.Status <> 'DELIVERED' AND NEW.Status = 'DELIVERED' THEN
        SELECT RequestingUnitID INTO v_req_unit_id
          FROM SupplyTickets
         WHERE TicketID = NEW.TicketID;

        SELECT UnitID, Status INTO v_rec_unit_id, v_rec_status
          FROM Personnel
         WHERE PersonnelID = NEW.ReceivedByID;

        IF v_rec_status <> 'ACTIVE' OR v_rec_unit_id <> v_req_unit_id THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Teslimati alan personel talep eden birligin aktif komutan/personeli olmalidir.';
        END IF;
    END IF;
END$$

-- 3.11 Dispatches AFTER UPDATE: Fiziksel stok dusumu ve SupplyTickets durum senkronizasyonu
CREATE TRIGGER trg_dispatch_au
AFTER UPDATE ON Dispatches
FOR EACH ROW
BEGIN
    DECLARE v_total_approved  BIGINT UNSIGNED;
    DECLARE v_total_delivered BIGINT UNSIGNED;
    DECLARE v_active_dsp_cnt  INT DEFAULT 0;

    IF OLD.Status = 'PLANNED' AND NEW.Status = 'DISPATCHED' THEN
        UPDATE Stocks s
        JOIN (
            SELECT StockID, SUM(Quantity) AS QtyToDeduct
              FROM Allocations
             WHERE DispatchID = NEW.DispatchID
               AND ReleasedAt IS NULL
             GROUP BY StockID
        ) d ON d.StockID = s.StockID
        SET s.QuantityOnHand = s.QuantityOnHand - d.QtyToDeduct;

        UPDATE SupplyTickets
           SET Status = 'DISPATCHED'
         WHERE TicketID = NEW.TicketID
           AND Status = 'APPROVED';
    END IF;

    IF OLD.Status = 'DISPATCHED' AND NEW.Status = 'IN_TRANSIT' THEN
        UPDATE SupplyTickets
           SET Status = 'IN_TRANSIT'
         WHERE TicketID = NEW.TicketID
           AND Status = 'DISPATCHED';
    END IF;

    IF OLD.Status <> 'DELIVERED' AND NEW.Status = 'DELIVERED' THEN
        SELECT COALESCE(SUM(QuantityApproved), 0)
          INTO v_total_approved
          FROM TicketItems
         WHERE TicketID = NEW.TicketID;

        SELECT COALESCE(SUM(a.Quantity), 0)
          INTO v_total_delivered
          FROM Allocations a
          JOIN Dispatches d ON d.DispatchID = a.DispatchID
         WHERE a.TicketID = NEW.TicketID
           AND a.ReleasedAt IS NULL
           AND d.Status = 'DELIVERED';

        IF v_total_approved > 0 AND v_total_delivered >= v_total_approved THEN
            UPDATE SupplyTickets
               SET Status = 'DELIVERED'
             WHERE TicketID = NEW.TicketID
               AND Status IN ('APPROVED', 'DISPATCHED', 'IN_TRANSIT');
        END IF;
    END IF;

    IF OLD.Status IN ('DISPATCHED', 'IN_TRANSIT') AND NEW.Status = 'RECALLED' THEN
        UPDATE Stocks s
        JOIN (
            SELECT StockID, SUM(Quantity) AS QtyToRestore
              FROM Allocations
             WHERE DispatchID = NEW.DispatchID
               AND ReleasedAt IS NULL
             GROUP BY StockID
        ) d ON d.StockID = s.StockID
        SET s.QuantityOnHand = s.QuantityOnHand + d.QtyToRestore;

        UPDATE Allocations
           SET DispatchID   = NULL,
               ReleasedAt   = NOW(),
               ReleasedByID = COALESCE(@current_actor_id, NEW.DispatcherID)
         WHERE DispatchID   = NEW.DispatchID
           AND ReleasedAt IS NULL;

        SELECT COUNT(*) INTO v_active_dsp_cnt
          FROM Dispatches
         WHERE TicketID = NEW.TicketID
           AND Status IN ('PLANNED', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED');

        IF v_active_dsp_cnt = 0 THEN
            UPDATE SupplyTickets
               SET Status        = 'CANCELLED',
                   CancelledByID = COALESCE(@current_actor_id, NEW.DispatcherID),
                   CancelledAt   = NOW()
             WHERE TicketID      = NEW.TicketID
               AND Status IN ('APPROVED', 'DISPATCHED', 'IN_TRANSIT');
        END IF;
    END IF;
END$$

-- 3.12 Personnel AFTER UPDATE: Hassas degisiklikleri AuditLog tablosuna yaz
CREATE TRIGGER trg_pers_au
AFTER UPDATE ON Personnel
FOR EACH ROW
BEGIN
    IF OLD.Role <> NEW.Role THEN
        INSERT INTO AuditLog (EntityType, EntityID, FieldName, OldValue, NewValue, ChangedByID)
        VALUES ('Personnel', NEW.PersonnelID, 'Role', OLD.Role, NEW.Role, @current_actor_id);
    END IF;
    IF OLD.UnitID <> NEW.UnitID THEN
        INSERT INTO AuditLog (EntityType, EntityID, FieldName, OldValue, NewValue, ChangedByID)
        VALUES ('Personnel', NEW.PersonnelID, 'UnitID', CAST(OLD.UnitID AS CHAR), CAST(NEW.UnitID AS CHAR), @current_actor_id);
    END IF;
    IF OLD.ClearanceLevel <> NEW.ClearanceLevel THEN
        INSERT INTO AuditLog (EntityType, EntityID, FieldName, OldValue, NewValue, ChangedByID)
        VALUES ('Personnel', NEW.PersonnelID, 'ClearanceLevel', OLD.ClearanceLevel, NEW.ClearanceLevel, @current_actor_id);
    END IF;
    IF OLD.Status <> NEW.Status THEN
        INSERT INTO AuditLog (EntityType, EntityID, FieldName, OldValue, NewValue, ChangedByID)
        VALUES ('Personnel', NEW.PersonnelID, 'Status', OLD.Status, NEW.Status, @current_actor_id);
    END IF;
END$$

-- ============================================================================
-- BOLUM 4: SAKLI YORDAMLAR (STORED PROCEDURES)
-- ============================================================================

-- 4.1 sp_approve_ticket: Atomik onay + FEFO/Hangar stok rezervasyonu + Dispatcher atamasi
CREATE PROCEDURE sp_approve_ticket(
    IN p_ticket_id     BIGINT UNSIGNED,
    IN p_general_id    INT UNSIGNED,
    IN p_dispatcher_id INT UNSIGNED
)
BEGIN
    DECLARE v_status     VARCHAR(20);
    DECLARE v_ti_id      BIGINT UNSIGNED;
    DECLARE v_item_id    INT UNSIGNED;
    DECLARE v_qty_req    INT UNSIGNED;
    DECLARE v_remaining  INT UNSIGNED;
    DECLARE v_stock_id   BIGINT UNSIGNED;
    DECLARE v_depot_id   INT UNSIGNED;
    DECLARE v_on_hand    INT UNSIGNED;
    DECLARE v_reserved   INT UNSIGNED;
    DECLARE v_available  BIGINT;
    DECLARE v_take       INT UNSIGNED;
    DECLARE v_done_items BOOLEAN DEFAULT FALSE;
    DECLARE v_done_lots  BOOLEAN DEFAULT FALSE;

    DECLARE cur_items CURSOR FOR
        SELECT TicketItemID, ItemID, QuantityRequested
          FROM TicketItems
         WHERE TicketID = p_ticket_id
         ORDER BY TicketItemID ASC;

    DECLARE cur_lots CURSOR FOR
        SELECT s.StockID, s.DepotID, s.QuantityOnHand
          FROM Stocks s
          JOIN Depots d ON d.DepotID = s.DepotID
         WHERE s.ItemID = v_item_id
           AND d.IsActive = TRUE
           AND s.IsQuarantined = FALSE
           AND (s.ExpiryDate IS NULL OR s.ExpiryDate > CURRENT_DATE)
           AND s.QuantityOnHand > 0
         ORDER BY (s.ExpiryDate IS NULL) ASC, s.ExpiryDate ASC, s.StockID ASC
         FOR UPDATE;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done_items = TRUE, v_done_lots = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT Status INTO v_status
      FROM SupplyTickets
     WHERE TicketID = p_ticket_id
       FOR UPDATE;

    IF v_status IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Tedarik talebi bulunamadi.';
    END IF;

    IF v_status <> 'PENDING' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Yalnizca PENDING durumundaki talepler onaylanabilir.';
    END IF;

    UPDATE TicketItems
       SET QuantityApproved = COALESCE(QuantityApproved, QuantityRequested)
     WHERE TicketID = p_ticket_id;

    UPDATE SupplyTickets
       SET Status               = 'APPROVED',
           ApprovedByID         = p_general_id,
           AssignedDispatcherID = p_dispatcher_id,
           DecidedAt            = NOW()
     WHERE TicketID             = p_ticket_id
       AND Status               = 'PENDING';

    OPEN cur_items;
    item_loop: LOOP
        SET v_done_items = FALSE;
        FETCH cur_items INTO v_ti_id, v_item_id, v_qty_req;
        IF v_done_items THEN
            LEAVE item_loop;
        END IF;

        SELECT COALESCE(QuantityApproved, QuantityRequested)
          INTO v_remaining
          FROM TicketItems
         WHERE TicketItemID = v_ti_id;

        IF v_remaining = 0 THEN
            ITERATE item_loop;
        END IF;

        OPEN cur_lots;
        lot_loop: LOOP
            SET v_done_lots = FALSE;
            FETCH cur_lots INTO v_stock_id, v_depot_id, v_on_hand;
            IF v_done_lots OR v_remaining = 0 THEN
                LEAVE lot_loop;
            END IF;

            SELECT COALESCE(SUM(a.Quantity), 0)
              INTO v_reserved
              FROM Allocations a
              LEFT JOIN Dispatches d ON d.DispatchID = a.DispatchID
             WHERE a.StockID = v_stock_id
               AND a.ReleasedAt IS NULL
               AND (a.DispatchID IS NULL OR d.Status = 'PLANNED');

            SET v_available = CAST(v_on_hand AS SIGNED) - CAST(v_reserved AS SIGNED);
            IF v_available > 0 THEN
                SET v_take = LEAST(v_remaining, v_available);

                INSERT INTO Allocations (
                    TicketItemID, TicketID, ItemID, StockID, DepotID,
                    DispatchID, Quantity, AllocatedByID
                ) VALUES (
                    v_ti_id, p_ticket_id, v_item_id, v_stock_id, v_depot_id,
                    NULL, v_take, p_general_id
                );

                SET v_remaining = v_remaining - v_take;
            END IF;
        END LOOP lot_loop;
        CLOSE cur_lots;

        IF v_remaining > 0 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Talep kalemini karsilayacak yeterli hangar veya muhimmat stogu yok.';
        END IF;
    END LOOP item_loop;
    CLOSE cur_items;

    COMMIT;
END$$

-- 4.2 sp_cancel_ticket: Sevk oncesi atomik iptal ve rezervasyon serbest birakma
CREATE PROCEDURE sp_cancel_ticket(
    IN p_ticket_id BIGINT UNSIGNED,
    IN p_actor_id  INT UNSIGNED
)
BEGIN
    DECLARE v_dispatched_cnt INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT TicketID FROM SupplyTickets WHERE TicketID = p_ticket_id FOR UPDATE;

    SELECT COUNT(*) INTO v_dispatched_cnt
      FROM Dispatches
     WHERE TicketID = p_ticket_id
       AND Status IN ('DISPATCHED', 'IN_TRANSIT', 'DELIVERED');

    IF v_dispatched_cnt > 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Sevkiyati baslamis bir talep iptal edilemez.';
    END IF;

    UPDATE Allocations
       SET DispatchID   = NULL,
           ReleasedByID = p_actor_id,
           ReleasedAt   = NOW()
     WHERE TicketID     = p_ticket_id
       AND ReleasedAt IS NULL;

    UPDATE Dispatches
       SET Status   = 'CANCELLED'
     WHERE TicketID = p_ticket_id
       AND Status   = 'PLANNED';

    UPDATE SupplyTickets
       SET Status        = 'CANCELLED',
           CancelledByID = p_actor_id,
           CancelledAt   = NOW()
     WHERE TicketID      = p_ticket_id;

    COMMIT;
END$$

-- 4.3 sp_update_personnel: Personel guncelleme (fk_units_commander ihlalinde 1451 ER_ROW_IS_REFERENCED_2 doner)
CREATE PROCEDURE sp_update_personnel(
    IN p_personnel_id INT UNSIGNED,
    IN p_rank_code    VARCHAR(10),
    IN p_role         VARCHAR(20),
    IN p_unit_id      INT UNSIGNED,
    IN p_clearance    VARCHAR(20),
    IN p_status       VARCHAR(20)
)
BEGIN
    UPDATE Personnel
       SET RankCode       = p_rank_code,
           Role           = p_role,
           UnitID         = p_unit_id,
           ClearanceLevel = p_clearance,
           Status         = p_status
     WHERE PersonnelID    = p_personnel_id;
END$$

DELIMITER ;
