const UNF_SAMPLE_ROWS = [
  {
    ticketNo: 'TCK-2026-0001',
    unitInfo: 'INF-01 / 1. Mekanize Piyade / Istanbul (COL Hakan Aydin)',
    itemsList: 'KIRPI-II (4), PARS-8X8 (2), AMMO-556 (30)',
    lotsList: 'HNG-02: HNG-KIRPI-II-01 (4), HNG-PARS-8X8-01 (2); DEP-01: LOT-556-2026A (30)',
    dispatchesList: 'DSP-2026-0001 (CNV-01, DISPATCHED), DSP-2026-0002 (CNV-02, PLANNED)',
    soldiersList: 'AS20260031 Doruk Kaya, AS20260032 Hakan Kilic, ... (70+)'
  },
  {
    ticketNo: 'TCK-2026-0003',
    unitInfo: 'ARM-02 / 2. Zirhli Tank / Edirne (LTC Tarik Ozturk)',
    itemsList: 'ALTAY-T2 (3), K2-PANTHER (2), AMMO-120AP (20), AMMO-OMTAS (8)',
    lotsList: 'PENDING — henüz rezerve edilmedi',
    dispatchesList: '—',
    soldiersList: 'AS20260101 ... (70+)'
  }
];

const STAGE_TRANSITIONS = [
  {
    stage: '1NF',
    badge: 'badge-info',
    trTitle: '1NF — Atomik Değerler & Tekrarlayan Grupların Ayrıştırılması',
    enTitle: '1NF — Atomic Values & Elimination of Repeating Groups',
    trRule: 'Her hücre yalnızca tek (atomik) bir değer taşır; virgülle ayrılmış çoklu kalem, lot, sevkiyat ve asker listeleri alt tablolara ayrılır ve her tabloya kesin bir birincil anahtar (PK) atanır.',
    enRule: 'Every cell holds a single atomic value; comma-separated repeating lists of items, lots, dispatches, and soldiers are extracted into child tables with explicit Primary Keys.',
    decompositions: [
      {
        source: 'UNF.ItemsList (KIRPI-II x4, PARS-8X8 x2, ...)',
        target: 'TicketItems (TicketItemID PK, TicketID, ItemID, QuantityRequested, QuantityApproved)',
        trWhy: 'Bir talepteki 1–25 farklı ürün artık tek satırda çoklu metin değil, atomik satırlar olarak tutulur.',
        enWhy: '1–25 distinct items per ticket become atomic rows instead of multi-valued text.'
      },
      {
        source: 'UNF.LotsList (HNG-02: LOT-A x4; DEP-01: LOT-B x30)',
        target: 'Stocks (StockID PK, ...) & Allocations (AllocationID PK, ...)',
        trWhy: 'Bir kalem birden fazla lot/depodan karşılanabileceği için her lot rezervasyonu ayrı atomik satır yapılır.',
        enWhy: 'A requested item may draw from multiple FEFO lots, so each lot reservation is an atomic row.'
      },
      {
        source: 'UNF.DispatchesList (DSP-01, DSP-02, ...)',
        target: 'Dispatches (DispatchID PK, DispatchNumber, TicketID, OriginDepotID, ...)',
        trWhy: 'Bir talep birden çok konvoy sevkiyatına bölünebilir; her sevkiyat kendi atomik tarih/durum kaydına kavuşur.',
        enWhy: 'One ticket can split across multiple depot convoys, each with atomic timestamps and status.'
      },
      {
        source: 'UNF.SoldiersList (AS20260031, AS20260032, ...)',
        target: 'Soldiers (SoldierID PK, ServiceNumber, FirstName, LastName, UnitID, ...)',
        trWhy: '420+ asker kaydının ad, soyad, kan grubu, doğum tarihi ve çağrı kodu ayrı atomik sütunlarda saklanır.',
        enWhy: '420+ soldier dossiers store name, blood type, birth date, and callsign as atomic columns.'
      }
    ]
  },
  {
    stage: '2NF',
    badge: 'badge-warn',
    trTitle: '2NF — Kısmi Bağımlılıkların (Partial Dependency) Kaldırılması',
    enTitle: '2NF — Elimination of Partial Dependencies',
    trRule: '1NF sağlanır ve birleşik anahtarlı (veya doğal bileşik aday anahtarlı) tablolarda anahtar olmayan hiçbir sütun, aday anahtarın yalnızca bir parçasına bağımlı olamaz.',
    enRule: 'Satisfies 1NF and ensures no non-key attribute depends on only a proper subset of any composite candidate key.',
    decompositions: [
      {
        source: 'TicketItems aday anahtarı: (TicketID, ItemID)',
        target: 'Items (ItemID PK) ↔ TicketItems (TicketItemID PK, TicketID, ItemID, QuantityRequested, QuantityApproved)',
        trWhy: 'ItemName, NSN, ModelCode, UnitWeightKg ve Category yalnızca ItemID’ye; Priority, Status ve RequiredByDate yalnızca TicketID’ye bağımlıdır. Yalnızca QuantityRequested ve QuantityApproved ikiliye (TicketID, ItemID) tam bağımlıdır.',
        enWhy: 'ItemName, NSN, ModelCode, UnitWeightKg, and Category depend only on ItemID; Priority and Status depend only on TicketID. Only QuantityRequested and QuantityApproved depend on the full pair (TicketID, ItemID).'
      },
      {
        source: 'Stocks aday anahtarı: (DepotID, ItemID, LotNumber)',
        target: 'Depots (DepotID PK) + Items (ItemID PK) + Stocks (StockID PK)',
        trWhy: 'DepotName, DepotType, Location yalnızca DepotID’ye; ürün teknik özellikleri yalnızca ItemID’ye bağımlıdır. ReceivedQuantity, QuantityOnHand, ExpiryDate, IsQuarantined ise belirli lot üçlüsüne tam bağımlıdır.',
        enWhy: 'DepotName/DepotType/Location depend solely on DepotID; technical specs depend solely on ItemID. Lot quantities, expiry, and quarantine depend on the full (DepotID, ItemID, LotNumber) key.'
      },
      {
        source: 'DocumentSequences birleşik PK: (DocType, SeqYear)',
        target: 'DocumentSequences (DocType PK, SeqYear PK, LastNumber)',
        trWhy: 'LastNumber sayacı tek başına DocType’a veya tek başına SeqYear’a değil, tam (DocType, SeqYear) bileşik anahtarına bağımlıdır.',
        enWhy: 'LastNumber depends on the entire composite PK (DocType, SeqYear), neither part alone.'
      }
    ]
  },
  {
    stage: '3NF',
    badge: 'badge-green',
    trTitle: '3NF — Geçişli Bağımlılıkların (Transitive Dependency) & Türetilmiş Alanların Kaldırılması',
    enTitle: '3NF — Elimination of Transitive Dependencies & Derived Attributes',
    trRule: '2NF sağlanır ve anahtar olmayan hiçbir sütun, başka bir anahtar olmayan sütuna geçişli olarak (PK → A → B) bağımlı olamaz. Hesaplanabilir/türetilmiş değerler tablolarda saklanmaz, View ile anlık hesaplanır.',
    enRule: 'Satisfies 2NF with zero transitive dependencies (PK → A → B where A is non-key). Derived metrics are never persisted in base tables; they are computed on the fly in Views.',
    decompositions: [
      {
        source: 'Personnel / Soldiers / SupplyTickets / Depots → UnitID → (UnitCode, UnitName, City, Region)',
        target: 'Units (UnitID PK, UnitCode UK, UnitName, UnitType, City, Region, ...)',
        trWhy: 'Birlik adı, şehir veya bölge güncellendiğinde yüzlerce asker veya talep satırında güncelleme anomalisi oluşmaması için Units tablosu ayrılmıştır.',
        enWhy: 'Extracted into Units so renaming a unit or updating its city never causes update anomalies across hundreds of soldiers or tickets.'
      },
      {
        source: 'Stocks / Dispatches → DepotID → (DepotCode, DepotName, DepotType, Location)',
        target: 'Depots (DepotID PK, DepotCode UK, DepotName, DepotType, OperatingUnitID, ManagerID, Location)',
        trWhy: 'Tesis bilgileri yalnızca Depots tablosunda tek kaynak (Single Source of Truth) olarak tutulur.',
        enWhy: 'Facility attributes live once in Depots as a single source of truth.'
      },
      {
        source: 'SupplyTickets / Dispatches / Stocks → PersonnelID → (FirstName, LastName, RankCode, Role)',
        target: 'Personnel (PersonnelID PK, ServiceNumber UK, ...)',
        trWhy: 'Bir komutanın rütbesi veya durumu değiştiğinde geçmiş taleplerde ve sevkiyatlarda veri tutarsızlığı oluşmaz.',
        enWhy: 'Updating a commander’s rank or status automatically reflects everywhere via PersonnelID FK.'
      },
      {
        source: 'Türetilmiş alanlar: Available, ReservedQuantity, IsExpired, IsOverdue, FulfillmentPct, TotalWeightKg',
        target: '5 SQL View (v_LotAvailability, v_DepotInventory, v_HangarSummary, v_TicketOverview, v_DispatchSummary)',
        trWhy: 'Saklanan türetilmiş sütunlar eşzamanlı stok düşümünde tutarsızlık yaratır; 3NF uyumu için tümü dinamik View ile hesaplanır.',
        enWhy: 'Persisted derived columns drift under concurrent deductions; computing them in Views preserves strict 3NF.'
      }
    ]
  },
  {
    stage: 'BCNF',
    badge: 'badge-green',
    trTitle: 'BCNF — Her Belirleyicinin (Determinant) Bir Aday Anahtar Olması',
    enTitle: 'BCNF — Every Non-Trivial Determinant is a Candidate Key',
    trRule: 'Her aşikar olmayan fonksiyonel bağımlılıkta (X → Y) sol taraftaki X mutlaka bir süper anahtar / aday anahtar olmalıdır. Çakışan aday anahtarların tamamı UNIQUE kısıtıyla güvence altına alınmıştır.',
    enRule: 'For every non-trivial functional dependency X → Y, X must be a superkey / candidate key. Every alternate candidate key is enforced via UNIQUE constraints.',
    decompositions: [
      {
        source: 'Tekil aday anahtarlı tablolar (Units, Personnel, Soldiers, Depots, Items, SupplyTickets, Dispatches)',
        target: 'PK + tüm iş anahtarları UNIQUE (UnitCode, CommanderID, ServiceNumber, DepotCode, NSN, ModelCode, TicketNumber, DispatchNumber)',
        trWhy: 'Örneğin Items tablosunda ItemID → tüm sütunlar, NSN → tüm sütunlar ve ModelCode → tüm sütunlar bağımlılıklarının üçünde de belirleyici bir aday anahtardır (BCNF sağlanır).',
        enWhy: 'For example in Items, ItemID, NSN, and ModelCode are all candidate keys enforced by PK/UNIQUE, so every determinant is a superkey (strict BCNF).'
      },
      {
        source: 'Kontrollü Bileşik FK Tasarım Notu: Allocations (TicketItemID, TicketID, ItemID, StockID, DepotID, DispatchID)',
        target: 'fk_al_ticket_item_comp, fk_al_stock_comp, fk_al_dispatch_comp',
        trWhy: 'Allocations tablosunda TicketID, ItemID ve DepotID sütunları performans için değil, 3 tablo arasındaki çapraz tutarlılığı (bir tahsisin sadece kendi talebinin ürününe, kendi lotunun deposuna ve aynı talep+deponun sevkiyatına bağlanmasını) veritabanı motorunda kilitlemek amacıyla kontrollü bileşik FK olarak taşınır.',
        enWhy: 'Allocations intentionally carries TicketID, ItemID, and DepotID as controlled composite FK columns—not for read denormalization, but so InnoDB structurally prevents cross-ticket, cross-item, or cross-depot allocation mismatches.'
      }
    ]
  }
];

const PER_TABLE_NORMALIZATION = [
  {
    table: 'Units',
    level: 'BCNF',
    pk: 'UnitID',
    candidateKeys: 'UnitID, UnitCode (UK), CommanderID (UK — nullable)',
    fks: '(CommanderID, UnitID) → Personnel(PersonnelID, UnitID)',
    fds: [
      'UnitID → {UnitCode, UnitName, UnitType, City, Region, CommanderID, AuthorizedStrength, IsActive}',
      'UnitCode → {UnitID, UnitName, UnitType, City, Region, CommanderID, AuthorizedStrength, IsActive}',
      'CommanderID (NOT NULL) → {UnitID, UnitCode, UnitName, ...}'
    ],
    trProof: 'Tüm sütunlar atomiktir (1NF). Tek sütunlu PK olduğundan kısmi bağımlılık yoktur (2NF). Şehir ve bölge doğrudan birliğin konuşlandığı lokasyon özelliğidir; anahtar olmayanlar arası geçişli bağımlılık yoktur (3NF). Üç belirleyicinin tamamı (UnitID, UnitCode, CommanderID) aday anahtardır (BCNF).',
    enProof: 'All attributes are atomic (1NF). Single-column PK prevents partial dependencies (2NF). No transitive dependencies between non-key fields (3NF). All determinants (UnitID, UnitCode, CommanderID) are candidate keys (BCNF).',
    columns: [
      { col: 'UnitID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'UnitCode', key: 'UK (Candidate Key)', det: 'UnitID / UnitCode', status: '1NF–BCNF' },
      { col: 'UnitName, UnitType, City, Region', key: 'Non-Key', det: 'UnitID (Full)', status: '1NF–BCNF' },
      { col: 'CommanderID', key: 'UK + Composite FK', det: 'UnitID / CommanderID', status: '1NF–BCNF' },
      { col: 'AuthorizedStrength, IsActive', key: 'Non-Key (CHECK > 0)', det: 'UnitID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'Personnel',
    level: 'BCNF',
    pk: 'PersonnelID',
    candidateKeys: 'PersonnelID, ServiceNumber (UK), (PersonnelID, UnitID) (UK)',
    fks: 'UnitID → Units(UnitID), RegisteredByID → Personnel(PersonnelID)',
    fds: [
      'PersonnelID → {ServiceNumber, FirstName, LastName, RankCode, Role, UnitID, ClearanceLevel, Status, RegisteredByID, CreatedAt}',
      'ServiceNumber → {PersonnelID, FirstName, LastName, RankCode, Role, UnitID, ClearanceLevel, Status, RegisteredByID, CreatedAt}'
    ],
    trProof: 'Ad ve soyad ayrı atomik sütunlardır (1NF). Birlik adı/şehri tekrarlanmaz, yalnızca UnitID FK tutulur (3NF). Hem PersonnelID hem ServiceNumber aday anahtardır (BCNF). Parola hash’leri ayrı credentials deposunda tutulur.',
    enProof: 'FirstName and LastName are atomic (1NF). Unit details are referenced only via UnitID FK (3NF). Both PersonnelID and ServiceNumber are candidate keys (BCNF).',
    columns: [
      { col: 'PersonnelID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'ServiceNumber', key: 'UK (CHAR 10)', det: 'PersonnelID / ServiceNumber', status: '1NF–BCNF' },
      { col: 'FirstName, LastName, RankCode, Role', key: 'Non-Key', det: 'PersonnelID (Full)', status: '1NF–BCNF' },
      { col: 'UnitID', key: 'FK → Units', det: 'PersonnelID (Full)', status: '1NF–BCNF' },
      { col: 'ClearanceLevel, Status, CreatedAt', key: 'Non-Key', det: 'PersonnelID (Full)', status: '1NF–BCNF' },
      { col: 'RegisteredByID', key: 'Self FK → Personnel', det: 'PersonnelID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'Soldiers',
    level: 'BCNF',
    pk: 'SoldierID',
    candidateKeys: 'SoldierID, ServiceNumber (UK)',
    fks: 'UnitID → Units(UnitID), RegisteredByID → Personnel(PersonnelID)',
    fds: [
      'SoldierID → {ServiceNumber, FirstName, LastName, RankCode, UnitID, Specialty, BloodType, BirthDate, BirthCity, EnlistmentDate, Callsign, ClearanceLevel, WeaponQualification, EmergencyContact, ServiceNotes, Status, RegisteredByID, RegisteredAt}',
      'ServiceNumber → {SoldierID, ...}'
    ],
    trProof: '420+ asker kaydının tüm kimlik kartı nitelikleri atomiktir (1NF). Birlik bilgisi UnitID, kaydeden yetkili bilgisi RegisteredByID ile ayrılmıştır; geçişli bağımlılık yoktur (3NF). Tüm belirleyiciler aday anahtardır (BCNF).',
    enProof: 'All 420+ soldier ID card fields are atomic (1NF). Unit and registrar attributes are separated via FKs with zero transitive dependencies (3NF). Every determinant is a candidate key (BCNF).',
    columns: [
      { col: 'SoldierID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'ServiceNumber', key: 'UK (CHAR 10)', det: 'SoldierID / ServiceNumber', status: '1NF–BCNF' },
      { col: 'FirstName, LastName, RankCode, Specialty', key: 'Non-Key', det: 'SoldierID (Full)', status: '1NF–BCNF' },
      { col: 'BloodType, BirthDate, BirthCity, EnlistmentDate', key: 'Non-Key', det: 'SoldierID (Full)', status: '1NF–BCNF' },
      { col: 'Callsign, ClearanceLevel, WeaponQualification, EmergencyContact, ServiceNotes, Status', key: 'Non-Key', det: 'SoldierID (Full)', status: '1NF–BCNF' },
      { col: 'UnitID, RegisteredByID, RegisteredAt', key: 'FK → Units, FK → Personnel', det: 'SoldierID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'Depots',
    level: 'BCNF',
    pk: 'DepotID',
    candidateKeys: 'DepotID, DepotCode (UK)',
    fks: 'OperatingUnitID → Units(UnitID), ManagerID → Personnel(PersonnelID)',
    fds: [
      'DepotID → {DepotCode, DepotName, DepotType, OperatingUnitID, ManagerID, Location, IsActive}',
      'DepotCode → {DepotID, DepotName, DepotType, OperatingUnitID, ManagerID, Location, IsActive}'
    ],
    trProof: 'Tesis bilgileri atomiktir (1NF). İşletici birlik ve sorumlu yönetici detayları ayrı tablolardadır; yalnızca FK ID’leri tutulur (3NF). DepotID ve DepotCode aday anahtardır (BCNF).',
    enProof: 'Facility attributes are atomic (1NF). Operating unit and manager data live in Units/Personnel (3NF). Both DepotID and DepotCode are candidate keys (BCNF).',
    columns: [
      { col: 'DepotID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'DepotCode', key: 'UK (Candidate Key)', det: 'DepotID / DepotCode', status: '1NF–BCNF' },
      { col: 'DepotName, DepotType, Location, IsActive', key: 'Non-Key', det: 'DepotID (Full)', status: '1NF–BCNF' },
      { col: 'OperatingUnitID, ManagerID', key: 'FK → Units, FK → Personnel', det: 'DepotID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'Items',
    level: 'BCNF',
    pk: 'ItemID',
    candidateKeys: 'ItemID, NSN (UK), ModelCode (UK)',
    fks: '— (Ana Katalog / Master Entity)',
    fds: [
      'ItemID → {NSN, ModelCode, ItemName, Category, UnitOfIssue, UnitWeightKg, IsHazardous, ShelfLifeDays, ReorderLevel, Manufacturer, OriginCountry, CrewCapacity, MaxSpeedKmh, RangeKm, PrimaryArmament, ArmorOrAirframe, EngineSpec, RoleDescription, IsActive}',
      'NSN → {ItemID, ModelCode, ...}',
      'ModelCode → {ItemID, NSN, ...}'
    ],
    trProof: 'Her model (18 AIRCRAFT, 20 TANK, 10 AMMUNITION) tek satırda atomik teknik özelliklerle tutulur (1NF). Stok/lot bilgileri Stocks tablosuna ayrıldığı için tekrarlama yoktur (2NF/3NF). Üç belirleyicinin tamamı (ItemID, NSN, ModelCode) UNIQUE aday anahtardır (BCNF).',
    enProof: 'Each catalog model stores atomic technical specs (1NF). Stock quantities live in Stocks (2NF/3NF). All three determinants (ItemID, NSN, ModelCode) are UNIQUE candidate keys (BCNF).',
    columns: [
      { col: 'ItemID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'NSN', key: 'UK (13 digits CHECK)', det: 'ItemID / NSN', status: '1NF–BCNF' },
      { col: 'ModelCode', key: 'UK (Candidate Key)', det: 'ItemID / ModelCode', status: '1NF–BCNF' },
      { col: 'ItemName, Category, UnitOfIssue, UnitWeightKg, IsHazardous, ShelfLifeDays, ReorderLevel', key: 'Non-Key', det: 'ItemID (Full)', status: '1NF–BCNF' },
      { col: 'Manufacturer, OriginCountry, CrewCapacity, MaxSpeedKmh, RangeKm, Armament/Armor/Engine/Role, IsActive', key: 'Non-Key (3D Specs)', det: 'ItemID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'Stocks',
    level: 'BCNF',
    pk: 'StockID',
    candidateKeys: 'StockID, (DepotID, ItemID, LotNumber) (UK), (StockID, ItemID, DepotID) (UK)',
    fks: 'DepotID → Depots, ItemID → Items, ReceivedByID → Personnel',
    fds: [
      'StockID → {DepotID, ItemID, LotNumber, ReceivedQuantity, QuantityOnHand, ReceivedDate, ReceivedByID, ExpiryDate, IsQuarantined}',
      '(DepotID, ItemID, LotNumber) → {StockID, ReceivedQuantity, QuantityOnHand, ReceivedDate, ReceivedByID, ExpiryDate, IsQuarantined}'
    ],
    trProof: 'Tesis ve ürün nitelikleri Depots/Items tablolarında olduğundan (DepotID, ItemID, LotNumber) üçlüsüne karşı kısmi bağımlılık yoktur (2NF). Available, ReservedQuantity, DaysToExpiry ve IsExpired gibi türetilmiş değerler saklanmaz, v_LotAvailability View’ında hesaplanır (3NF/BCNF).',
    enProof: 'No partial dependencies against (DepotID, ItemID, LotNumber) since depot/item attributes live in Depots/Items (2NF). Derived metrics (Available, ReservedQuantity, IsExpired) are excluded and computed in v_LotAvailability (3NF/BCNF).',
    columns: [
      { col: 'StockID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'DepotID, ItemID, LotNumber', key: 'Composite UK + FKs', det: 'StockID / (DepotID, ItemID, LotNumber)', status: '1NF–BCNF' },
      { col: 'ReceivedQuantity, QuantityOnHand', key: 'Non-Key (CHECK)', det: 'StockID (Full)', status: '1NF–BCNF' },
      { col: 'ReceivedDate, ExpiryDate, IsQuarantined', key: 'Non-Key (CHECK)', det: 'StockID (Full)', status: '1NF–BCNF' },
      { col: 'ReceivedByID', key: 'FK → Personnel', det: 'StockID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'SupplyTickets',
    level: 'BCNF',
    pk: 'TicketID',
    candidateKeys: 'TicketID, TicketNumber (UK)',
    fks: 'RequestingUnitID → Units, CommanderID/ApprovedByID/AssignedDispatcherID/CancelledByID → Personnel',
    fds: [
      'TicketID → {TicketNumber, RequestingUnitID, CommanderID, ApprovedByID, AssignedDispatcherID, CancelledByID, SoldierCount, Priority, Status, CreatedAt, SubmittedAt, DecidedAt, CancelledAt, RequiredByDate, Justification, RejectionReason}',
      'TicketNumber → {TicketID, ...}'
    ],
    trProof: 'Talep kalemleri TicketItems’a, sevkiyatlar Dispatches’a ayrıldığı için tekrarlayan grup yoktur (1NF/2NF). Birlik adı, komutan adı, SLA son tarihi (DecisionDeadline), gecikme durumu (IsOverdue) ve karşılama yüzdesi (FulfillmentPct) saklanmaz; v_TicketOverview View’ında hesaplanır (3NF/BCNF).',
    enProof: 'Line items live in TicketItems and convoys in Dispatches (1NF/2NF). Unit/commander names and SLA metrics (DecisionDeadline, IsOverdue, FulfillmentPct) are computed dynamically in v_TicketOverview (3NF/BCNF).',
    columns: [
      { col: 'TicketID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'TicketNumber', key: 'UK (TCK-YYYY-NNNN)', det: 'TicketID / TicketNumber', status: '1NF–BCNF' },
      { col: 'RequestingUnitID, CommanderID, ApprovedByID, AssignedDispatcherID, CancelledByID', key: 'FKs → Units / Personnel', det: 'TicketID (Full)', status: '1NF–BCNF' },
      { col: 'SoldierCount, Priority, Status, RequiredByDate, Justification, RejectionReason', key: 'Non-Key (8 CHECKs)', det: 'TicketID (Full)', status: '1NF–BCNF' },
      { col: 'CreatedAt, SubmittedAt, DecidedAt, CancelledAt', key: 'Non-Key (Lifecycle Timestamps)', det: 'TicketID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'TicketItems',
    level: 'BCNF',
    pk: 'TicketItemID',
    candidateKeys: 'TicketItemID, (TicketID, ItemID) (UK), (TicketItemID, TicketID, ItemID) (UK)',
    fks: 'TicketID → SupplyTickets, ItemID → Items',
    fds: [
      'TicketItemID → {TicketID, ItemID, QuantityRequested, QuantityApproved}',
      '(TicketID, ItemID) → {TicketItemID, QuantityRequested, QuantityApproved}'
    ],
    trProof: 'SupplyTickets ile Items arasındaki M:N ilişkiyi çözen ara tablodur. Yalnızca talep edilen ve onaylanan miktarları tutar; her ikisi de (TicketID, ItemID) çiftine tam bağımlıdır (2NF). Katalog veya talep başlık bilgileri tekrarlanmaz (3NF/BCNF).',
    enProof: 'Associative table resolving the M:N relationship between SupplyTickets and Items. Only stores QuantityRequested and QuantityApproved, both fully dependent on (TicketID, ItemID) (2NF/3NF/BCNF).',
    columns: [
      { col: 'TicketItemID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'TicketID, ItemID', key: 'Composite UK + FKs', det: 'TicketItemID / (TicketID, ItemID)', status: '1NF–BCNF' },
      { col: 'QuantityRequested', key: 'Non-Key (CHECK > 0)', det: '(TicketID, ItemID) (Full)', status: '1NF–BCNF' },
      { col: 'QuantityApproved', key: 'Non-Key (CHECK <= Req)', det: '(TicketID, ItemID) (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'Dispatches',
    level: 'BCNF',
    pk: 'DispatchID',
    candidateKeys: 'DispatchID, DispatchNumber (UK), (DispatchID, TicketID, OriginDepotID) (UK)',
    fks: 'TicketID → SupplyTickets, OriginDepotID → Depots, DispatcherID/ReceivedByID → Personnel',
    fds: [
      'DispatchID → {DispatchNumber, TicketID, OriginDepotID, DispatcherID, ConvoyCode, AssignedSoldiers, Status, PlannedDeparture, ExpectedArrival, DispatchedAt, DeliveredAt, ReceivedByID}',
      'DispatchNumber → {DispatchID, ...}'
    ],
    trProof: 'Sevkiyata bağlanan lot kalemleri Allocations’ta tutulur (1NF). Toplam yük ağırlığı (TotalWeightKg), toplam birim sayısı (TotalCargoUnits) ve hedef birlik bilgisi saklanmaz; v_DispatchSummary View’ında hesaplanır (3NF/BCNF).',
    enProof: 'Attached cargo lots reside in Allocations (1NF). Derived totals (TotalCargoUnits, TotalWeightKg) and destination unit details are computed via v_DispatchSummary (3NF/BCNF).',
    columns: [
      { col: 'DispatchID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'DispatchNumber', key: 'UK (DSP-YYYY-NNNN)', det: 'DispatchID / DispatchNumber', status: '1NF–BCNF' },
      { col: 'TicketID, OriginDepotID, DispatcherID, ReceivedByID', key: 'FKs → Tickets/Depots/Personnel', det: 'DispatchID (Full)', status: '1NF–BCNF' },
      { col: 'ConvoyCode, AssignedSoldiers, Status', key: 'Non-Key (5 CHECKs)', det: 'DispatchID (Full)', status: '1NF–BCNF' },
      { col: 'PlannedDeparture, ExpectedArrival, DispatchedAt, DeliveredAt', key: 'Non-Key (Timeline)', det: 'DispatchID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'Allocations',
    level: '3NF + Controlled Composite FKs',
    pk: 'AllocationID',
    candidateKeys: 'AllocationID',
    fks: '(TicketItemID, TicketID, ItemID) → TicketItems, (StockID, ItemID, DepotID) → Stocks, (DispatchID, TicketID, DepotID) → Dispatches, AllocatedByID/ReleasedByID → Personnel',
    fds: [
      'AllocationID → {TicketItemID, TicketID, ItemID, StockID, DepotID, DispatchID, Quantity, AllocatedByID, AllocatedAt, ReleasedByID, ReleasedAt}',
      'TicketItemID → {TicketID, ItemID} (kontrollü bileşik FK bütünlüğü)',
      'StockID → {ItemID, DepotID} (kontrollü bileşik FK bütünlüğü)'
    ],
    trProof: '1NF ve 2NF tam sağlanır. TicketID, ItemID ve DepotID sütunları veri tekrarı/okuma hızlandırma için değil; 3 ayrı bileşik FK (fk_al_ticket_item_comp, fk_al_stock_comp, fk_al_dispatch_comp) ile çapraz-talep, çapraz-ürün ve çapraz-depo atamalarını veritabanı motoru düzeyinde fiziksel olarak imkânsız kılmak için kontrollü biçimde taşınır.',
    enProof: 'Satisfies 1NF and 2NF. TicketID, ItemID, and DepotID are intentionally carried as controlled composite FK columns so InnoDB enforces cross-table consistency across TicketItems, Stocks, and Dispatches via 3 composite foreign keys.',
    columns: [
      { col: 'AllocationID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'TicketItemID, TicketID, ItemID', key: 'Composite FK → TicketItems', det: 'AllocationID / Integrity Key', status: 'Controlled FK' },
      { col: 'StockID, ItemID, DepotID', key: 'Composite FK → Stocks', det: 'AllocationID / Integrity Key', status: 'Controlled FK' },
      { col: 'DispatchID, TicketID, DepotID', key: 'Composite FK → Dispatches', det: 'AllocationID / Integrity Key', status: 'Controlled FK' },
      { col: 'Quantity, AllocatedByID, AllocatedAt, ReleasedByID, ReleasedAt', key: 'Non-Key + Actor FKs', det: 'AllocationID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'AuditLog',
    level: 'BCNF',
    pk: 'LogID',
    candidateKeys: 'LogID',
    fks: 'ChangedByID → Personnel(PersonnelID)',
    fds: [
      'LogID → {EntityType, EntityID, FieldName, OldValue, NewValue, ChangedByID, ChangedAt}'
    ],
    trProof: 'Her değişiklik olayı atomik tek alan satırı olarak (append-only) kaydedilir (1NF). Tek sütunlu surrogate PK (LogID) tüm sütunları doğrudan belirler; geçişli bağımlılık yoktur (2NF/3NF/BCNF).',
    enProof: 'Every field mutation is recorded as an atomic append-only row (1NF). Single-column surrogate PK LogID directly determines all attributes with zero partial or transitive dependencies (2NF/3NF/BCNF).',
    columns: [
      { col: 'LogID', key: 'PK', det: 'PK', status: '1NF–BCNF' },
      { col: 'EntityType, EntityID, FieldName', key: 'Non-Key (Indexed)', det: 'LogID (Full)', status: '1NF–BCNF' },
      { col: 'OldValue, NewValue, ChangedAt', key: 'Non-Key', det: 'LogID (Full)', status: '1NF–BCNF' },
      { col: 'ChangedByID', key: 'FK → Personnel', det: 'LogID (Full)', status: '1NF–BCNF' }
    ]
  },
  {
    table: 'DocumentSequences',
    level: 'BCNF',
    pk: '(DocType, SeqYear)',
    candidateKeys: '(DocType, SeqYear)',
    fks: '— (Bağımsız Atomik Sayaç Tablosu)',
    fds: [
      '(DocType, SeqYear) → {LastNumber}'
    ],
    trProof: 'Bileşik PK (DocType, SeqYear) kullanan yalın sayaç tablosudur. LastNumber yalnızca tam bileşik anahtara bağımlıdır (1NF/2NF/3NF/BCNF). SELECT ... FOR UPDATE ile eşzamanlı işlemlerde boşluksuz TCK-YYYY-NNNN ve DSP-YYYY-NNNN üretir.',
    enProof: 'Minimal composite-PK sequence table. LastNumber depends strictly on the full composite key (DocType, SeqYear) (1NF/2NF/3NF/BCNF). Generates gapless TCK/DSP numbers under concurrency via SELECT ... FOR UPDATE.',
    columns: [
      { col: 'DocType', key: 'PK (ENUM TCK, DSP)', det: 'Composite PK', status: '1NF–BCNF' },
      { col: 'SeqYear', key: 'PK (SMALLINT)', det: 'Composite PK', status: '1NF–BCNF' },
      { col: 'LastNumber', key: 'Non-Key (INT UNSIGNED)', det: '(DocType, SeqYear) (Full)', status: '1NF–BCNF' }
    ]
  }
];

const DERIVED_VIEWS = [
  {
    view: 'v_LotAvailability',
    derivedCols: 'ReservedQuantity, Available, DaysToExpiry, IsExpired, IsDepleted',
    tr: 'Stocks + Allocations + Dispatches üzerinden her lotun anlık rezerve ve kullanılabilir miktarını hesaplar; tablolarda stok tekrarı bırakmaz.',
    en: 'Computes live ReservedQuantity, Available, DaysToExpiry, and IsExpired from Stocks + Allocations + Dispatches without persisting redundant counters.'
  },
  {
    view: 'v_DepotInventory',
    derivedCols: 'TotalOnHand, TotalReserved, TotalAvailable, IsBelowReorder',
    tr: 'Depo ve ürün bazında toplam stok ve kritik eşik (ReorderLevel) uyarısını dinamik hesaplar.',
    en: 'Dynamically aggregates depot-item inventory totals and ReorderLevel alerts.'
  },
  {
    view: 'v_HangarSummary',
    derivedCols: 'TotalUnits, ReservedUnits, MaintenanceUnits, ReadyUnits',
    tr: 'Hangarlardaki AIRCRAFT ve TANK varlıklarının göreve hazır ve bakımda sayılarını anlık hesaplar.',
    en: 'Computes mission-ready, reserved, and maintenance counts for AIRCRAFT and TANK hangar assets.'
  },
  {
    view: 'v_TicketOverview',
    derivedCols: 'DecisionDeadline, IsOverdue, LineCount, TotalRequested, TotalApproved, EstimatedWeightKg, TotalAllocated, TotalDelivered, FulfillmentPct',
    tr: 'Tedarik taleplerinin SLA son tarihini, gecikme durumunu ve teslimat karşılama yüzdesini dinamik üretir.',
    en: 'Derives ticket SLA deadlines, overdue flags, weight estimates, and delivery fulfillment percentages dynamically.'
  },
  {
    view: 'v_DispatchSummary',
    derivedCols: 'TotalCargoUnits, TotalWeightKg, DestinationUnitCode/Name',
    tr: 'Konvoy sevkiyatlarının toplam kargo adedini, toplam ağırlığını (kg) ve hedef birlik bilgisini hesaplar.',
    en: 'Aggregates convoy cargo counts, total weight in kg, and destination unit metadata on the fly.'
  }
];

module.exports = {
  UNF_SAMPLE_ROWS,
  STAGE_TRANSITIONS,
  PER_TABLE_NORMALIZATION,
  DERIVED_VIEWS
};
