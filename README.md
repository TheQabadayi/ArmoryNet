# ArmoryNet — Askeri İkmal ve Lojistik Yönetim Sistemi

**ArmoryNet**, askeri birliklerin **Hava Araçları (`AIRCRAFT`)**, **Tank ve Zırhlı Araçlar (`TANK`)** ve **Mühimmat (`AMMUNITION`)** envanterini, hangar ve mühimmat depoları üzerinden 4 temel rol ile yöneten tam kapsamlı bir web platformudur.

Ayrıntılı sistem mimarisi, ER diyagramı ve API referansı için [ArmoryNet.md](ArmoryNet.md) dosyasına bakın.

## 4 Operasyonel Rol

| Rol | Örnek Hesap | Görev Alanı |
| :--- | :--- | :--- |
| `REGISTRAR` | `AN20260002`, `AN20260003` | Hangar (`AIRCRAFT`, `TANK`), Mühimmat Deposu (`AMMUNITION`) envanter ekleme/takibi ve Birlik Asker Kaydı (`Soldiers`). |
| `COMMANDER` | `AN20260006`..`AN20260010` | Konvoy asker sayısı ve hangar/mühimmat seçimiyle Supply Ticket açma, takip ve teslimat onayı. |
| `SYS_GENERAL` | `AN20260001` | Supply Ticket onay/ret, onaylanan emirleri `DISPATCHER`'a atama, yeni `COMMANDER` kaydı ve tüm sistemin merkezi izlenmesi. |
| `DISPATCHER` | `AN20260004`, `AN20260005` | Onaylı tedarik emirlerini dağıtım listesinde görüntüleme, konvoy sevkiyatı oluşturma, çıkış/transit ve teslimat yönetimi. |

*(Tüm demo hesaplarının varsayılan parolası: `ArmoryNet2026!`)*

## Kurulum ve Çalıştırma

### 1. Veritabanı (MySQL 8.0 · InnoDB)

Projedeki **12 tablonun tamamı `ENGINE=InnoDB`** (`utf8mb4` / `utf8mb4_0900_ai_ci`) depolama motorunu kullanır; ACID transaction'lar, `READ COMMITTED` izolasyonu, `SELECT ... FOR UPDATE` satır kilitleme ve tüm `ON DELETE/UPDATE RESTRICT` yabancı anahtar kısıtları InnoDB tarafından sağlanır.

```bash
mysql -u root < sql/01_schema_ddl.sql
mysql -u root < sql/02_data_seed.sql
```

#### MySQL Bağlantı Bilgileri ve En Az Yetkili Uygulama Kullanıcısı

| Parametre | Değer | Açıklama |
| :--- | :--- | :--- |
| `DB_HOST` | `127.0.0.1` | MySQL sunucu adresi |
| `DB_PORT` | `3306` | Varsayılan MySQL portu |
| `DB_NAME` | `armorynet` | Veritabanı şeması (`ENGINE=InnoDB`) |
| `DB_USER` | `armorynet_app` | En az yetkili uygulama kullanıcısı (`DELETE`/`DROP` yok) |
| `DB_PASSWORD` | `ArmoryNet2026!` | Yerel kurulum / demo parolası (`app/backend/.env` içinde tanımlanır; canlı ortamda değiştirin) |

Yeni bir ortamda `armorynet_app` kullanıcısını oluşturmak için:

```sql
CREATE USER IF NOT EXISTS 'armorynet_app'@'127.0.0.1' IDENTIFIED BY 'ArmoryNet2026!';
GRANT SELECT, INSERT, UPDATE, EXECUTE ON armorynet.* TO 'armorynet_app'@'127.0.0.1';
FLUSH PRIVILEGES;
```

### 2. Ön Yüz Derleme (React + Vite)
```bash
cd app/frontend
npm install
npm run build
```

### 3. Arka Uç Başlatma (Node.js + Express)
```bash
cd app/backend
cp .env.example .env
npm install
npm start
```

`.env` içinde `DB_USER` / `DB_PASSWORD` değerlerini kendi MySQL kullanıcınıza göre girin. Yerel kurulumda
`HANDSHAKE_SSL_ERROR self-signed certificate` hatası alırsanız `.env` içinde `DB_SSL=false` yapın
(Windows/macOS MySQL kurulumlarında sertifika `/var/lib/mysql/ca.pem` yolunda değildir).

Uygulama varsayılan olarak `http://127.0.0.1:2345` adresinde çalışır.

### 4. Canlı Teknik Dokümantasyon Sayfaları (TR & EN)

| URL | İçerik |
| :--- | :--- |
| `/api-docs` | ReDoc REST API Dokümantasyonu (OpenAPI 3.0.3 — `?lang=tr` / `?lang=en`) |
| `/erd-docs` | Mermaid.js ER Diyagramı (12 tablo) + 27 FK ilişki matrisi (`?lang=tr` / `?lang=en`) |
| `/normalization-doc` | `0NF → 1NF → 2NF → 3NF → BCNF` adımları, 12 tablo analizi ve 5 View (`?lang=tr` / `?lang=en`) |

### 5. SQL Dosyaları (MySQL Workbench'te sırayla çalıştırılabilir)
| Dosya | İçerik |
| :--- | :--- |
| `sql/01_schema_ddl.sql` | Tablolar, kısıtlar, view'lar, trigger'lar, stored procedure'ler (utf8mb4, InnoDB) |
| `sql/02_data_seed.sql` | Örnek veri (birlikler, personel, 420 asker, envanter, talepler, sevkiyatlar) |
| `sql/03_business_queries.sql` | İş/analitik sorguları (JOIN, GROUP BY, CTE, window functions) |
| `sql/04_concurrency_demo.sql` | İki oturumla `SELECT ... FOR UPDATE` yarış koşulu demosu |

### 6. Uçtan Uca Otomatik Testler
```bash
mysql -u root < sql/01_schema_ddl.sql && mysql -u root < sql/02_data_seed.sql
cd app/backend
npm test
```
