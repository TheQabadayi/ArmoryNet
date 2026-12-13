const MERMAID_ERD = `erDiagram
    Units {
        INT UnitID PK
        VARCHAR UnitCode UK
        VARCHAR UnitName
        ENUM UnitType
        VARCHAR City
        ENUM Region
        INT CommanderID FK
        SMALLINT AuthorizedStrength
        BOOLEAN IsActive
    }

    Personnel {
        INT PersonnelID PK
        CHAR ServiceNumber UK
        VARCHAR FirstName
        VARCHAR LastName
        ENUM RankCode
        ENUM Role
        INT UnitID FK
        ENUM ClearanceLevel
        ENUM Status
        INT RegisteredByID FK
        DATETIME CreatedAt
    }

    Soldiers {
        INT SoldierID PK
        CHAR ServiceNumber UK
        VARCHAR FirstName
        VARCHAR LastName
        ENUM RankCode
        INT UnitID FK
        ENUM Specialty
        ENUM BloodType
        DATE BirthDate
        VARCHAR BirthCity
        DATE EnlistmentDate
        VARCHAR Callsign
        ENUM ClearanceLevel
        VARCHAR WeaponQualification
        VARCHAR EmergencyContact
        VARCHAR ServiceNotes
        ENUM Status
        INT RegisteredByID FK
        DATETIME RegisteredAt
    }

    Depots {
        INT DepotID PK
        VARCHAR DepotCode UK
        VARCHAR DepotName
        ENUM DepotType
        INT OperatingUnitID FK
        INT ManagerID FK
        VARCHAR Location
        BOOLEAN IsActive
    }

    Items {
        INT ItemID PK
        CHAR NSN UK
        VARCHAR ModelCode UK
        VARCHAR ItemName
        ENUM Category
        ENUM UnitOfIssue
        DECIMAL UnitWeightKg
        BOOLEAN IsHazardous
        SMALLINT ShelfLifeDays
        INT ReorderLevel
        VARCHAR Manufacturer
        VARCHAR OriginCountry
        SMALLINT CrewCapacity
        SMALLINT MaxSpeedKmh
        INT RangeKm
        VARCHAR PrimaryArmament
        VARCHAR ArmorOrAirframe
        VARCHAR EngineSpec
        VARCHAR RoleDescription
        BOOLEAN IsActive
    }

    Stocks {
        BIGINT StockID PK
        INT DepotID FK
        INT ItemID FK
        VARCHAR LotNumber UK
        INT ReceivedQuantity
        INT QuantityOnHand
        DATE ReceivedDate
        INT ReceivedByID FK
        DATE ExpiryDate
        BOOLEAN IsQuarantined
    }

    SupplyTickets {
        BIGINT TicketID PK
        VARCHAR TicketNumber UK
        INT RequestingUnitID FK
        INT CommanderID FK
        INT ApprovedByID FK
        INT AssignedDispatcherID FK
        INT CancelledByID FK
        INT SoldierCount
        ENUM Priority
        ENUM Status
        DATETIME CreatedAt
        DATETIME SubmittedAt
        DATETIME DecidedAt
        DATETIME CancelledAt
        DATE RequiredByDate
        VARCHAR Justification
        VARCHAR RejectionReason
    }

    TicketItems {
        BIGINT TicketItemID PK
        BIGINT TicketID FK
        INT ItemID FK
        INT QuantityRequested
        INT QuantityApproved
    }

    Dispatches {
        BIGINT DispatchID PK
        VARCHAR DispatchNumber UK
        BIGINT TicketID FK
        INT OriginDepotID FK
        INT DispatcherID FK
        VARCHAR ConvoyCode
        INT AssignedSoldiers
        ENUM Status
        DATETIME PlannedDeparture
        DATETIME ExpectedArrival
        DATETIME DispatchedAt
        DATETIME DeliveredAt
        INT ReceivedByID FK
    }

    Allocations {
        BIGINT AllocationID PK
        BIGINT TicketItemID FK
        BIGINT TicketID FK
        INT ItemID FK
        BIGINT StockID FK
        INT DepotID FK
        BIGINT DispatchID FK
        INT Quantity
        INT AllocatedByID FK
        DATETIME AllocatedAt
        INT ReleasedByID FK
        DATETIME ReleasedAt
    }

    AuditLog {
        BIGINT LogID PK
        VARCHAR EntityType
        BIGINT EntityID
        VARCHAR FieldName
        VARCHAR OldValue
        VARCHAR NewValue
        INT ChangedByID FK
        DATETIME ChangedAt
    }

    DocumentSequences {
        ENUM DocType PK
        SMALLINT SeqYear PK
        INT LastNumber
    }

    Units ||--o{ Personnel : "UnitID"
    Personnel |o--o| Units : "CommanderID_UnitID"
    Personnel |o--o{ Personnel : "RegisteredByID"
    Units ||--o{ Soldiers : "UnitID"
    Personnel ||--o{ Soldiers : "RegisteredByID"
    Units ||--o{ Depots : "OperatingUnitID"
    Personnel ||--o{ Depots : "ManagerID"
    Depots ||--o{ Stocks : "DepotID"
    Items ||--o{ Stocks : "ItemID"
    Personnel ||--o{ Stocks : "ReceivedByID"
    Units ||--o{ SupplyTickets : "RequestingUnitID"
    Personnel ||--o{ SupplyTickets : "CommanderID"
    Personnel |o--o{ SupplyTickets : "ApprovedByID"
    Personnel |o--o{ SupplyTickets : "AssignedDispatcherID"
    Personnel |o--o{ SupplyTickets : "CancelledByID"
    SupplyTickets ||--|{ TicketItems : "TicketID"
    Items ||--o{ TicketItems : "ItemID"
    SupplyTickets ||--o{ Dispatches : "TicketID"
    Depots ||--o{ Dispatches : "OriginDepotID"
    Personnel ||--o{ Dispatches : "DispatcherID"
    Personnel |o--o{ Dispatches : "ReceivedByID"
    TicketItems ||--o{ Allocations : "TicketItemID_TicketID_ItemID"
    Stocks ||--o{ Allocations : "StockID_ItemID_DepotID"
    Dispatches |o--o{ Allocations : "DispatchID_TicketID_DepotID"
    Personnel ||--o{ Allocations : "AllocatedByID"
    Personnel |o--o{ Allocations : "ReleasedByID"
    Personnel |o--o{ AuditLog : "ChangedByID"`;

const RELATIONSHIPS = [
  {
    id: 1,
    parent: 'Units',
    child: 'Personnel',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_pers_unit',
    columns: 'Personnel.UnitID → Units.UnitID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Her yetkili personel mutlaka bir askeri birliğe bağlıdır; bir birlikte birden fazla personel görev yapabilir.',
    en: 'Every authorized staff member belongs to a military unit; one unit can have many personnel.'
  },
  {
    id: 2,
    parent: 'Personnel',
    child: 'Units',
    cardinality: '0..1 : 0..1',
    notation: '|o--o|',
    constraint: 'fk_units_commander',
    columns: 'Units(CommanderID, UnitID) → Personnel(PersonnelID, UnitID)',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Bileşik yabancı anahtar: Bir birliğe atanan komutan mutlaka o birliğe kayıtlı olmalıdır ve aynı anda yalnızca tek birliği yönetebilir (uq_units_commander). Aktif komutanın birliği değiştirilmeye çalışılırsa MySQL 1451/1217 verir.',
    en: 'Composite FK: A unit commander must belong to that exact unit and can command at most one unit (uq_units_commander). Changing an active commander’s unit triggers MySQL 1451/1217.'
  },
  {
    id: 3,
    parent: 'Personnel',
    child: 'Personnel',
    cardinality: '0..1 : 0..N',
    notation: '|o--o{',
    constraint: 'fk_pers_registered_by',
    columns: 'Personnel.RegisteredByID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Öz-referanslı ilişki: Yeni komutan veya yetkili personeli sisteme kimin (SYS_GENERAL) kaydettiğini izler; kök general için NULL olabilir.',
    en: 'Self-referencing FK tracking which SYS_GENERAL registered each staff member; nullable for the root general.'
  },
  {
    id: 4,
    parent: 'Units',
    child: 'Soldiers',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_soldier_unit',
    columns: 'Soldiers.UnitID → Units.UnitID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Her kayıtlı asker (420+ kayıt) tek bir askeri birliğe atanır; bir birliğin çok sayıda askeri olabilir.',
    en: 'Every registered soldier (420+ records) belongs to one military unit; a unit has many soldiers.'
  },
  {
    id: 5,
    parent: 'Personnel',
    child: 'Soldiers',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_soldier_registered_by',
    columns: 'Soldiers.RegisteredByID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Asker kaydını oluşturan aktif REGISTRAR (veya SYS_GENERAL) personelini tutar (trg_soldier_bi ile doğrulanır).',
    en: 'Tracks the active REGISTRAR (or SYS_GENERAL) who registered the soldier (enforced by trg_soldier_bi).'
  },
  {
    id: 6,
    parent: 'Units',
    child: 'Depots',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_depots_unit',
    columns: 'Depots.OperatingUnitID → Units.UnitID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Her HANGAR veya AMMUNITION_DEPOT tesisinin hangi işletici birliğe bağlı olduğunu tanımlar.',
    en: 'Links each HANGAR or AMMUNITION_DEPOT facility to its operating military unit.'
  },
  {
    id: 7,
    parent: 'Personnel',
    child: 'Depots',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_depots_manager',
    columns: 'Depots.ManagerID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Her tesisin sorumlu yöneticisini Personnel tablosuna bağlar.',
    en: 'Associates each depot/hangar facility with its responsible manager in Personnel.'
  },
  {
    id: 8,
    parent: 'Depots',
    child: 'Stocks',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_stock_depot',
    columns: 'Stocks.DepotID → Depots.DepotID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Her stok lotu tek bir tesiste bulunur; trg_stock_bi ile AIRCRAFT/TANK yalnızca HANGAR’a, AMMUNITION yalnızca AMMUNITION_DEPOT’a eklenebilir.',
    en: 'Each stock lot resides in one facility; trg_stock_bi enforces AIRCRAFT/TANK in HANGAR and AMMUNITION in AMMUNITION_DEPOT.'
  },
  {
    id: 9,
    parent: 'Items',
    child: 'Stocks',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_stock_item',
    columns: 'Stocks.ItemID → Items.ItemID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Stok lotunun katalogdaki hangi ürüne ait olduğunu bağlar. Aynı tesis+ürün+lot ikilisi uq_stock_depot_item_lot ile tekildir.',
    en: 'Links each stock lot to its catalog Item. Uniqueness of (DepotID, ItemID, LotNumber) is enforced by uq_stock_depot_item_lot.'
  },
  {
    id: 10,
    parent: 'Personnel',
    child: 'Stocks',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_stock_received_by',
    columns: 'Stocks.ReceivedByID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Stok lotunu depoya/hangara teslim alan aktif REGISTRAR personelini izler.',
    en: 'Records the active REGISTRAR who received the stock batch into the facility.'
  },
  {
    id: 11,
    parent: 'Units',
    child: 'SupplyTickets',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_tck_unit',
    columns: 'SupplyTickets.RequestingUnitID → Units.UnitID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Tedarik talebinin hangi askeri birlik adına açıldığını gösterir.',
    en: 'Identifies the requesting military unit for each supply convoy ticket.'
  },
  {
    id: 12,
    parent: 'Personnel',
    child: 'SupplyTickets',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_tck_commander',
    columns: 'SupplyTickets.CommanderID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Talebi açan aktif COMMANDER personelini bağlar (trg_ticket_bi komutanın kendi birliği adına talep açtığını doğrular).',
    en: 'Links the active COMMANDER who created the ticket (trg_ticket_bi verifies unit ownership).'
  },
  {
    id: 13,
    parent: 'Personnel',
    child: 'SupplyTickets',
    cardinality: '0..1 : 0..N',
    notation: '|o--o{',
    constraint: 'fk_tck_approved_by',
    columns: 'SupplyTickets.ApprovedByID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Talebi onaylayan veya reddeden SYS_GENERAL personelini tutar. ck_tck_sod ile komutan kendi talebini onaylayamaz.',
    en: 'Records the SYS_GENERAL who approved or rejected the ticket. ck_tck_sod enforces separation of duties.'
  },
  {
    id: 14,
    parent: 'Personnel',
    child: 'SupplyTickets',
    cardinality: '0..1 : 0..N',
    notation: '|o--o{',
    constraint: 'fk_tck_dispatcher',
    columns: 'SupplyTickets.AssignedDispatcherID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Onaylanan tedarik emrinin hangi aktif DISPATCHER personeline atandığını tutar.',
    en: 'Tracks the active DISPATCHER assigned to fulfill an approved supply order.'
  },
  {
    id: 15,
    parent: 'Personnel',
    child: 'SupplyTickets',
    cardinality: '0..1 : 0..N',
    notation: '|o--o{',
    constraint: 'fk_tck_cancelled_by',
    columns: 'SupplyTickets.CancelledByID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Sevk öncesinde iptal edilen talebi hangi personelin iptal ettiğini saklar.',
    en: 'Audits which personnel cancelled the ticket prior to dispatch.'
  },
  {
    id: 16,
    parent: 'SupplyTickets',
    child: 'TicketItems',
    cardinality: '1 : 1..25',
    notation: '||--|{',
    constraint: 'fk_ti_ticket',
    columns: 'TicketItems.TicketID → SupplyTickets.TicketID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Bir tedarik talebinin kalem satırlarını bağlar (trg_ti_bi ve trg_ticket_bu talep başına 1–25 kalem sınırını korur).',
    en: 'Connects line items to their parent supply ticket (1–25 items per ticket enforced by triggers).'
  },
  {
    id: 17,
    parent: 'Items',
    child: 'TicketItems',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_ti_item',
    columns: 'TicketItems.ItemID → Items.ItemID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Talep satırının hangi katalog ürününe ait olduğunu belirler. uq_ti_ticket_item ile aynı ürün bir talepte en fazla bir kez yer alır.',
    en: 'Links each ticket line to a catalog Item. uq_ti_ticket_item prevents duplicate items within the same ticket.'
  },
  {
    id: 18,
    parent: 'SupplyTickets',
    child: 'Dispatches',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_dsp_ticket',
    columns: 'Dispatches.TicketID → SupplyTickets.TicketID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Bir onaylı tedarik talebi, farklı hangar/mühimmat tesislerinden çıkan birden fazla konvoy sevkiyatıyla karşılanabilir.',
    en: 'One approved supply ticket may be fulfilled by multiple depot-specific convoy dispatches.'
  },
  {
    id: 19,
    parent: 'Depots',
    child: 'Dispatches',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_dsp_depot',
    columns: 'Dispatches.OriginDepotID → Depots.DepotID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Her konvoy sevkiyatının hangi çıkış tesisinden (Hangar veya Mühimmat Deposu) hareket ettiğini tutar.',
    en: 'Specifies the origin hangar or ammunition depot for each convoy dispatch.'
  },
  {
    id: 20,
    parent: 'Personnel',
    child: 'Dispatches',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_dsp_dispatcher',
    columns: 'Dispatches.DispatcherID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Sevkiyatı planlayan ve çıkışı başlatan aktif DISPATCHER personelini tutar.',
    en: 'Links the active DISPATCHER responsible for planning and dispatching the convoy.'
  },
  {
    id: 21,
    parent: 'Personnel',
    child: 'Dispatches',
    cardinality: '0..1 : 0..N',
    notation: '|o--o{',
    constraint: 'fk_dsp_received_by',
    columns: 'Dispatches.ReceivedByID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Konvoy ulaştığında teslimatı onaylayan hedef birlik personelini/komutanını saklar.',
    en: 'Records the destination unit commander/personnel who confirmed convoy delivery.'
  },
  {
    id: 22,
    parent: 'TicketItems',
    child: 'Allocations',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_al_ticket_item_comp',
    columns: 'Allocations(TicketItemID, TicketID, ItemID) → TicketItems(TicketItemID, TicketID, ItemID)',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Bileşik yabancı anahtar: Stok rezervasyonunun hem talep satırı hem talep hem ürün kimliğiyle birebir tutarlı olmasını veritabanı düzeyinde garanti eder.',
    en: 'Composite FK guaranteeing each allocation matches the exact TicketItem, TicketID, and ItemID.'
  },
  {
    id: 23,
    parent: 'Stocks',
    child: 'Allocations',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_al_stock_comp',
    columns: 'Allocations(StockID, ItemID, DepotID) → Stocks(StockID, ItemID, DepotID)',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Bileşik yabancı anahtar: Rezerve edilen lotun gerçekten ilgili ürüne ve tesise ait olmasını garanti eder (FEFO tahsis güvenliği).',
    en: 'Composite FK ensuring the reserved stock lot genuinely belongs to the specified ItemID and DepotID.'
  },
  {
    id: 24,
    parent: 'Dispatches',
    child: 'Allocations',
    cardinality: '0..1 : 0..N',
    notation: '|o--o{',
    constraint: 'fk_al_dispatch_comp',
    columns: 'Allocations(DispatchID, TicketID, DepotID) → Dispatches(DispatchID, TicketID, OriginDepotID)',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Bileşik yabancı anahtar: Bir rezervasyon yalnızca aynı talebe ve aynı çıkış tesisine ait bir konvoy sevkiyatına bağlanabilir.',
    en: 'Composite FK guaranteeing an allocation can only be attached to a dispatch for the exact same TicketID and OriginDepotID.'
  },
  {
    id: 25,
    parent: 'Personnel',
    child: 'Allocations',
    cardinality: '1 : 0..N',
    notation: '||--o{',
    constraint: 'fk_al_allocated_by',
    columns: 'Allocations.AllocatedByID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Stok rezervasyonunu onay anında oluşturan SYS_GENERAL personelini kaydeder.',
    en: 'Records the SYS_GENERAL who created the reservation upon ticket approval.'
  },
  {
    id: 26,
    parent: 'Personnel',
    child: 'Allocations',
    cardinality: '0..1 : 0..N',
    notation: '|o--o{',
    constraint: 'fk_al_released_by',
    columns: 'Allocations.ReleasedByID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Talep iptal edildiğinde rezervasyonu serbest bırakan personeli kaydeder.',
    en: 'Records who released the stock reservation when a ticket was cancelled.'
  },
  {
    id: 27,
    parent: 'Personnel',
    child: 'AuditLog',
    cardinality: '0..1 : 0..N',
    notation: '|o--o{',
    constraint: 'fk_audit_changed_by',
    columns: 'AuditLog.ChangedByID → Personnel.PersonnelID',
    rule: 'ON DELETE RESTRICT / ON UPDATE RESTRICT',
    tr: 'Personel rol/birlik/yetki/durum ve birlik komutanı değişikliklerini yapan aktörü iz kaydına bağlar.',
    en: 'Links each audit log entry to the acting personnel who performed the sensitive change.'
  }
];

const TABLE_SUMMARIES = [
  {
    name: 'Units',
    pk: 'UnitID',
    unique: 'uq_units_code (UnitCode), uq_units_commander (CommanderID)',
    checks: 'ck_unit_strength (AuthorizedStrength > 0)',
    tr: 'Askeri birlikler (6 birlik). Komutan ataması bileşik FK ile aynı birlik şartına bağlıdır.',
    en: 'Military units (6 units). Commander assignment enforces same-unit membership via composite FK.'
  },
  {
    name: 'Personnel',
    pk: 'PersonnelID',
    unique: 'uq_pers_service_no (ServiceNumber), uq_pers_id_unit (PersonnelID, UnitID)',
    checks: 'ENUM Role (4 rol), RankCode, ClearanceLevel, Status',
    tr: 'Sisteme giriş yapan 4 yetkili rol. Hassas güncellemeler trg_pers_au ile AuditLog’a yazılır.',
    en: '4 authorized system roles. Sensitive updates are logged to AuditLog by trg_pers_au.'
  },
  {
    name: 'Soldiers',
    pk: 'SoldierID',
    unique: 'uq_soldier_service_no (ServiceNumber)',
    checks: 'trg_soldier_bi (aktif birlik + REGISTRAR/SYS_GENERAL yetkisi)',
    tr: '420+ kayıtlı asker ve dijital askeri kimlik kartı verileri.',
    en: '420+ registered soldiers powering digital military ID card dossiers.'
  },
  {
    name: 'Depots',
    pk: 'DepotID',
    unique: 'uq_depots_code (DepotCode)',
    checks: 'ENUM DepotType (HANGAR, AMMUNITION_DEPOT)',
    tr: 'Hava/Zırhlı hangarları ve mühimmat depoları.',
    en: 'Aircraft/Armor hangars and ammunition storage depots.'
  },
  {
    name: 'Items',
    pk: 'ItemID',
    unique: 'uq_items_nsn (NSN), uq_items_model_code (ModelCode)',
    checks: 'ck_item_nsn (13 rakam), ck_item_weight (>0), ck_item_hazmat',
    tr: '18 AIRCRAFT, 20 TANK ve 10 AMMUNITION ana katalog & 3D teknik özellik verisi.',
    en: 'Master catalog of 18 AIRCRAFT, 20 TANK, and 10 AMMUNITION models with 3D specs.'
  },
  {
    name: 'Stocks',
    pk: 'StockID',
    unique: 'uq_stock_depot_item_lot (DepotID, ItemID, LotNumber), uq_stock_composite',
    checks: 'ck_stock_recv, ck_stock_onhand, ck_stock_exp, trg_stock_bi, trg_stock_bu',
    tr: 'Lot bazlı fiziksel stoklar. Kategori-tesis uyumu ve ilk giriş değişmezliği trigger ile korunur.',
    en: 'Lot-level physical inventory. Facility-category matching and receipt immutability enforced via triggers.'
  },
  {
    name: 'SupplyTickets',
    pk: 'TicketID',
    unique: 'uq_tck_number (TicketNumber)',
    checks: '8 durum-tutarlılık CHECK kısıtı + ck_tck_sod + trg_ticket_bi/bu/bd',
    tr: 'Birlik komutanlarının açtığı konvoy tedarik talepleri ve yaşam döngüsü.',
    en: 'Convoy supply requests and state machine lifecycle.'
  },
  {
    name: 'TicketItems',
    pk: 'TicketItemID',
    unique: 'uq_ti_ticket_item (TicketID, ItemID), uq_ti_composite',
    checks: 'ck_ti_req (>0), ck_ti_appr (<=Requested), trg_ti_bi/bu/bd',
    tr: 'SupplyTickets ↔ Items çoka-çok ilişki tablosu (talep başına 1–25 tekil kalem).',
    en: 'Associative table resolving SupplyTickets ↔ Items M:N (1–25 distinct items per ticket).'
  },
  {
    name: 'Dispatches',
    pk: 'DispatchID',
    unique: 'uq_dsp_number (DispatchNumber), uq_dsp_composite',
    checks: '5 durum/zaman CHECK kısıtı + trg_dispatch_bi/bu/au',
    tr: 'Konvoy sevkiyatları. PLANNED → DISPATCHED geçişinde stok tam bir kez düşülür.',
    en: 'Convoy dispatches. Physical stock is deducted exactly once on PLANNED → DISPATCHED.'
  },
  {
    name: 'Allocations',
    pk: 'AllocationID',
    unique: '3 bileşik FK (TicketItems, Stocks, Dispatches)',
    checks: 'ck_al_qty (>0), ck_al_rel_pair, ck_al_rel_dsp, trg_alloc_bi/bd',
    tr: 'Onay anında FEFO sırasıyla rezerve edilen stok lotu tahsisleri.',
    en: 'Stock lot reservations created via FEFO row-locked approval transactions.'
  },
  {
    name: 'AuditLog',
    pk: 'LogID',
    unique: 'idx_audit_entity (EntityType, EntityID, ChangedAt)',
    checks: 'Sadece ekleme (append-only) denetim izi',
    tr: 'Personel rol/birlik/yetki/durum ve komutan değişikliklerinin kronolojik iz kaydı.',
    en: 'Append-only chronological audit trail of personnel and command mutations.'
  },
  {
    name: 'DocumentSequences',
    pk: '(DocType, SeqYear)',
    unique: 'Bileşik PK (DocType, SeqYear)',
    checks: 'ENUM DocType (TCK, DSP)',
    tr: 'Bağımsız kilitli sayaç tablosu: SELECT ... FOR UPDATE ile boşluksuz TCK-YYYY-NNNN ve DSP-YYYY-NNNN üretir.',
    en: 'Standalone sequence-lock table generating gapless TCK-YYYY-NNNN and DSP-YYYY-NNNN numbers via SELECT ... FOR UPDATE.'
  }
];

module.exports = {
  MERMAID_ERD,
  RELATIONSHIPS,
  TABLE_SUMMARIES
};
