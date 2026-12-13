# ArmoryNet — Askeri İkmal ve Lojistik Yönetim Sistemi

**ArmoryNet**, askeri birliklerin **Hava Araçları (`AIRCRAFT`)**, **Tank ve Zırhlı Araçlar (`TANK`)** ile **Mühimmat (`AMMUNITION`)** envanterini hangar ve mühimmat depoları üzerinden yönetmek; asker kayıtlarını tutmak, birlik komutanlarının tedarik/konvoy taleplerini (Supply Ticket) üst komutanlık onayından geçirmek ve onaylanan sevkiyatları dağıtıcı üzerinden birliklere ulaştırmak için tasarlanmış bütünleşik bir askeri lojistik platformudur.

---

## 1. Sistem Özeti ve İş Akışı

ArmoryNet, yalın ve net **4 operasyonel rol** ve **3 ana envanter kategorisi** üzerine kuruludur:

1. **Kayıt & Envanter Sorumlusu (`REGISTRAR`)**:
   - **Hangar** tesislerine `AIRCRAFT` (uçak, helikopter, SİHA) ve `TANK` (ana muharebe tankı, zırhlı araç) envanteri ekler ve takip eder.
   - **Mühimmat Deposu** (`AMMUNITION_DEPOT`) tesislerine lot bazlı `AMMUNITION` (mühimmat) girişi yapar, son kullanma tarihlerini ve karantina durumlarını yönetir.
   - Birlikler adına **asker kaydı (`Soldiers`)** oluşturur ve aktif asker mevcudunu güncel tutar.
2. **Birlik Komutanı (`COMMANDER`)**:
   - Üst Komutanlık (`SYS_GENERAL`) tarafından sisteme kaydedilir ve birliğine komutan olarak atanır.
   - Birliği için **Tedarik Talebi (Supply Ticket)** oluşturur: konvoyda görev alacak **asker sayısını (`SoldierCount`)** belirler, hangar (`AIRCRAFT`, `TANK`) ve/veya mühimmat deposundan (`AMMUNITION`) ihtiyaç duyduğu kalemleri seçerek talebi `SYS_GENERAL` onayına gönderir.
   - Kendi birliğine ait taleplerin durumunu takip eder ve sevkiyat ulaştığında teslimatı onaylar.
3. **Sistem Generali / Üst Komutanlık (`SYS_GENERAL`)**:
   - Birlik komutanlarından gelen tüm tedarik taleplerini (Supply Ticket) inceler; **Onayla (`APPROVE`)** veya gerekçeli olarak **Reddet (`REJECT`)** kararı verir.
   - Talebi onayladığında sistem, eşzamanlı kilitli işlem (`SELECT ... FOR UPDATE`) ile uygun hangar/mühimmat stoklarını (mühimmata özel FEFO — ilk sona eren ilk çıkar sırasıyla) rezerve eder ve talebi doğrudan bir **Dağıtıcıya (`DISPATCHER`)** atar.
   - Yeni **Birlik Komutanı (`COMMANDER`)** kaydı ve birlik komutanı ataması yapar.
   - Tüm tedarik taleplerini, mühimmat depolarını, hangar varlıklarını, asker mevcudunu ve denetim kayıtlarını tek merkezden izler (**Monitoring**).
4. **Dağıtıcı (`DISPATCHER`)**:
   - `SYS_GENERAL` tarafından onaylanıp kendisine atanan tüm tedarik emirlerini **Dağıtım Listesi** ekranında görür.
   - Konvoy sevkiyatını (`Dispatches`) planlar, rezerve edilen kalemleri sevkiyata bağlar ve çıkışı başlatır (`DISPATCHED`). Çıkış anında fiziksel stok veritabanı tetikleyicisi tarafından otomatik düşülür.
   - Sevkiyatı yolda (`IN_TRANSIT`) ve teslim edildi (`DELIVERED`) olarak günceller; tüm onaylı kalemler teslim edildiğinde ilgili tedarik talebi otomatik olarak tamamlanır.

```mermaid
flowchart LR
    R["REGISTRAR<br/>Hangar, Mühimmat & Asker Kaydı"] --> INV["Hangar (AIRCRAFT, TANK)<br/>Mühimmat Deposu (AMMUNITION)"]
    G1["SYS_GENERAL<br/>Commander Kaydı & Atama"] --> C["COMMANDER<br/>Konvoy Asker Sayısı + Envanter Seçimi<br/>Supply Ticket Oluşturma"]
    INV --> C
    C -->|"Supply Ticket (PENDING)"| G2["SYS_GENERAL<br/>Onay / Ret + Monitoring"]
    G2 -->|"APPROVED + Stok Rezervasyonu + Atama"| D["DISPATCHER<br/>Dağıtım Listesi & Sevkiyat Gönderimi"]
    D -->|"DISPATCHED -> IN_TRANSIT -> DELIVERED"| U["Talep Eden Birlik<br/>Teslimat Onayı"]
```

---

## 2. Rol Matrisi (4 Rol)

| Rol | Türkçe Karşılığı | Temel Yetkiler |
| :--- | :--- | :--- |
| `REGISTRAR` | Kayıt & Envanter Sorumlusu | Hangar (`AIRCRAFT`, `TANK`) ve Mühimmat Deposu (`AMMUNITION`) envanter girişi, lot/karantina takibi, katalog ve stok izleme, birlik asker kaydı (`Soldiers`). |
| `COMMANDER` | Birlik Komutanı | Kendi birliği adına konvoy asker sayısı ve envanter kalemleriyle Supply Ticket açma, taslak düzenleme, onaya gönderme, sevk öncesi iptal, teslimat onayı. |
| `SYS_GENERAL` | Sistem Generali | Gelen Supply Ticket'ları onaylama (ve `DISPATCHER`'a atama) veya reddetme, yeni `COMMANDER` kaydı/ataması, tüm talepler + hangar + mühimmat deposu + denetim kayıtları izleme (monitoring). |
| `DISPATCHER` | Dağıtıcı / Sevkiyat Sorumlusu | Kendisine atanan onaylı tedarik emirlerini dağıtım listesinde görüntüleme, konvoy sevkiyatı oluşturma, rezervasyon bağlama, çıkış yapma, transit ve teslimat takibi. |

---

## 3. Envanter Kategorileri ve Tesis Yapısı

Sistemde yalnızca **3 envanter kategorisi** ve **2 tesis türü** bulunur:

| Kategori (`Items.Category`) | Tesis Türü (`Depots.DepotType`) | Ölçü Birimi | Açıklama |
| :--- | :--- | :--- | :--- |
| `AIRCRAFT` | `HANGAR` | `UNIT` | Savaş uçakları, taarruz/nakliye helikopterleri ve SİHA'lar. |
| `TANK` | `HANGAR` | `UNIT` | Ana muharebe tankları ve zırhlı muharebe/taşıyıcı araçlar. |
| `AMMUNITION` | `AMMUNITION_DEPOT` | `CRATE`, `PACK` | Piyade, tank, topçu, hava-hava, tanksavar ve SİHA mühimmatları (tehlikeli madde, son kullanma tarihli, FEFO öncelikli). |

> **Tesis Uygunluk Kuralı:** `AMMUNITION` sınıfındaki kalemler yalnızca `AMMUNITION_DEPOT` türü tesislere; `AIRCRAFT` ve `TANK` sınıfındaki kalemler yalnızca `HANGAR` türü tesislere kaydedilebilir. Bu kural veritabanı tetikleyicisi (`trg_stock_bi`) tarafından zorunlu tutulur.

---

## 4. Veritabanı ER Diyagramı (Crow's Foot Notasyonu — MySQL 8.0)

```mermaid
erDiagram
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
        VARCHAR LotNumber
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

    Units ||--o{ Personnel : "UnitID"
    Personnel |o--o| Units : "CommanderID"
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
    Personnel |o--o{ AuditLog : "ChangedByID"
```

---

## 5. Tablo Referansı ve Tasarım Kararları

| Tablo | Birincil Anahtar | Amaç ve Temel Kısıtlar |
| :--- | :--- | :--- |
| `Units` | `UnitID INT UNSIGNED` | Askeri birlikler. `CommanderID` bileşik yabancı anahtar (`CommanderID, UnitID -> Personnel(PersonnelID, UnitID)`) ile komutanın aynı birliğe ait olmasını garanti eder. |
| `Personnel` | `PersonnelID INT UNSIGNED` | Sisteme giriş yapan 4 yetkili rol (`REGISTRAR`, `COMMANDER`, `SYS_GENERAL`, `DISPATCHER`). `ServiceNumber` benzersizdir. |
| `Soldiers` | `SoldierID INT UNSIGNED` | `REGISTRAR` tarafından birliklere kaydedilen **420+ asker** envanteri. Kan grubu, doğum tarihi/yeri, katılış tarihi, çağrı kodu (`Callsign`), silah yetkinliği, acil durum irtibatı ve sicil notlarıyla dijital **Askeri Kimlik Kartı** görünümünü besler. |
| `Depots` | `DepotID INT UNSIGNED` | `HANGAR` ve `AMMUNITION_DEPOT` tesisleri. |
| `Items` | `ItemID INT UNSIGNED` | 13 haneli NSN ve benzersiz `ModelCode` içeren ana katalog: **18 farklı `AIRCRAFT`**, **20 farklı `TANK`** ve **10 farklı `AMMUNITION`** modeli. Üretici, menşei, mürettebat, hız, menzil, silah/zırh/motor bilgileriyle **Three.js 3D İnceleme (Inspect)** ekranını besler. |
| `Stocks` | `StockID BIGINT UNSIGNED` | Hangar ve mühimmat deposundaki lot/birim stok kayıtları. `ReceivedQuantity` değiştirilemez; fiziksel stok (`QuantityOnHand`) yalnızca sevkiyat çıkışında düşer. |
| `SupplyTickets` | `TicketID BIGINT UNSIGNED` | Birlik komutanının açtığı tedarik/konvoy talebi. Konvoy asker sayısını (`SoldierCount`), önceliği, onaylayan generali ve atanan dağıtıcıyı tutar. |
| `TicketItems` | `TicketItemID BIGINT UNSIGNED` | Talep başına 1–25 farklı kalem, her ürün bir kez yer alır (`0 <= QuantityApproved <= QuantityRequested`). |
| `Allocations` | `AllocationID BIGINT UNSIGNED` | Onay anında rezerve edilen stok lotlarını ve miktarlarını tutar. Bileşik FK'lar ürün, talep ve depo tutarlılığını garanti eder. |
| `Dispatches` | `DispatchID BIGINT UNSIGNED` | Dağıtıcının planlayıp yönettiği konvoy sevkiyatları (`PLANNED -> DISPATCHED -> IN_TRANSIT -> DELIVERED` veya `CANCELLED`). |
| `AuditLog` | `LogID BIGINT UNSIGNED` | Personel yetki, rol, durum ve komutan ataması değişikliklerinin iz kaydı. |

### Temel Veri Bütünlüğü ve İş Kuralları

- **Kesin Silme Yasağı (Soft Lifecycle):** Tüm yabancı anahtarlar `ON DELETE RESTRICT` ve `ON UPDATE RESTRICT` olarak tanımlıdır. Kayıtlar fiziksel olarak silinmez; iptal edilir (`CANCELLED`), serbest bırakılır (`ReleasedAt`), karantinaya alınır (`IsQuarantined`), pasifleştirilir (`IsActive = FALSE`) veya terhis edilir (`DISCHARGED`).
- **Görevler Ayrılığı:** Birlik komutanı kendi açtığı talebi onaylayamaz; onay/ret yetkisi yalnızca aktif `SYS_GENERAL` rolündedir.
- **Eşzamanlılık ve Çift Rezervasyon Koruması:** Onay işlemi `READ COMMITTED` izolasyon seviyesinde tek bir transaction içinde `SELECT ... FOR UPDATE` ile talep ve stok satırlarını kilitleyerek çalışır. Böylece aynı lotun iki farklı talebe aynı anda aşırı tahsis edilmesi engellenir.
- **FEFO (İlk Sona Eren İlk Çıkar):** Mühimmat tahsislerinde son kullanma tarihi en yakın, süresi geçmemiş ve karantinada olmayan lotlar otomatik olarak önceliklendirilir.
- **Stok Düşümü ve İptal Güvenliği:** Onay aşamasında fiziksel stok düşülmez, yalnızca rezervasyon (`Allocations`) oluşturulur. Fiziksel düşüm sevkiyat `DISPATCHED` durumuna geçtiğinde tetikleyici ile tam bir kez yapılır. Sevk edilmiş bir talep iptal edilemez; sevk öncesi iptalde tüm rezervasyonlar atomik olarak serbest bırakılır.
- **Türetilmiş Görünümler (Views):** Kullanılabilir stok (`v_LotAvailability`), depo bazlı özet ve kritik stok uyarıları (`v_DepotInventory`), hangar varlık özeti (`v_HangarSummary`), talep SLA ve karşılama oranı (`v_TicketOverview`) ile sevkiyat ağırlık/özet bilgileri (`v_DispatchSummary`) saklanmaz, anlık hesaplanır.

---

## 6. REST API Haritası

Tüm API uç noktaları sunucu tarafında oturum doğrulaması (`HttpOnly` cookie), `X-CSRF-Token` koruması, hız sınırlaması ve rol bazlı yetkilendirme (RBAC) ile korunur. Fiziksel `DELETE` uç noktası bulunmaz.

| Alan | Metot & Yol | Yetkili Roller | Açıklama |
| :--- | :--- | :--- | :--- |
| Kimlik Doğrulama | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/auth/csrf-token` | Tümü | Oturum açma/kapama, aktif rol bilgisi ve CSRF token üretimi. |
| Genel Bakış & İzleme | `GET /api/monitoring/overview` | Tümü (rol kapsamlı) | KPI özetleri, hangar durumu, mühimmat kritik stok uyarıları, SLA durumu ve son hareketler. |
| Envanter & Hangar | `GET /api/inventory/depots`, `GET /api/inventory/items`, `GET /api/inventory/stocks` | Tümü | Hangar ve mühimmat depolarındaki kullanılabilir stok ve katalog bilgileri. |
| Envanter Yönetimi | `POST /api/inventory/items`, `POST /api/inventory/stocks`, `PATCH /api/inventory/stocks/:id/quarantine` | `REGISTRAR` | Yeni katalog kalemi, hangar aracı/tankı veya mühimmat lotu ekleme ve karantina yönetimi. |
| Asker Kaydı | `GET /api/soldiers`, `POST /api/soldiers`, `PATCH /api/soldiers/:id` | Okuma: Tümü · Yazma: `REGISTRAR` | Birlik asker kayıtlarının oluşturulması ve durum güncellemesi. |
| Komutan & Birlik Yönetimi | `GET /api/command/units`, `GET /api/command/personnel`, `POST /api/command/commanders`, `PATCH /api/command/personnel/:id` | Okuma: Tümü · Yazma: `SYS_GENERAL` | Yeni `COMMANDER` (ve personel) kaydı, birlik komutanı atama, durum/yetki yönetimi. |
| Tedarik Talepleri (Tickets) | `GET /api/tickets`, `GET /api/tickets/:id` | Tümü (birlik/rol kapsamlı) | Talepleri, kalemleri, rezervasyonları ve bağlı sevkiyatları listeleme. |
| Talep Oluşturma | `POST /api/tickets`, `PATCH /api/tickets/:id`, `POST /api/tickets/:id/submit` | `COMMANDER` | Konvoy asker sayısı ve hangar/mühimmat kalemleriyle talep oluşturma, düzenleme ve onaya gönderme. |
| Onay / Ret / İptal | `POST /api/tickets/:id/approve`, `POST /api/tickets/:id/reject`, `POST /api/tickets/:id/cancel` | Onay/Ret: `SYS_GENERAL` · İptal: `COMMANDER`, `SYS_GENERAL` | Talebi onaylayıp stok rezerve ederek `DISPATCHER`'a atama, gerekçeli reddetme veya sevk öncesi iptal. |
| Dağıtım & Sevkiyat | `GET /api/dispatches`, `GET /api/dispatches/queue`, `POST /api/dispatches`, `POST /api/dispatches/:id/dispatch`, `POST /api/dispatches/:id/transit`, `POST /api/dispatches/:id/deliver`, `POST /api/dispatches/:id/cancel` | Sevkiyat: `DISPATCHER` · Teslimat Onayı: `DISPATCHER`, `COMMANDER` | Onaylanan emirlerin dağıtım kuyruğu, konvoy planlama, çıkış, transit ve teslimat onayı. |
| Denetim Kayıtları | `GET /api/monitoring/audit` | `SYS_GENERAL` | Tüm tedarik zinciri izlenebilirliği, personel değişiklik geçmişi (`AuditLog`) ve SLA uyarıları. |

---

## 7. Kullanım ve Test

Veritabanı kurulumu:

```bash
mysql -u root < sql/01_schema_ddl.sql
mysql -u root < sql/02_data_seed.sql
```

Arka uç ve ön yüz kurulumu:

```bash
cd app/frontend && npm install && npm run build
cd ../backend && npm install && npm start
```