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
mysql -u root < sql/schema.sql
mysql -u root < sql/seed.sql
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

Uygulama varsayılan olarak `http://127.0.0.1:2345` adresinde çalışır.

### 4. Uçtan Uca Otomatik Testler
```bash
mysql -u root < sql/schema.sql && mysql -u root < sql/seed.sql
cd app/backend
npm test
```
