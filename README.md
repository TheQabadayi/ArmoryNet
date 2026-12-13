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

### 1. Veritabanı (MySQL 8.0)
```bash
mysql -u root < sql/01_schema_ddl.sql
mysql -u root < sql/02_data_seed.sql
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

### 4. SQL Dosyaları (MySQL Workbench'te sırayla çalıştırılabilir)
| Dosya | İçerik |
| :--- | :--- |
| `sql/01_schema_ddl.sql` | Tablolar, kısıtlar, view'lar, trigger'lar, stored procedure'ler (utf8mb4, InnoDB) |
| `sql/02_data_seed.sql` | Örnek veri (birlikler, personel, 420 asker, envanter, talepler, sevkiyatlar) |
| `sql/03_business_queries.sql` | İş/analitik sorguları (JOIN, GROUP BY, CTE, window functions) |
| `sql/04_concurrency_demo.sql` | İki oturumla `SELECT ... FOR UPDATE` yarış koşulu demosu |

### 5. Uçtan Uca Otomatik Testler
```bash
mysql -u root < sql/01_schema_ddl.sql && mysql -u root < sql/02_data_seed.sql
cd app/backend
npm test
```
