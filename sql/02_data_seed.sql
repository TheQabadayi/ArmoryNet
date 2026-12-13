-- ============================================================================
-- ARMORYNET: ZENGIN OPERASYONEL VERI SETI (SEED)
-- 4 Rol · 6 Birlik · 420 Asker · 18 Aircraft · 20 Tank · 10 Muhimmat
-- ============================================================================

USE armorynet;

-- 1. ASKERI BIRLIKLER (6 Birlik)
INSERT INTO Units (UnitCode, UnitName, UnitType, City, Region, CommanderID, AuthorizedStrength, IsActive) VALUES
('HQ-00',  'Genel Lojistik ve Harekat Komutanligi', 'LOGISTICS', 'Ankara',    'CENTRAL', NULL, 120, TRUE),
('INF-01', '1. Mekanize Piyade Tugayi',             'INFANTRY',  'Istanbul',  'WEST',    NULL, 250, TRUE),
('ARM-02', '2. Zirhli Tank Taburu',                 'ARMOR',     'Edirne',    'WEST',    NULL, 220, TRUE),
('AIR-03', '3. Ana Jet ve IHA Ussu',                'AIR_WING',  'Konya',     'CENTRAL', NULL, 200, TRUE),
('ART-04', '4. Agir Topcu ve Fuze Alayi',           'ARTILLERY', 'Izmir',     'WEST',    NULL, 180, TRUE),
('ARM-05', '5. Dogu Zirhli Tugayi',                 'ARMOR',     'Erzurum',   'EAST',    NULL, 220, TRUE);

-- 2. YETKILI SISTEM PERSONELI (4 Rol)
INSERT INTO Personnel (ServiceNumber, FirstName, LastName, RankCode, Role, UnitID, ClearanceLevel, Status, RegisteredByID) VALUES
('AN20260001', 'Kemal',   'Yildirim', 'GEN', 'SYS_GENERAL', 1, 'TOP_SECRET',   'ACTIVE', NULL),
('AN20260002', 'Selin',   'Kaya',     'MAJ', 'REGISTRAR',   1, 'SECRET',       'ACTIVE', 1),
('AN20260003', 'Emre',    'Demir',    'CPT', 'REGISTRAR',   1, 'SECRET',       'ACTIVE', 1),
('AN20260004', 'Burak',   'Celik',    'CPT', 'DISPATCHER',  1, 'SECRET',       'ACTIVE', 1),
('AN20260005', 'Merve',   'Arslan',   'LT',  'DISPATCHER',  1, 'SECRET',       'ACTIVE', 1),
('AN20260006', 'Hakan',   'Aydin',    'COL', 'COMMANDER',   2, 'TOP_SECRET',   'ACTIVE', 1),
('AN20260007', 'Tarik',   'Ozturk',   'LTC', 'COMMANDER',   3, 'SECRET',       'ACTIVE', 1),
('AN20260008', 'Defne',   'Sahin',    'COL', 'COMMANDER',   4, 'TOP_SECRET',   'ACTIVE', 1),
('AN20260009', 'Oguz',    'Yilmaz',   'LTC', 'COMMANDER',   5, 'SECRET',       'ACTIVE', 1),
('AN20260010', 'Serkan',  'Koc',      'COL', 'COMMANDER',   6, 'TOP_SECRET',   'ACTIVE', 1);

UPDATE Units SET CommanderID = 1  WHERE UnitID = 1;
UPDATE Units SET CommanderID = 6  WHERE UnitID = 2;
UPDATE Units SET CommanderID = 7  WHERE UnitID = 3;
UPDATE Units SET CommanderID = 8  WHERE UnitID = 4;
UPDATE Units SET CommanderID = 9  WHERE UnitID = 5;
UPDATE Units SET CommanderID = 10 WHERE UnitID = 6;

SET @current_actor_id = 1;
UPDATE Personnel SET ClearanceLevel = 'TOP_SECRET' WHERE PersonnelID = 7;
SET @current_actor_id = NULL;

-- 3. KAYITLI ASKERLER (420 Asker — Tam Kimlik Bilgileriyle)
INSERT INTO Soldiers (ServiceNumber, FirstName, LastName, RankCode, UnitID, Specialty, BloodType, BirthDate, BirthCity, EnlistmentDate, Callsign, ClearanceLevel, WeaponQualification, EmergencyContact, ServiceNotes, Status, RegisteredByID) VALUES
('AS20260001', 'Murat', 'Koc', 'PVT', 1, 'CONVOY_ESCORT', 'AB+', '1995-02-21', 'Adana', '2022-03-20', 'KARARGAH-01', 'SECRET', 'MPT-76 / Komuta Koruma', 'Baris Koc (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260002', 'Alper', 'Acar', 'CPL', 1, 'ORDNANCE', 'AB-', '1995-03-30', 'Trabzon', '2022-04-08', 'KARARGAH-02', 'SECRET', 'MP5A3 Taktik / Konvoy Emniyeti', 'Tarik Acar (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260003', 'Onur', 'Avci', 'SGT', 1, 'INFANTRY', 'AB+', '1995-05-06', 'Sakarya', '2022-04-27', 'KARARGAH-03', 'TOP_SECRET', 'SAR-9 / Karargah Muhafiz', 'Fatih Avci (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260004', 'Volkan', 'Ince', 'SSG', 1, 'CONVOY_ESCORT', 'AB-', '1995-06-12', 'Mersin', '2022-05-16', 'KARARGAH-04', 'CONFIDENTIAL', 'MPT-76 / Komuta Koruma', 'Ozgur Ince (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260005', 'Oguzhan', 'Soyer', 'PVT', 1, 'ORDNANCE', 'AB+', '1995-07-19', 'Ordu', '2022-06-04', 'KARARGAH-05', 'CONFIDENTIAL', 'MP5A3 Taktik / Konvoy Emniyeti', 'Ugur Soyer (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260006', 'Egemen', 'Kaya', 'CPL', 1, 'INFANTRY', 'AB-', '1995-08-25', 'Diyarbakir', '2022-06-23', 'KARARGAH-06', 'SECRET', 'SAR-9 / Karargah Muhafiz', 'Bahadir Kaya (Es)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260007', 'Harun', 'Kilic', 'SGT', 1, 'CONVOY_ESCORT', 'AB+', '1995-10-01', 'Isparta', '2022-07-12', 'KARARGAH-07', 'SECRET', 'MPT-76 / Komuta Koruma', 'Murat Kilic (Kardes)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260008', 'Necati', 'Cakir', 'SSG', 1, 'ORDNANCE', 'AB-', '1995-11-07', 'Istanbul', '2022-07-31', 'KARARGAH-08', 'TOP_SECRET', 'MP5A3 Taktik / Konvoy Emniyeti', 'Tolga Cakir (Baba)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260009', 'Semih', 'Gunes', 'PVT', 1, 'INFANTRY', 'AB+', '1995-12-14', 'Adana', '2022-08-19', 'KARARGAH-09', 'CONFIDENTIAL', 'SAR-9 / Karargah Muhafiz', 'Mert Gunes (Anne)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'DEPLOYED', 2),
('AS20260010', 'Tuncay', 'Coskun', 'CPL', 1, 'CONVOY_ESCORT', 'AB-', '1996-01-20', 'Trabzon', '2022-09-07', 'KARARGAH-10', 'CONFIDENTIAL', 'MPT-76 / Komuta Koruma', 'Ferhat Coskun (Es)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260011', 'Zeki', 'Ozer', 'SGT', 1, 'ORDNANCE', 'AB+', '1996-02-26', 'Sakarya', '2022-09-26', 'KARARGAH-11', 'SECRET', 'MP5A3 Taktik / Konvoy Emniyeti', 'Recep Ozer (Kardes)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260012', 'Bahadir', 'Varol', 'SSG', 1, 'INFANTRY', 'AB-', '1996-04-03', 'Mersin', '2022-10-15', 'KARARGAH-12', 'SECRET', 'SAR-9 / Karargah Muhafiz', 'Utku Varol (Baba)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260013', 'Huseyin', 'Aydin', 'PVT', 1, 'CONVOY_ESCORT', 'AB+', '1996-05-10', 'Ordu', '2022-11-03', 'KARARGAH-13', 'TOP_SECRET', 'MPT-76 / Komuta Koruma', 'Baki Aydin (Anne)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260014', 'Omer', 'Simsek', 'CPL', 1, 'ORDNANCE', 'AB-', '1996-06-16', 'Diyarbakir', '2022-11-22', 'KARARGAH-14', 'CONFIDENTIAL', 'MP5A3 Taktik / Konvoy Emniyeti', 'Omer Simsek (Es)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260015', 'Bora', 'Bozkurt', 'SGT', 1, 'INFANTRY', 'AB+', '1996-07-23', 'Isparta', '2022-12-11', 'KARARGAH-15', 'CONFIDENTIAL', 'SAR-9 / Karargah Muhafiz', 'Onur Bozkurt (Kardes)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260016', 'Arda', 'Tekin', 'SSG', 1, 'CONVOY_ESCORT', 'AB-', '1996-08-29', 'Istanbul', '2022-12-30', 'KARARGAH-16', 'SECRET', 'MPT-76 / Komuta Koruma', 'Batuhan Tekin (Baba)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260017', 'Gokhan', 'Kartal', 'PVT', 1, 'ORDNANCE', 'AB+', '1996-10-05', 'Adana', '2023-01-18', 'KARARGAH-17', 'SECRET', 'MP5A3 Taktik / Konvoy Emniyeti', 'Hakan Kartal (Anne)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260018', 'Alp', 'Toprak', 'CPL', 1, 'INFANTRY', 'AB-', '1996-11-11', 'Trabzon', '2023-02-06', 'KARARGAH-18', 'TOP_SECRET', 'SAR-9 / Karargah Muhafiz', 'Samet Toprak (Es)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'DEPLOYED', 2),
('AS20260019', 'Enes', 'Sahin', 'SGT', 1, 'CONVOY_ESCORT', 'AB+', '1996-12-18', 'Sakarya', '2023-02-25', 'KARARGAH-19', 'CONFIDENTIAL', 'MPT-76 / Komuta Koruma', 'Vedat Sahin (Kardes)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260020', 'Ilker', 'Kara', 'SSG', 1, 'ORDNANCE', 'AB-', '1997-01-24', 'Mersin', '2023-03-16', 'KARARGAH-20', 'CONFIDENTIAL', 'MP5A3 Taktik / Konvoy Emniyeti', 'Bilal Kara (Baba)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260021', 'Okan', 'Can', 'PVT', 1, 'INFANTRY', 'AB+', '1997-03-02', 'Ordu', '2023-04-04', 'KARARGAH-21', 'SECRET', 'SAR-9 / Karargah Muhafiz', 'Emre Can (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260022', 'Sinan', 'Ucar', 'CPL', 1, 'CONVOY_ESCORT', 'AB-', '1997-04-08', 'Diyarbakir', '2023-04-23', 'KARARGAH-22', 'SECRET', 'MPT-76 / Komuta Koruma', 'Arda Ucar (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260023', 'Ugur', 'Genc', 'SGT', 1, 'ORDNANCE', 'AB+', '1997-05-15', 'Isparta', '2023-05-12', 'KARARGAH-23', 'TOP_SECRET', 'MP5A3 Taktik / Konvoy Emniyeti', 'Oguzhan Genc (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260024', 'Adem', 'Sen', 'SSG', 1, 'INFANTRY', 'AB-', '1997-06-21', 'Istanbul', '2023-05-31', 'KARARGAH-24', 'CONFIDENTIAL', 'SAR-9 / Karargah Muhafiz', 'Halil Sen (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260025', 'Baki', 'Yilmaz', 'PVT', 1, 'CONVOY_ESCORT', 'AB+', '1997-07-28', 'Adana', '2023-06-19', 'KARARGAH-25', 'CONFIDENTIAL', 'MPT-76 / Komuta Koruma', 'Sefa Yilmaz (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260026', 'Hasan', 'Dogan', 'CPL', 1, 'ORDNANCE', 'AB-', '1997-09-03', 'Trabzon', '2023-07-08', 'KARARGAH-26', 'SECRET', 'MP5A3 Taktik / Konvoy Emniyeti', 'Yasin Dogan (Es)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260027', 'Emre', 'Korkmaz', 'SGT', 1, 'INFANTRY', 'AB+', '1997-10-10', 'Sakarya', '2023-07-27', 'KARARGAH-27', 'SECRET', 'SAR-9 / Karargah Muhafiz', 'Ahmet Korkmaz (Kardes)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'DEPLOYED', 2),
('AS20260028', 'Eren', 'Bulut', 'SSG', 1, 'CONVOY_ESCORT', 'AB-', '1997-11-16', 'Mersin', '2023-08-15', 'KARARGAH-28', 'TOP_SECRET', 'MPT-76 / Komuta Koruma', 'Burak Bulut (Baba)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260029', 'Yigit', 'Akin', 'PVT', 1, 'ORDNANCE', 'AB+', '1997-12-23', 'Ordu', '2023-09-03', 'KARARGAH-29', 'CONFIDENTIAL', 'MP5A3 Taktik / Konvoy Emniyeti', 'Yigit Akin (Anne)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ON_LEAVE', 2),
('AS20260030', 'Erhan', 'Oral', 'CPL', 1, 'INFANTRY', 'AB-', '1998-01-29', 'Diyarbakir', '2023-09-22', 'KARARGAH-30', 'CONFIDENTIAL', 'SAR-9 / Karargah Muhafiz', 'Alp Oral (Es)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260031', 'Doruk', 'Kaya', 'SSG', 2, 'INFANTRY', 'O-', '1998-03-07', 'Bolu', '2023-10-11', 'KURT-01', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Harun Kaya (Kardes)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260032', 'Hakan', 'Kilic', 'PVT', 2, 'CONVOY_ESCORT', 'O+', '1998-04-13', 'Izmir', '2023-10-30', 'KURT-02', 'TOP_SECRET', 'MPT-55 + Bomba Atar T-40', 'Selim Kilic (Baba)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260033', 'Mahmut', 'Cakir', 'CPL', 2, 'ORDNANCE', 'O-', '1998-05-20', 'Gaziantep', '2023-11-18', 'KURT-03', 'CONFIDENTIAL', 'PMT-76 Makineli Tufek', 'Yavuz Cakir (Anne)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260034', 'Sefa', 'Gunes', 'SGT', 2, 'INFANTRY', 'O+', '1998-06-26', 'Erzurum', '2023-12-07', 'KURT-04', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Mehmet Gunes (Es)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260035', 'Tayfun', 'Coskun', 'SSG', 2, 'CONVOY_ESCORT', 'O-', '1998-08-02', 'Balikesir', '2023-12-26', 'KURT-05', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Furkan Coskun (Kardes)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260036', 'Yavuz', 'Ozer', 'PVT', 2, 'ORDNANCE', 'O+', '1998-09-08', 'Hatay', '2024-01-14', 'KURT-06', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Can Ozer (Baba)', 'Gece harekati ve termal goruntuleme sertifikali.', 'DEPLOYED', 2),
('AS20260037', 'Atakan', 'Varol', 'CPL', 2, 'INFANTRY', 'O-', '1998-10-15', 'Giresun', '2024-02-02', 'KURT-07', 'TOP_SECRET', 'PMT-76 Makineli Tufek', 'Berke Varol (Anne)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260038', 'Mustafa', 'Aydin', 'SGT', 2, 'CONVOY_ESCORT', 'O+', '1998-11-21', 'Sanliurfa', '2024-02-21', 'KURT-08', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Ilker Aydin (Es)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260039', 'Yusuf', 'Simsek', 'SSG', 2, 'ORDNANCE', 'O-', '1998-12-28', 'Bolu', '2024-03-11', 'KURT-09', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Semih Simsek (Kardes)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260040', 'Kerem', 'Bozkurt', 'PVT', 2, 'INFANTRY', 'O+', '1999-02-03', 'Izmir', '2024-03-30', 'KURT-10', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Zafer Bozkurt (Baba)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260041', 'Tolga', 'Tekin', 'CPL', 2, 'CONVOY_ESCORT', 'O-', '1999-03-12', 'Gaziantep', '2024-04-18', 'KURT-11', 'SECRET', 'PMT-76 Makineli Tufek', 'Mustafa Tekin (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260042', 'Serkan', 'Kartal', 'SGT', 2, 'ORDNANCE', 'O+', '1999-04-18', 'Erzurum', '2024-05-07', 'KURT-12', 'TOP_SECRET', 'MPT-76 Standart Piyade Tufegi', 'Kaan Kartal (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260043', 'Batuhan', 'Toprak', 'SSG', 2, 'INFANTRY', 'O-', '1999-05-25', 'Balikesir', '2024-05-26', 'KURT-13', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Cem Toprak (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260044', 'Efe', 'Sahin', 'PVT', 2, 'CONVOY_ESCORT', 'O+', '1999-07-01', 'Hatay', '2024-06-14', 'KURT-14', 'CONFIDENTIAL', 'MPT-55 + Bomba Atar T-40', 'Berkay Sahin (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260045', 'Halil', 'Kara', 'CPL', 2, 'ORDNANCE', 'O-', '1999-08-07', 'Giresun', '2024-07-03', 'KURT-15', 'SECRET', 'PMT-76 Makineli Tufek', 'Kagan Kara (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'DEPLOYED', 2),
('AS20260046', 'Metin', 'Can', 'SGT', 2, 'INFANTRY', 'O+', '1999-09-13', 'Sanliurfa', '2024-07-22', 'KURT-16', 'SECRET', 'MPT-76 Standart Piyade Tufegi', 'Sinan Can (Es)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260047', 'Selim', 'Ucar', 'SSG', 2, 'CONVOY_ESCORT', 'O-', '1999-10-20', 'Bolu', '2024-08-10', 'KURT-17', 'TOP_SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Zeki Ucar (Kardes)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260048', 'Tugay', 'Genc', 'PVT', 2, 'ORDNANCE', 'O+', '1999-11-26', 'Izmir', '2024-08-29', 'KURT-18', 'CONFIDENTIAL', 'MPT-55 + Bomba Atar T-40', 'Ali Genc (Baba)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260049', 'Zafer', 'Sen', 'CPL', 2, 'INFANTRY', 'O-', '2000-01-02', 'Gaziantep', '2024-09-17', 'KURT-19', 'CONFIDENTIAL', 'PMT-76 Makineli Tufek', 'Kerem Sen (Anne)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260050', 'Aydin', 'Yilmaz', 'SGT', 2, 'CONVOY_ESCORT', 'O+', '2000-02-08', 'Erzurum', '2024-10-06', 'KURT-20', 'SECRET', 'MPT-76 Standart Piyade Tufegi', 'Kadir Yilmaz (Es)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260051', 'Ali', 'Dogan', 'SSG', 2, 'ORDNANCE', 'O-', '2000-03-16', 'Balikesir', '2024-10-25', 'KURT-21', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Cihan Dogan (Kardes)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260052', 'Murat', 'Korkmaz', 'PVT', 2, 'INFANTRY', 'O+', '2000-04-22', 'Hatay', '2024-11-13', 'KURT-22', 'TOP_SECRET', 'MPT-55 + Bomba Atar T-40', 'Koray Korkmaz (Baba)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260053', 'Alper', 'Bulut', 'CPL', 2, 'CONVOY_ESCORT', 'O-', '2000-05-29', 'Giresun', '2024-12-02', 'KURT-23', 'CONFIDENTIAL', 'PMT-76 Makineli Tufek', 'Soner Bulut (Anne)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260054', 'Onur', 'Akin', 'SGT', 2, 'ORDNANCE', 'O+', '2000-07-05', 'Sanliurfa', '2024-12-21', 'KURT-24', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Adem Akin (Es)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'DEPLOYED', 2),
('AS20260055', 'Volkan', 'Oral', 'SSG', 2, 'INFANTRY', 'O-', '2000-08-11', 'Bolu', '2025-01-09', 'KURT-25', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Huseyin Oral (Kardes)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260056', 'Oguzhan', 'Uysal', 'PVT', 2, 'CONVOY_ESCORT', 'O+', '2000-09-17', 'Izmir', '2025-01-28', 'KURT-26', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Alper Uysal (Baba)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260057', 'Egemen', 'Ozturk', 'CPL', 2, 'ORDNANCE', 'O-', '2000-10-24', 'Gaziantep', '2025-02-16', 'KURT-27', 'TOP_SECRET', 'PMT-76 Makineli Tufek', 'Serkan Ozturk (Anne)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260058', 'Harun', 'Ozkan', 'SGT', 2, 'INFANTRY', 'O+', '2000-11-30', 'Erzurum', '2025-03-07', 'KURT-28', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Doruk Ozkan (Es)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ON_LEAVE', 2),
('AS20260059', 'Necati', 'Aksoy', 'SSG', 2, 'CONVOY_ESCORT', 'O-', '2001-01-06', 'Balikesir', '2025-03-26', 'KURT-29', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Levent Aksoy (Kardes)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260060', 'Semih', 'Kocak', 'PVT', 2, 'ORDNANCE', 'O+', '2001-02-12', 'Hatay', '2025-04-14', 'KURT-30', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Taha Kocak (Baba)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260061', 'Tuncay', 'Karahan', 'CPL', 2, 'INFANTRY', 'O-', '2001-03-21', 'Giresun', '2025-05-03', 'KURT-31', 'SECRET', 'PMT-76 Makineli Tufek', 'Akif Karahan (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260062', 'Zeki', 'Tasci', 'SGT', 2, 'CONVOY_ESCORT', 'O+', '2001-04-27', 'Sanliurfa', '2025-05-22', 'KURT-32', 'TOP_SECRET', 'MPT-76 Standart Piyade Tufegi', 'Hasan Tasci (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260063', 'Bahadir', 'Celik', 'SSG', 2, 'ORDNANCE', 'O-', '2001-06-03', 'Bolu', '2025-06-10', 'KURT-33', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Bora Celik (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'DEPLOYED', 2),
('AS20260064', 'Huseyin', 'Cetin', 'PVT', 2, 'INFANTRY', 'O+', '2001-07-10', 'Izmir', '2025-06-29', 'KURT-34', 'CONFIDENTIAL', 'MPT-55 + Bomba Atar T-40', 'Volkan Cetin (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260065', 'Omer', 'Yavuz', 'CPL', 2, 'CONVOY_ESCORT', 'O-', '2001-08-16', 'Gaziantep', '2025-07-18', 'KURT-35', 'SECRET', 'PMT-76 Makineli Tufek', 'Efe Yavuz (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260066', 'Bora', 'Keskin', 'SGT', 2, 'ORDNANCE', 'O+', '2001-09-22', 'Erzurum', '2025-08-06', 'KURT-36', 'SECRET', 'MPT-76 Standart Piyade Tufegi', 'Mahmut Keskin (Es)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260067', 'Arda', 'Eren', 'SSG', 2, 'INFANTRY', 'O-', '2001-10-29', 'Balikesir', '2025-08-25', 'KURT-37', 'TOP_SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Talha Eren (Kardes)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260068', 'Gokhan', 'Seker', 'PVT', 2, 'CONVOY_ESCORT', 'O+', '2001-12-05', 'Hatay', '2025-09-13', 'KURT-38', 'CONFIDENTIAL', 'MPT-55 + Bomba Atar T-40', 'Altan Seker (Baba)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260069', 'Alp', 'Yaman', 'CPL', 2, 'ORDNANCE', 'O-', '2002-01-11', 'Giresun', '2025-10-02', 'KURT-39', 'CONFIDENTIAL', 'PMT-76 Makineli Tufek', 'Ibrahim Yaman (Anne)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260070', 'Enes', 'Arslan', 'SGT', 2, 'INFANTRY', 'O+', '2002-02-17', 'Sanliurfa', '2025-10-21', 'KURT-40', 'SECRET', 'MPT-76 Standart Piyade Tufegi', 'Eren Arslan (Es)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2);

INSERT INTO Soldiers (ServiceNumber, FirstName, LastName, RankCode, UnitID, Specialty, BloodType, BirthDate, BirthCity, EnlistmentDate, Callsign, ClearanceLevel, WeaponQualification, EmergencyContact, ServiceNotes, Status, RegisteredByID) VALUES
('AS20260071', 'Ilker', 'Ozcan', 'SSG', 2, 'CONVOY_ESCORT', 'O-', '2002-03-26', 'Bolu', '2025-11-09', 'KURT-41', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Gokhan Ozcan (Kardes)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260072', 'Okan', 'Karaca', 'PVT', 2, 'ORDNANCE', 'O+', '2002-05-02', 'Izmir', '2025-11-28', 'KURT-42', 'TOP_SECRET', 'MPT-55 + Bomba Atar T-40', 'Egemen Karaca (Baba)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'DEPLOYED', 2),
('AS20260073', 'Sinan', 'Kaplan', 'CPL', 2, 'INFANTRY', 'O-', '2002-06-08', 'Gaziantep', '2025-12-17', 'KURT-43', 'CONFIDENTIAL', 'PMT-76 Makineli Tufek', 'Metin Kaplan (Anne)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260074', 'Ugur', 'Metin', 'SGT', 2, 'CONVOY_ESCORT', 'O+', '2002-07-15', 'Erzurum', '2022-03-07', 'KURT-44', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Tayfun Metin (Es)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260075', 'Adem', 'Uslu', 'SSG', 2, 'ORDNANCE', 'O-', '2002-08-21', 'Balikesir', '2022-03-26', 'KURT-45', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Anil Uslu (Kardes)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260076', 'Baki', 'Yildirim', 'PVT', 2, 'INFANTRY', 'O+', '2002-09-27', 'Hatay', '2022-04-14', 'KURT-46', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Ismail Yildirim (Baba)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260077', 'Hasan', 'Kurt', 'CPL', 2, 'CONVOY_ESCORT', 'O-', '2002-11-03', 'Giresun', '2022-05-03', 'KURT-47', 'TOP_SECRET', 'PMT-76 Makineli Tufek', 'Deniz Kurt (Anne)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260078', 'Emre', 'Sari', 'SGT', 2, 'ORDNANCE', 'O+', '2002-12-10', 'Sanliurfa', '2022-05-22', 'KURT-48', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Erhan Sari (Es)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260079', 'Eren', 'Guler', 'SSG', 2, 'INFANTRY', 'O-', '2003-01-16', 'Bolu', '2022-06-10', 'KURT-49', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Enes Guler (Kardes)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260080', 'Yigit', 'Kalkan', 'PVT', 2, 'CONVOY_ESCORT', 'O+', '2003-02-22', 'Izmir', '2022-06-29', 'KURT-50', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Necati Kalkan (Baba)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260081', 'Erhan', 'Soylu', 'CPL', 2, 'ORDNANCE', 'O-', '2003-03-31', 'Gaziantep', '2022-07-18', 'KURT-51', 'SECRET', 'PMT-76 Makineli Tufek', 'Tugay Soylu (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'DEPLOYED', 2),
('AS20260082', 'Berke', 'Demir', 'SGT', 2, 'INFANTRY', 'O+', '2003-05-07', 'Erzurum', '2022-08-06', 'KURT-52', 'TOP_SECRET', 'MPT-76 Standart Piyade Tufegi', 'Atakan Demir (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260083', 'Erdem', 'Aslan', 'SSG', 2, 'CONVOY_ESCORT', 'O-', '2003-06-13', 'Balikesir', '2022-08-25', 'KURT-53', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Osman Aslan (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260084', 'Kagan', 'Erdogan', 'PVT', 2, 'ORDNANCE', 'O+', '2003-07-20', 'Hatay', '2022-09-13', 'KURT-54', 'CONFIDENTIAL', 'MPT-55 + Bomba Atar T-40', 'Umut Erdogan (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260085', 'Ozgur', 'Tas', 'CPL', 2, 'INFANTRY', 'O-', '2003-08-26', 'Giresun', '2022-10-02', 'KURT-55', 'SECRET', 'PMT-76 Makineli Tufek', 'Orhan Tas (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260086', 'Soner', 'Baysal', 'SGT', 2, 'CONVOY_ESCORT', 'O+', '2003-10-02', 'Sanliurfa', '2022-10-21', 'KURT-56', 'SECRET', 'MPT-76 Standart Piyade Tufegi', 'Erdem Baysal (Es)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260087', 'Utku', 'Pehlivan', 'SSG', 2, 'ORDNANCE', 'O-', '1995-02-03', 'Bolu', '2022-11-09', 'KURT-57', 'TOP_SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Okan Pehlivan (Kardes)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ON_LEAVE', 2),
('AS20260088', 'Akif', 'Yalcin', 'PVT', 2, 'INFANTRY', 'O+', '1995-03-12', 'Izmir', '2022-11-28', 'KURT-58', 'CONFIDENTIAL', 'MPT-55 + Bomba Atar T-40', 'Tuncay Yalcin (Baba)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260089', 'Bilal', 'Ozdemir', 'CPL', 2, 'CONVOY_ESCORT', 'O-', '1995-04-18', 'Gaziantep', '2022-12-17', 'KURT-59', 'CONFIDENTIAL', 'PMT-76 Makineli Tufek', 'Aydin Ozdemir (Anne)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260090', 'Ibrahim', 'Polat', 'SGT', 2, 'ORDNANCE', 'O+', '1995-05-25', 'Erzurum', '2023-01-05', 'KURT-60', 'SECRET', 'MPT-76 Standart Piyade Tufegi', 'Yusuf Polat (Es)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'DEPLOYED', 2),
('AS20260091', 'Burak', 'Turan', 'SSG', 2, 'INFANTRY', 'O-', '1995-07-01', 'Balikesir', '2023-01-24', 'KURT-61', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Baris Turan (Kardes)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260092', 'Deniz', 'Duman', 'PVT', 2, 'CONVOY_ESCORT', 'O+', '1995-08-07', 'Hatay', '2023-02-12', 'KURT-62', 'TOP_SECRET', 'MPT-55 + Bomba Atar T-40', 'Tarik Duman (Baba)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260093', 'Can', 'Kaymak', 'CPL', 2, 'ORDNANCE', 'O-', '1995-09-13', 'Giresun', '2023-03-03', 'KURT-63', 'CONFIDENTIAL', 'PMT-76 Makineli Tufek', 'Fatih Kaymak (Anne)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260094', 'Orhan', 'Tuncer', 'SGT', 2, 'INFANTRY', 'O+', '1995-10-20', 'Sanliurfa', '2023-03-22', 'KURT-64', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Ozgur Tuncer (Es)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260095', 'Berkay', 'Yildiz', 'SSG', 2, 'CONVOY_ESCORT', 'O-', '1995-11-26', 'Bolu', '2023-04-10', 'KURT-65', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Ugur Yildiz (Kardes)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260096', 'Fatih', 'Koc', 'PVT', 2, 'ORDNANCE', 'O+', '1996-01-02', 'Izmir', '2023-04-29', 'KURT-66', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Bahadir Koc (Baba)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260097', 'Koray', 'Acar', 'CPL', 2, 'INFANTRY', 'O-', '1996-02-08', 'Gaziantep', '2023-05-18', 'KURT-67', 'TOP_SECRET', 'PMT-76 Makineli Tufek', 'Murat Acar (Anne)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260098', 'Recep', 'Avci', 'SGT', 2, 'CONVOY_ESCORT', 'O+', '1996-03-16', 'Erzurum', '2023-06-06', 'KURT-68', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Tolga Avci (Es)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260099', 'Taha', 'Ince', 'SSG', 2, 'ORDNANCE', 'O-', '1996-04-22', 'Balikesir', '2023-06-25', 'KURT-69', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Mert Ince (Kardes)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'DEPLOYED', 2),
('AS20260100', 'Vedat', 'Soyer', 'PVT', 2, 'INFANTRY', 'O+', '1996-05-29', 'Hatay', '2023-07-14', 'KURT-70', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Ferhat Soyer (Baba)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260101', 'Altan', 'Kaya', 'CPL', 2, 'CONVOY_ESCORT', 'O-', '1996-07-05', 'Giresun', '2023-08-02', 'KURT-71', 'SECRET', 'PMT-76 Makineli Tufek', 'Recep Kaya (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260102', 'Ahmet', 'Kilic', 'SGT', 2, 'ORDNANCE', 'O+', '1996-08-11', 'Sanliurfa', '2023-08-21', 'KURT-72', 'TOP_SECRET', 'MPT-76 Standart Piyade Tufegi', 'Utku Kilic (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260103', 'Ismail', 'Cakir', 'SSG', 2, 'INFANTRY', 'O-', '1996-09-17', 'Bolu', '2023-09-09', 'KURT-73', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Baki Cakir (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260104', 'Furkan', 'Gunes', 'PVT', 2, 'CONVOY_ESCORT', 'O+', '1996-10-24', 'Izmir', '2023-09-28', 'KURT-74', 'CONFIDENTIAL', 'MPT-55 + Bomba Atar T-40', 'Omer Gunes (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260105', 'Umut', 'Coskun', 'CPL', 2, 'ORDNANCE', 'O-', '1996-11-30', 'Gaziantep', '2023-10-17', 'KURT-75', 'SECRET', 'PMT-76 Makineli Tufek', 'Onur Coskun (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260106', 'Cem', 'Ozer', 'SGT', 2, 'INFANTRY', 'O+', '1997-01-06', 'Erzurum', '2023-11-05', 'KURT-76', 'SECRET', 'MPT-76 Standart Piyade Tufegi', 'Batuhan Ozer (Es)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260107', 'Tarik', 'Varol', 'SSG', 2, 'CONVOY_ESCORT', 'O-', '1997-02-12', 'Balikesir', '2023-11-24', 'KURT-77', 'TOP_SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Hakan Varol (Kardes)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260108', 'Cihan', 'Aydin', 'PVT', 2, 'ORDNANCE', 'O+', '1997-03-21', 'Hatay', '2023-12-13', 'KURT-78', 'CONFIDENTIAL', 'MPT-55 + Bomba Atar T-40', 'Samet Aydin (Baba)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'DEPLOYED', 2),
('AS20260109', 'Ferhat', 'Simsek', 'CPL', 2, 'INFANTRY', 'O-', '1997-04-27', 'Giresun', '2024-01-01', 'KURT-79', 'CONFIDENTIAL', 'PMT-76 Makineli Tufek', 'Vedat Simsek (Anne)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260110', 'Levent', 'Bozkurt', 'SGT', 2, 'CONVOY_ESCORT', 'O+', '1997-06-03', 'Sanliurfa', '2024-01-20', 'KURT-80', 'SECRET', 'MPT-76 Standart Piyade Tufegi', 'Bilal Bozkurt (Es)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260111', 'Samet', 'Tekin', 'SSG', 2, 'ORDNANCE', 'O-', '1997-07-10', 'Bolu', '2024-02-08', 'KURT-81', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Emre Tekin (Kardes)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260112', 'Talha', 'Kartal', 'PVT', 2, 'INFANTRY', 'O+', '1997-08-16', 'Izmir', '2024-02-27', 'KURT-82', 'TOP_SECRET', 'MPT-55 + Bomba Atar T-40', 'Arda Kartal (Baba)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260113', 'Yasin', 'Toprak', 'CPL', 2, 'CONVOY_ESCORT', 'O-', '1997-09-22', 'Gaziantep', '2024-03-17', 'KURT-83', 'CONFIDENTIAL', 'PMT-76 Makineli Tufek', 'Oguzhan Toprak (Anne)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260114', 'Anil', 'Sahin', 'SGT', 2, 'ORDNANCE', 'O+', '1997-10-29', 'Erzurum', '2024-04-05', 'KURT-84', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Halil Sahin (Es)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260115', 'Mehmet', 'Kara', 'SSG', 2, 'INFANTRY', 'O-', '1997-12-05', 'Balikesir', '2024-04-24', 'KURT-85', 'SECRET', 'MPT-76 + KNT-76 Keskin Nisanci', 'Sefa Kara (Kardes)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260116', 'Osman', 'Can', 'PVT', 2, 'CONVOY_ESCORT', 'O+', '1998-01-11', 'Hatay', '2024-05-13', 'KURT-86', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Yasin Can (Baba)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ON_LEAVE', 2),
('AS20260117', 'Kaan', 'Ucar', 'CPL', 2, 'ORDNANCE', 'O-', '1998-02-17', 'Giresun', '2024-06-01', 'KURT-87', 'TOP_SECRET', 'PMT-76 Makineli Tufek', 'Ahmet Ucar (Anne)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'DEPLOYED', 2),
('AS20260118', 'Baris', 'Genc', 'SGT', 2, 'INFANTRY', 'O+', '1998-03-26', 'Sanliurfa', '2024-06-20', 'KURT-88', 'CONFIDENTIAL', 'MPT-76 Standart Piyade Tufegi', 'Burak Genc (Es)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260119', 'Kadir', 'Sen', 'SSG', 2, 'CONVOY_ESCORT', 'O-', '1998-05-02', 'Bolu', '2024-07-09', 'KURT-89', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Yigit Sen (Kardes)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260120', 'Mert', 'Yilmaz', 'PVT', 2, 'ORDNANCE', 'O+', '1998-06-08', 'Izmir', '2024-07-28', 'KURT-90', 'SECRET', 'MPT-55 + Bomba Atar T-40', 'Alp Yilmaz (Baba)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260121', 'Doruk', 'Dogan', 'CPL', 2, 'INFANTRY', 'O-', '1998-07-15', 'Gaziantep', '2024-08-16', 'KURT-91', 'SECRET', 'PMT-76 Makineli Tufek', 'Harun Dogan (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 2),
('AS20260122', 'Hakan', 'Korkmaz', 'SGT', 2, 'CONVOY_ESCORT', 'O+', '1998-08-21', 'Erzurum', '2024-09-04', 'KURT-92', 'TOP_SECRET', 'MPT-76 Standart Piyade Tufegi', 'Selim Korkmaz (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 2),
('AS20260123', 'Mahmut', 'Bulut', 'SSG', 2, 'ORDNANCE', 'O-', '1998-09-27', 'Balikesir', '2024-09-23', 'KURT-93', 'CONFIDENTIAL', 'MPT-76 + KNT-76 Keskin Nisanci', 'Yavuz Bulut (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 2),
('AS20260124', 'Sefa', 'Akin', 'PVT', 2, 'INFANTRY', 'O+', '1998-11-03', 'Hatay', '2024-10-12', 'KURT-94', 'CONFIDENTIAL', 'MPT-55 + Bomba Atar T-40', 'Mehmet Akin (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 2),
('AS20260125', 'Tayfun', 'Oral', 'CPL', 2, 'CONVOY_ESCORT', 'O-', '1998-12-10', 'Giresun', '2024-10-31', 'KURT-95', 'SECRET', 'PMT-76 Makineli Tufek', 'Furkan Oral (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260126', 'Adem', 'Kaya', 'SGT', 3, 'TANK_CREW', 'B+', '1999-01-16', 'Kahramanmaras', '2024-11-19', 'PARS-01', 'TOP_SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Can Kaya (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'DEPLOYED', 2),
('AS20260127', 'Baki', 'Kilic', 'PVT', 3, 'CONVOY_ESCORT', 'B-', '1999-02-22', 'Zonguldak', '2024-12-08', 'PARS-02', 'CONFIDENTIAL', 'Tank Surucu & Gece Gorus Sistemleri', 'Berke Kilic (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260128', 'Hasan', 'Cakir', 'PVT', 3, 'ORDNANCE', 'B+', '1999-03-31', 'Bursa', '2024-12-27', 'PARS-03', 'CONFIDENTIAL', 'Altay Atis Kontrol & Lazer Mesafe', 'Ilker Cakir (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260129', 'Emre', 'Gunes', 'CPL', 3, 'TANK_CREW', 'B-', '1999-05-07', 'Kayseri', '2025-01-15', 'PARS-04', 'SECRET', 'MPT-55 Zirhli Murettebat', 'Semih Gunes (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260130', 'Eren', 'Coskun', 'SGT', 3, 'CONVOY_ESCORT', 'B+', '1999-06-13', 'Edirne', '2025-02-03', 'PARS-05', 'SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Zafer Coskun (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260131', 'Yigit', 'Ozer', 'PVT', 3, 'ORDNANCE', 'B-', '1999-07-20', 'Manisa', '2025-02-22', 'PARS-06', 'TOP_SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Mustafa Ozer (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260132', 'Erhan', 'Varol', 'PVT', 3, 'TANK_CREW', 'B+', '1999-08-26', 'Malatya', '2025-03-13', 'PARS-07', 'CONFIDENTIAL', 'Altay Atis Kontrol & Lazer Mesafe', 'Kaan Varol (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260133', 'Berke', 'Aydin', 'CPL', 3, 'CONVOY_ESCORT', 'B-', '1999-10-02', 'Rize', '2025-04-01', 'PARS-08', 'CONFIDENTIAL', 'MPT-55 Zirhli Murettebat', 'Cem Aydin (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260134', 'Erdem', 'Simsek', 'SGT', 3, 'ORDNANCE', 'B+', '1999-11-08', 'Kahramanmaras', '2025-04-20', 'PARS-09', 'SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Berkay Simsek (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260135', 'Kagan', 'Bozkurt', 'PVT', 3, 'TANK_CREW', 'B-', '1999-12-15', 'Zonguldak', '2025-05-09', 'PARS-10', 'SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Kagan Bozkurt (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'DEPLOYED', 2),
('AS20260136', 'Ozgur', 'Tekin', 'PVT', 3, 'CONVOY_ESCORT', 'B+', '2000-01-21', 'Bursa', '2025-05-28', 'PARS-11', 'TOP_SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Sinan Tekin (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260137', 'Soner', 'Kartal', 'CPL', 3, 'ORDNANCE', 'B-', '2000-02-27', 'Kayseri', '2025-06-16', 'PARS-12', 'CONFIDENTIAL', 'MPT-55 Zirhli Murettebat', 'Zeki Kartal (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260138', 'Utku', 'Toprak', 'SGT', 3, 'TANK_CREW', 'B+', '2000-04-04', 'Edirne', '2025-07-05', 'PARS-13', 'CONFIDENTIAL', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Ali Toprak (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260139', 'Akif', 'Sahin', 'PVT', 3, 'CONVOY_ESCORT', 'B-', '2000-05-11', 'Manisa', '2025-07-24', 'PARS-14', 'SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Kerem Sahin (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260140', 'Bilal', 'Kara', 'PVT', 3, 'ORDNANCE', 'B+', '2000-06-17', 'Malatya', '2025-08-12', 'PARS-15', 'SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Kadir Kara (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2);

INSERT INTO Soldiers (ServiceNumber, FirstName, LastName, RankCode, UnitID, Specialty, BloodType, BirthDate, BirthCity, EnlistmentDate, Callsign, ClearanceLevel, WeaponQualification, EmergencyContact, ServiceNotes, Status, RegisteredByID) VALUES
('AS20260141', 'Ibrahim', 'Can', 'CPL', 3, 'TANK_CREW', 'B-', '2000-07-24', 'Rize', '2025-08-31', 'PARS-16', 'TOP_SECRET', 'MPT-55 Zirhli Murettebat', 'Cihan Can (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260142', 'Burak', 'Ucar', 'SGT', 3, 'CONVOY_ESCORT', 'B+', '2000-08-30', 'Kahramanmaras', '2025-09-19', 'PARS-17', 'CONFIDENTIAL', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Koray Ucar (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260143', 'Deniz', 'Genc', 'PVT', 3, 'ORDNANCE', 'B-', '2000-10-06', 'Zonguldak', '2025-10-08', 'PARS-18', 'CONFIDENTIAL', 'Tank Surucu & Gece Gorus Sistemleri', 'Soner Genc (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260144', 'Can', 'Sen', 'PVT', 3, 'TANK_CREW', 'B+', '2000-11-12', 'Bursa', '2025-10-27', 'PARS-19', 'SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Adem Sen (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'DEPLOYED', 2),
('AS20260145', 'Orhan', 'Yilmaz', 'CPL', 3, 'CONVOY_ESCORT', 'B-', '2000-12-19', 'Kayseri', '2025-11-15', 'PARS-20', 'SECRET', 'MPT-55 Zirhli Murettebat', 'Huseyin Yilmaz (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'ON_LEAVE', 2),
('AS20260146', 'Berkay', 'Dogan', 'SGT', 3, 'ORDNANCE', 'B+', '2001-01-25', 'Edirne', '2025-12-04', 'PARS-21', 'TOP_SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Alper Dogan (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260147', 'Fatih', 'Korkmaz', 'PVT', 3, 'TANK_CREW', 'B-', '2001-03-03', 'Manisa', '2025-12-23', 'PARS-22', 'CONFIDENTIAL', 'Tank Surucu & Gece Gorus Sistemleri', 'Serkan Korkmaz (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260148', 'Koray', 'Bulut', 'PVT', 3, 'CONVOY_ESCORT', 'B+', '2001-04-09', 'Malatya', '2022-03-13', 'PARS-23', 'CONFIDENTIAL', 'Altay Atis Kontrol & Lazer Mesafe', 'Doruk Bulut (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260149', 'Recep', 'Akin', 'CPL', 3, 'ORDNANCE', 'B-', '2001-05-16', 'Rize', '2022-04-01', 'PARS-24', 'SECRET', 'MPT-55 Zirhli Murettebat', 'Levent Akin (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260150', 'Taha', 'Oral', 'SGT', 3, 'TANK_CREW', 'B+', '2001-06-22', 'Kahramanmaras', '2022-04-20', 'PARS-25', 'SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Taha Oral (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260151', 'Vedat', 'Uysal', 'PVT', 3, 'CONVOY_ESCORT', 'B-', '2001-07-29', 'Zonguldak', '2022-05-09', 'PARS-26', 'TOP_SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Akif Uysal (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260152', 'Altan', 'Ozturk', 'PVT', 3, 'ORDNANCE', 'B+', '2001-09-04', 'Bursa', '2022-05-28', 'PARS-27', 'CONFIDENTIAL', 'Altay Atis Kontrol & Lazer Mesafe', 'Hasan Ozturk (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260153', 'Ahmet', 'Ozkan', 'CPL', 3, 'TANK_CREW', 'B-', '2001-10-11', 'Kayseri', '2022-06-16', 'PARS-28', 'CONFIDENTIAL', 'MPT-55 Zirhli Murettebat', 'Bora Ozkan (Anne)', 'Kis tatbikati ustun basari belgeli.', 'DEPLOYED', 2),
('AS20260154', 'Ismail', 'Aksoy', 'SGT', 3, 'CONVOY_ESCORT', 'B+', '2001-11-17', 'Edirne', '2022-07-05', 'PARS-29', 'SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Volkan Aksoy (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260155', 'Furkan', 'Kocak', 'PVT', 3, 'ORDNANCE', 'B-', '2001-12-24', 'Manisa', '2022-07-24', 'PARS-30', 'SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Efe Kocak (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260156', 'Umut', 'Karahan', 'PVT', 3, 'TANK_CREW', 'B+', '2002-01-30', 'Malatya', '2022-08-12', 'PARS-31', 'TOP_SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Mahmut Karahan (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260157', 'Cem', 'Tasci', 'CPL', 3, 'CONVOY_ESCORT', 'B-', '2002-03-08', 'Rize', '2022-08-31', 'PARS-32', 'CONFIDENTIAL', 'MPT-55 Zirhli Murettebat', 'Talha Tasci (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260158', 'Tarik', 'Celik', 'SGT', 3, 'ORDNANCE', 'B+', '2002-04-14', 'Kahramanmaras', '2022-09-19', 'PARS-33', 'CONFIDENTIAL', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Altan Celik (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260159', 'Cihan', 'Cetin', 'PVT', 3, 'TANK_CREW', 'B-', '2002-05-21', 'Zonguldak', '2022-10-08', 'PARS-34', 'SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Ibrahim Cetin (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260160', 'Ferhat', 'Yavuz', 'PVT', 3, 'CONVOY_ESCORT', 'B+', '2002-06-27', 'Bursa', '2022-10-27', 'PARS-35', 'SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Eren Yavuz (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260161', 'Levent', 'Keskin', 'CPL', 3, 'ORDNANCE', 'B-', '2002-08-03', 'Kayseri', '2022-11-15', 'PARS-36', 'TOP_SECRET', 'MPT-55 Zirhli Murettebat', 'Gokhan Keskin (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260162', 'Samet', 'Eren', 'SGT', 3, 'TANK_CREW', 'B+', '2002-09-09', 'Edirne', '2022-12-04', 'PARS-37', 'CONFIDENTIAL', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Egemen Eren (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'DEPLOYED', 2),
('AS20260163', 'Talha', 'Seker', 'PVT', 3, 'CONVOY_ESCORT', 'B-', '2002-10-16', 'Manisa', '2022-12-23', 'PARS-38', 'CONFIDENTIAL', 'Tank Surucu & Gece Gorus Sistemleri', 'Metin Seker (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260164', 'Yasin', 'Yaman', 'PVT', 3, 'ORDNANCE', 'B+', '2002-11-22', 'Malatya', '2023-01-11', 'PARS-39', 'SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Tayfun Yaman (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260165', 'Anil', 'Arslan', 'CPL', 3, 'TANK_CREW', 'B-', '2002-12-29', 'Rize', '2023-01-30', 'PARS-40', 'SECRET', 'MPT-55 Zirhli Murettebat', 'Anil Arslan (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260166', 'Mehmet', 'Ozcan', 'SGT', 3, 'CONVOY_ESCORT', 'B+', '2003-02-04', 'Kahramanmaras', '2023-02-18', 'PARS-41', 'TOP_SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Ismail Ozcan (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260167', 'Osman', 'Karaca', 'PVT', 3, 'ORDNANCE', 'B-', '2003-03-13', 'Zonguldak', '2023-03-09', 'PARS-42', 'CONFIDENTIAL', 'Tank Surucu & Gece Gorus Sistemleri', 'Deniz Karaca (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260168', 'Kaan', 'Kaplan', 'PVT', 3, 'TANK_CREW', 'B+', '2003-04-19', 'Bursa', '2023-03-28', 'PARS-43', 'CONFIDENTIAL', 'Altay Atis Kontrol & Lazer Mesafe', 'Erhan Kaplan (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260169', 'Baris', 'Metin', 'CPL', 3, 'CONVOY_ESCORT', 'B-', '2003-05-26', 'Kayseri', '2023-04-16', 'PARS-44', 'SECRET', 'MPT-55 Zirhli Murettebat', 'Enes Metin (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260170', 'Kadir', 'Uslu', 'SGT', 3, 'ORDNANCE', 'B+', '2003-07-02', 'Edirne', '2023-05-05', 'PARS-45', 'SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Necati Uslu (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260171', 'Mert', 'Yildirim', 'PVT', 3, 'TANK_CREW', 'B-', '2003-08-08', 'Manisa', '2023-05-24', 'PARS-46', 'TOP_SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Tugay Yildirim (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'DEPLOYED', 2),
('AS20260172', 'Doruk', 'Kurt', 'PVT', 3, 'CONVOY_ESCORT', 'B+', '2003-09-14', 'Malatya', '2023-06-12', 'PARS-47', 'CONFIDENTIAL', 'Altay Atis Kontrol & Lazer Mesafe', 'Atakan Kurt (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260173', 'Hakan', 'Sari', 'CPL', 3, 'ORDNANCE', 'B-', '1995-01-16', 'Rize', '2023-07-01', 'PARS-48', 'CONFIDENTIAL', 'MPT-55 Zirhli Murettebat', 'Osman Sari (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260174', 'Mahmut', 'Guler', 'SGT', 3, 'TANK_CREW', 'B+', '1995-02-22', 'Kahramanmaras', '2023-07-20', 'PARS-49', 'SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Umut Guler (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ON_LEAVE', 2),
('AS20260175', 'Sefa', 'Kalkan', 'PVT', 3, 'CONVOY_ESCORT', 'B-', '1995-03-31', 'Zonguldak', '2023-08-08', 'PARS-50', 'SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Orhan Kalkan (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260176', 'Tayfun', 'Soylu', 'PVT', 3, 'ORDNANCE', 'B+', '1995-05-07', 'Bursa', '2023-08-27', 'PARS-51', 'TOP_SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Erdem Soylu (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260177', 'Yavuz', 'Demir', 'CPL', 3, 'TANK_CREW', 'B-', '1995-06-13', 'Kayseri', '2023-09-15', 'PARS-52', 'CONFIDENTIAL', 'MPT-55 Zirhli Murettebat', 'Okan Demir (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260178', 'Atakan', 'Aslan', 'SGT', 3, 'CONVOY_ESCORT', 'B+', '1995-07-20', 'Edirne', '2023-10-04', 'PARS-53', 'CONFIDENTIAL', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Tuncay Aslan (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260179', 'Mustafa', 'Erdogan', 'PVT', 3, 'ORDNANCE', 'B-', '1995-08-26', 'Manisa', '2023-10-23', 'PARS-54', 'SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Aydin Erdogan (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260180', 'Yusuf', 'Tas', 'PVT', 3, 'TANK_CREW', 'B+', '1995-10-02', 'Malatya', '2023-11-11', 'PARS-55', 'SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Yusuf Tas (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'DEPLOYED', 2),
('AS20260181', 'Kerem', 'Baysal', 'CPL', 3, 'CONVOY_ESCORT', 'B-', '1995-11-08', 'Rize', '2023-11-30', 'PARS-56', 'TOP_SECRET', 'MPT-55 Zirhli Murettebat', 'Baris Baysal (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260182', 'Tolga', 'Pehlivan', 'SGT', 3, 'ORDNANCE', 'B+', '1995-12-15', 'Kahramanmaras', '2023-12-19', 'PARS-57', 'CONFIDENTIAL', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Tarik Pehlivan (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260183', 'Serkan', 'Yalcin', 'PVT', 3, 'TANK_CREW', 'B-', '1996-01-21', 'Zonguldak', '2024-01-07', 'PARS-58', 'CONFIDENTIAL', 'Tank Surucu & Gece Gorus Sistemleri', 'Fatih Yalcin (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260184', 'Batuhan', 'Ozdemir', 'PVT', 3, 'CONVOY_ESCORT', 'B+', '1996-02-27', 'Bursa', '2024-01-26', 'PARS-59', 'SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Ozgur Ozdemir (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260185', 'Efe', 'Polat', 'CPL', 3, 'ORDNANCE', 'B-', '1996-04-04', 'Kayseri', '2024-02-14', 'PARS-60', 'SECRET', 'MPT-55 Zirhli Murettebat', 'Ugur Polat (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260186', 'Halil', 'Turan', 'SGT', 3, 'TANK_CREW', 'B+', '1996-05-11', 'Edirne', '2024-03-04', 'PARS-61', 'TOP_SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Bahadir Turan (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260187', 'Metin', 'Duman', 'PVT', 3, 'CONVOY_ESCORT', 'B-', '1996-06-17', 'Manisa', '2024-03-23', 'PARS-62', 'CONFIDENTIAL', 'Tank Surucu & Gece Gorus Sistemleri', 'Murat Duman (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260188', 'Selim', 'Kaymak', 'PVT', 3, 'ORDNANCE', 'B+', '1996-07-24', 'Malatya', '2024-04-11', 'PARS-63', 'CONFIDENTIAL', 'Altay Atis Kontrol & Lazer Mesafe', 'Tolga Kaymak (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260189', 'Tugay', 'Tuncer', 'CPL', 3, 'TANK_CREW', 'B-', '1996-08-30', 'Rize', '2024-04-30', 'PARS-64', 'SECRET', 'MPT-55 Zirhli Murettebat', 'Mert Tuncer (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'DEPLOYED', 2),
('AS20260190', 'Zafer', 'Yildiz', 'SGT', 3, 'CONVOY_ESCORT', 'B+', '1996-10-06', 'Kahramanmaras', '2024-05-19', 'PARS-65', 'SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Ferhat Yildiz (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260191', 'Aydin', 'Koc', 'PVT', 3, 'ORDNANCE', 'B-', '1996-11-12', 'Zonguldak', '2024-06-07', 'PARS-66', 'TOP_SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Recep Koc (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260192', 'Ali', 'Acar', 'PVT', 3, 'TANK_CREW', 'B+', '1996-12-19', 'Bursa', '2024-06-26', 'PARS-67', 'CONFIDENTIAL', 'Altay Atis Kontrol & Lazer Mesafe', 'Utku Acar (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260193', 'Murat', 'Avci', 'CPL', 3, 'CONVOY_ESCORT', 'B-', '1997-01-25', 'Kayseri', '2024-07-15', 'PARS-68', 'CONFIDENTIAL', 'MPT-55 Zirhli Murettebat', 'Baki Avci (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260194', 'Alper', 'Ince', 'SGT', 3, 'ORDNANCE', 'B+', '1997-03-03', 'Edirne', '2024-08-03', 'PARS-69', 'SECRET', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Omer Ince (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260195', 'Onur', 'Soyer', 'PVT', 3, 'TANK_CREW', 'B-', '1997-04-09', 'Manisa', '2024-08-22', 'PARS-70', 'SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Onur Soyer (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260196', 'Volkan', 'Kaya', 'PVT', 3, 'CONVOY_ESCORT', 'B+', '1997-05-16', 'Malatya', '2024-09-10', 'PARS-71', 'TOP_SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Batuhan Kaya (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260197', 'Oguzhan', 'Kilic', 'CPL', 3, 'ORDNANCE', 'B-', '1997-06-22', 'Rize', '2024-09-29', 'PARS-72', 'CONFIDENTIAL', 'MPT-55 Zirhli Murettebat', 'Hakan Kilic (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260198', 'Egemen', 'Cakir', 'SGT', 3, 'TANK_CREW', 'B+', '1997-07-29', 'Kahramanmaras', '2024-10-18', 'PARS-73', 'CONFIDENTIAL', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Samet Cakir (Es)', 'Kis tatbikati ustun basari belgeli.', 'DEPLOYED', 2),
('AS20260199', 'Harun', 'Gunes', 'PVT', 3, 'CONVOY_ESCORT', 'B-', '1997-09-04', 'Zonguldak', '2024-11-06', 'PARS-74', 'SECRET', 'Tank Surucu & Gece Gorus Sistemleri', 'Vedat Gunes (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260200', 'Necati', 'Coskun', 'PVT', 3, 'ORDNANCE', 'B+', '1997-10-11', 'Bursa', '2024-11-25', 'PARS-75', 'SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Bilal Coskun (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260201', 'Semih', 'Ozer', 'CPL', 3, 'TANK_CREW', 'B-', '1997-11-17', 'Kayseri', '2024-12-14', 'PARS-76', 'TOP_SECRET', 'MPT-55 Zirhli Murettebat', 'Emre Ozer (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260202', 'Tuncay', 'Varol', 'SGT', 3, 'CONVOY_ESCORT', 'B+', '1997-12-24', 'Edirne', '2025-01-02', 'PARS-77', 'CONFIDENTIAL', '120mm L/55 Tank Topu + 12.7mm UKSS', 'Arda Varol (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260203', 'Zeki', 'Aydin', 'PVT', 3, 'ORDNANCE', 'B-', '1998-01-30', 'Manisa', '2025-01-21', 'PARS-78', 'CONFIDENTIAL', 'Tank Surucu & Gece Gorus Sistemleri', 'Oguzhan Aydin (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'ON_LEAVE', 2),
('AS20260204', 'Bahadir', 'Simsek', 'PVT', 3, 'TANK_CREW', 'B+', '1998-03-08', 'Malatya', '2025-02-09', 'PARS-79', 'SECRET', 'Altay Atis Kontrol & Lazer Mesafe', 'Halil Simsek (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260205', 'Huseyin', 'Bozkurt', 'CPL', 3, 'CONVOY_ESCORT', 'B-', '1998-04-14', 'Rize', '2025-02-28', 'PARS-80', 'SECRET', 'MPT-55 Zirhli Murettebat', 'Sefa Bozkurt (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260206', 'Furkan', 'Baysal', 'SGT', 4, 'AVIATION_TECH', 'B+', '1998-05-21', 'Afyonkarahisar', '2025-03-19', 'SAHIN-01', 'CONFIDENTIAL', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Yasin Baysal (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260207', 'Umut', 'Pehlivan', 'PVT', 4, 'ORDNANCE', 'B-', '1998-06-27', 'Canakkale', '2025-04-07', 'SAHIN-02', 'CONFIDENTIAL', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Ahmet Pehlivan (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'DEPLOYED', 3),
('AS20260208', 'Cem', 'Yalcin', 'PVT', 4, 'CONVOY_ESCORT', 'B+', '1998-08-03', 'Antalya', '2025-04-26', 'SAHIN-03', 'SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Burak Yalcin (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260209', 'Tarik', 'Ozdemir', 'CPL', 4, 'AVIATION_TECH', 'B-', '1998-09-09', 'Eskisehir', '2025-05-15', 'SAHIN-04', 'SECRET', 'Hava Ussu Emniyet MPT-55', 'Yigit Ozdemir (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260210', 'Cihan', 'Polat', 'SGT', 4, 'ORDNANCE', 'B+', '1998-10-16', 'Tekirdag', '2025-06-03', 'SAHIN-05', 'TOP_SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Alp Polat (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3);

INSERT INTO Soldiers (ServiceNumber, FirstName, LastName, RankCode, UnitID, Specialty, BloodType, BirthDate, BirthCity, EnlistmentDate, Callsign, ClearanceLevel, WeaponQualification, EmergencyContact, ServiceNotes, Status, RegisteredByID) VALUES
('AS20260211', 'Ferhat', 'Turan', 'PVT', 4, 'CONVOY_ESCORT', 'B-', '1998-11-22', 'Denizli', '2025-06-22', 'SAHIN-06', 'CONFIDENTIAL', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Harun Turan (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260212', 'Levent', 'Duman', 'PVT', 4, 'AVIATION_TECH', 'B+', '1998-12-29', 'Elazig', '2025-07-11', 'SAHIN-07', 'CONFIDENTIAL', 'ATAK Helikopter Bakim & Silah Sistemi', 'Selim Duman (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260213', 'Samet', 'Kaymak', 'CPL', 4, 'ORDNANCE', 'B-', '1999-02-04', 'Kars', '2025-07-30', 'SAHIN-08', 'SECRET', 'Hava Ussu Emniyet MPT-55', 'Yavuz Kaymak (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260214', 'Talha', 'Tuncer', 'SGT', 4, 'CONVOY_ESCORT', 'B+', '1999-03-13', 'Afyonkarahisar', '2025-08-18', 'SAHIN-09', 'SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Mehmet Tuncer (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260215', 'Yasin', 'Yildiz', 'PVT', 4, 'AVIATION_TECH', 'B-', '1999-04-19', 'Canakkale', '2025-09-06', 'SAHIN-10', 'TOP_SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Furkan Yildiz (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260216', 'Anil', 'Koc', 'PVT', 4, 'ORDNANCE', 'B+', '1999-05-26', 'Antalya', '2025-09-25', 'SAHIN-11', 'CONFIDENTIAL', 'ATAK Helikopter Bakim & Silah Sistemi', 'Can Koc (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'DEPLOYED', 3),
('AS20260217', 'Mehmet', 'Acar', 'CPL', 4, 'CONVOY_ESCORT', 'B-', '1999-07-02', 'Eskisehir', '2025-10-14', 'SAHIN-12', 'CONFIDENTIAL', 'Hava Ussu Emniyet MPT-55', 'Berke Acar (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260218', 'Osman', 'Avci', 'SGT', 4, 'AVIATION_TECH', 'B+', '1999-08-08', 'Tekirdag', '2025-11-02', 'SAHIN-13', 'SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Ilker Avci (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260219', 'Kaan', 'Ince', 'PVT', 4, 'ORDNANCE', 'B-', '1999-09-14', 'Denizli', '2025-11-21', 'SAHIN-14', 'SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Semih Ince (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260220', 'Baris', 'Soyer', 'PVT', 4, 'CONVOY_ESCORT', 'B+', '1999-10-21', 'Elazig', '2025-12-10', 'SAHIN-15', 'TOP_SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Zafer Soyer (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260221', 'Kadir', 'Kaya', 'CPL', 4, 'AVIATION_TECH', 'B-', '1999-11-27', 'Kars', '2025-12-29', 'SAHIN-16', 'CONFIDENTIAL', 'Hava Ussu Emniyet MPT-55', 'Mustafa Kaya (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260222', 'Mert', 'Kilic', 'SGT', 4, 'ORDNANCE', 'B+', '2000-01-03', 'Afyonkarahisar', '2022-03-19', 'SAHIN-17', 'CONFIDENTIAL', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Kaan Kilic (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260223', 'Doruk', 'Cakir', 'PVT', 4, 'CONVOY_ESCORT', 'B-', '2000-02-09', 'Canakkale', '2022-04-07', 'SAHIN-18', 'SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Cem Cakir (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260224', 'Hakan', 'Gunes', 'PVT', 4, 'AVIATION_TECH', 'B+', '2000-03-17', 'Antalya', '2022-04-26', 'SAHIN-19', 'SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Berkay Gunes (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260225', 'Mahmut', 'Coskun', 'CPL', 4, 'ORDNANCE', 'B-', '2000-04-23', 'Eskisehir', '2022-05-15', 'SAHIN-20', 'TOP_SECRET', 'Hava Ussu Emniyet MPT-55', 'Kagan Coskun (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'DEPLOYED', 3),
('AS20260226', 'Sefa', 'Ozer', 'SGT', 4, 'CONVOY_ESCORT', 'B+', '2000-05-30', 'Tekirdag', '2022-06-03', 'SAHIN-21', 'CONFIDENTIAL', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Sinan Ozer (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260227', 'Tayfun', 'Varol', 'PVT', 4, 'AVIATION_TECH', 'B-', '2000-07-06', 'Denizli', '2022-06-22', 'SAHIN-22', 'CONFIDENTIAL', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Zeki Varol (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260228', 'Yavuz', 'Aydin', 'PVT', 4, 'ORDNANCE', 'B+', '2000-08-12', 'Elazig', '2022-07-11', 'SAHIN-23', 'SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Ali Aydin (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260229', 'Atakan', 'Simsek', 'CPL', 4, 'CONVOY_ESCORT', 'B-', '2000-09-18', 'Kars', '2022-07-30', 'SAHIN-24', 'SECRET', 'Hava Ussu Emniyet MPT-55', 'Kerem Simsek (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260230', 'Mustafa', 'Bozkurt', 'SGT', 4, 'AVIATION_TECH', 'B+', '2000-10-25', 'Afyonkarahisar', '2022-08-18', 'SAHIN-25', 'TOP_SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Kadir Bozkurt (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260231', 'Yusuf', 'Tekin', 'PVT', 4, 'ORDNANCE', 'B-', '2000-12-01', 'Canakkale', '2022-09-06', 'SAHIN-26', 'CONFIDENTIAL', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Cihan Tekin (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260232', 'Kerem', 'Kartal', 'PVT', 4, 'CONVOY_ESCORT', 'B+', '2001-01-07', 'Antalya', '2022-09-25', 'SAHIN-27', 'CONFIDENTIAL', 'ATAK Helikopter Bakim & Silah Sistemi', 'Koray Kartal (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ON_LEAVE', 3),
('AS20260233', 'Tolga', 'Toprak', 'CPL', 4, 'AVIATION_TECH', 'B-', '2001-02-13', 'Eskisehir', '2022-10-14', 'SAHIN-28', 'SECRET', 'Hava Ussu Emniyet MPT-55', 'Soner Toprak (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260234', 'Serkan', 'Sahin', 'SGT', 4, 'ORDNANCE', 'B+', '2001-03-22', 'Tekirdag', '2022-11-02', 'SAHIN-29', 'SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Adem Sahin (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'DEPLOYED', 3),
('AS20260235', 'Batuhan', 'Kara', 'PVT', 4, 'CONVOY_ESCORT', 'B-', '2001-04-28', 'Denizli', '2022-11-21', 'SAHIN-30', 'TOP_SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Huseyin Kara (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260236', 'Efe', 'Can', 'PVT', 4, 'AVIATION_TECH', 'B+', '2001-06-04', 'Elazig', '2022-12-10', 'SAHIN-31', 'CONFIDENTIAL', 'ATAK Helikopter Bakim & Silah Sistemi', 'Alper Can (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260237', 'Halil', 'Ucar', 'CPL', 4, 'ORDNANCE', 'B-', '2001-07-11', 'Kars', '2022-12-29', 'SAHIN-32', 'CONFIDENTIAL', 'Hava Ussu Emniyet MPT-55', 'Serkan Ucar (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260238', 'Metin', 'Genc', 'SGT', 4, 'CONVOY_ESCORT', 'B+', '2001-08-17', 'Afyonkarahisar', '2023-01-17', 'SAHIN-33', 'SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Doruk Genc (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260239', 'Selim', 'Sen', 'PVT', 4, 'AVIATION_TECH', 'B-', '2001-09-23', 'Canakkale', '2023-02-05', 'SAHIN-34', 'SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Levent Sen (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260240', 'Tugay', 'Yilmaz', 'PVT', 4, 'ORDNANCE', 'B+', '2001-10-30', 'Antalya', '2023-02-24', 'SAHIN-35', 'TOP_SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Taha Yilmaz (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260241', 'Zafer', 'Dogan', 'CPL', 4, 'CONVOY_ESCORT', 'B-', '2001-12-06', 'Eskisehir', '2023-03-15', 'SAHIN-36', 'CONFIDENTIAL', 'Hava Ussu Emniyet MPT-55', 'Akif Dogan (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260242', 'Aydin', 'Korkmaz', 'SGT', 4, 'AVIATION_TECH', 'B+', '2002-01-12', 'Tekirdag', '2023-04-03', 'SAHIN-37', 'CONFIDENTIAL', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Hasan Korkmaz (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260243', 'Ali', 'Bulut', 'PVT', 4, 'ORDNANCE', 'B-', '2002-02-18', 'Denizli', '2023-04-22', 'SAHIN-38', 'SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Bora Bulut (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'DEPLOYED', 3),
('AS20260244', 'Murat', 'Akin', 'PVT', 4, 'CONVOY_ESCORT', 'B+', '2002-03-27', 'Elazig', '2023-05-11', 'SAHIN-39', 'SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Volkan Akin (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260245', 'Alper', 'Oral', 'CPL', 4, 'AVIATION_TECH', 'B-', '2002-05-03', 'Kars', '2023-05-30', 'SAHIN-40', 'TOP_SECRET', 'Hava Ussu Emniyet MPT-55', 'Efe Oral (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260246', 'Onur', 'Uysal', 'SGT', 4, 'ORDNANCE', 'B+', '2002-06-09', 'Afyonkarahisar', '2023-06-18', 'SAHIN-41', 'CONFIDENTIAL', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Mahmut Uysal (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260247', 'Volkan', 'Ozturk', 'PVT', 4, 'CONVOY_ESCORT', 'B-', '2002-07-16', 'Canakkale', '2023-07-07', 'SAHIN-42', 'CONFIDENTIAL', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Talha Ozturk (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260248', 'Oguzhan', 'Ozkan', 'PVT', 4, 'AVIATION_TECH', 'B+', '2002-08-22', 'Antalya', '2023-07-26', 'SAHIN-43', 'SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Altan Ozkan (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260249', 'Egemen', 'Aksoy', 'CPL', 4, 'ORDNANCE', 'B-', '2002-09-28', 'Eskisehir', '2023-08-14', 'SAHIN-44', 'SECRET', 'Hava Ussu Emniyet MPT-55', 'Ibrahim Aksoy (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260250', 'Harun', 'Kocak', 'SGT', 4, 'CONVOY_ESCORT', 'B+', '2002-11-04', 'Tekirdag', '2023-09-02', 'SAHIN-45', 'TOP_SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Eren Kocak (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260251', 'Necati', 'Karahan', 'PVT', 4, 'AVIATION_TECH', 'B-', '2002-12-11', 'Denizli', '2023-09-21', 'SAHIN-46', 'CONFIDENTIAL', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Gokhan Karahan (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260252', 'Semih', 'Tasci', 'PVT', 4, 'ORDNANCE', 'B+', '2003-01-17', 'Elazig', '2023-10-10', 'SAHIN-47', 'CONFIDENTIAL', 'ATAK Helikopter Bakim & Silah Sistemi', 'Egemen Tasci (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'DEPLOYED', 3),
('AS20260253', 'Tuncay', 'Celik', 'CPL', 4, 'CONVOY_ESCORT', 'B-', '2003-02-23', 'Kars', '2023-10-29', 'SAHIN-48', 'SECRET', 'Hava Ussu Emniyet MPT-55', 'Metin Celik (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260254', 'Zeki', 'Cetin', 'SGT', 4, 'AVIATION_TECH', 'B+', '2003-04-01', 'Afyonkarahisar', '2023-11-17', 'SAHIN-49', 'SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Tayfun Cetin (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260255', 'Bahadir', 'Yavuz', 'PVT', 4, 'ORDNANCE', 'B-', '2003-05-08', 'Canakkale', '2023-12-06', 'SAHIN-50', 'TOP_SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Anil Yavuz (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260256', 'Huseyin', 'Keskin', 'PVT', 4, 'CONVOY_ESCORT', 'B+', '2003-06-14', 'Antalya', '2023-12-25', 'SAHIN-51', 'CONFIDENTIAL', 'ATAK Helikopter Bakim & Silah Sistemi', 'Ismail Keskin (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260257', 'Omer', 'Eren', 'CPL', 4, 'AVIATION_TECH', 'B-', '2003-07-21', 'Eskisehir', '2024-01-13', 'SAHIN-52', 'CONFIDENTIAL', 'Hava Ussu Emniyet MPT-55', 'Deniz Eren (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260258', 'Bora', 'Seker', 'SGT', 4, 'ORDNANCE', 'B+', '2003-08-27', 'Tekirdag', '2024-02-01', 'SAHIN-53', 'SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Erhan Seker (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260259', 'Arda', 'Yaman', 'PVT', 4, 'CONVOY_ESCORT', 'B-', '2003-10-03', 'Denizli', '2024-02-20', 'SAHIN-54', 'SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Enes Yaman (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260260', 'Gokhan', 'Arslan', 'PVT', 4, 'AVIATION_TECH', 'B+', '1995-02-04', 'Elazig', '2024-03-10', 'SAHIN-55', 'TOP_SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Necati Arslan (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260261', 'Alp', 'Ozcan', 'CPL', 4, 'ORDNANCE', 'B-', '1995-03-13', 'Kars', '2024-03-29', 'SAHIN-56', 'CONFIDENTIAL', 'Hava Ussu Emniyet MPT-55', 'Tugay Ozcan (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'DEPLOYED', 3),
('AS20260262', 'Enes', 'Karaca', 'SGT', 4, 'CONVOY_ESCORT', 'B+', '1995-04-19', 'Afyonkarahisar', '2024-04-17', 'SAHIN-57', 'CONFIDENTIAL', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Atakan Karaca (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260263', 'Ilker', 'Kaplan', 'PVT', 4, 'AVIATION_TECH', 'B-', '1995-05-26', 'Canakkale', '2024-05-06', 'SAHIN-58', 'SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Osman Kaplan (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260264', 'Okan', 'Metin', 'PVT', 4, 'ORDNANCE', 'B+', '1995-07-02', 'Antalya', '2024-05-25', 'SAHIN-59', 'SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Umut Metin (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260265', 'Sinan', 'Uslu', 'CPL', 4, 'CONVOY_ESCORT', 'B-', '1995-08-08', 'Eskisehir', '2024-06-13', 'SAHIN-60', 'TOP_SECRET', 'Hava Ussu Emniyet MPT-55', 'Orhan Uslu (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260266', 'Ugur', 'Yildirim', 'SGT', 4, 'AVIATION_TECH', 'B+', '1995-09-14', 'Tekirdag', '2024-07-02', 'SAHIN-61', 'CONFIDENTIAL', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Erdem Yildirim (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260267', 'Adem', 'Kurt', 'PVT', 4, 'ORDNANCE', 'B-', '1995-10-21', 'Denizli', '2024-07-21', 'SAHIN-62', 'CONFIDENTIAL', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Okan Kurt (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260268', 'Baki', 'Sari', 'PVT', 4, 'CONVOY_ESCORT', 'B+', '1995-11-27', 'Elazig', '2024-08-09', 'SAHIN-63', 'SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Tuncay Sari (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260269', 'Hasan', 'Guler', 'CPL', 4, 'AVIATION_TECH', 'B-', '1996-01-03', 'Kars', '2024-08-28', 'SAHIN-64', 'SECRET', 'Hava Ussu Emniyet MPT-55', 'Aydin Guler (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260270', 'Emre', 'Kalkan', 'SGT', 4, 'ORDNANCE', 'B+', '1996-02-09', 'Afyonkarahisar', '2024-09-16', 'SAHIN-65', 'TOP_SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Yusuf Kalkan (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'DEPLOYED', 3),
('AS20260271', 'Eren', 'Soylu', 'PVT', 4, 'CONVOY_ESCORT', 'B-', '1996-03-17', 'Canakkale', '2024-10-05', 'SAHIN-66', 'CONFIDENTIAL', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Baris Soylu (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260272', 'Yigit', 'Demir', 'PVT', 4, 'AVIATION_TECH', 'B+', '1996-04-23', 'Antalya', '2024-10-24', 'SAHIN-67', 'CONFIDENTIAL', 'ATAK Helikopter Bakim & Silah Sistemi', 'Tarik Demir (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260273', 'Erhan', 'Aslan', 'CPL', 4, 'ORDNANCE', 'B-', '1996-05-30', 'Eskisehir', '2024-11-12', 'SAHIN-68', 'SECRET', 'Hava Ussu Emniyet MPT-55', 'Fatih Aslan (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260274', 'Berke', 'Erdogan', 'SGT', 4, 'CONVOY_ESCORT', 'B+', '1996-07-06', 'Tekirdag', '2024-12-01', 'SAHIN-69', 'SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Ozgur Erdogan (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260275', 'Erdem', 'Tas', 'PVT', 4, 'AVIATION_TECH', 'B-', '1996-08-12', 'Denizli', '2024-12-20', 'SAHIN-70', 'TOP_SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Ugur Tas (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3),
('AS20260276', 'Kagan', 'Baysal', 'PVT', 4, 'ORDNANCE', 'B+', '1996-09-18', 'Elazig', '2025-01-08', 'SAHIN-71', 'CONFIDENTIAL', 'ATAK Helikopter Bakim & Silah Sistemi', 'Bahadir Baysal (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 3),
('AS20260277', 'Ozgur', 'Pehlivan', 'CPL', 4, 'CONVOY_ESCORT', 'B-', '1996-10-25', 'Kars', '2025-01-27', 'SAHIN-72', 'CONFIDENTIAL', 'Hava Ussu Emniyet MPT-55', 'Murat Pehlivan (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 3),
('AS20260278', 'Soner', 'Yalcin', 'SGT', 4, 'AVIATION_TECH', 'B+', '1996-12-01', 'Afyonkarahisar', '2025-02-15', 'SAHIN-73', 'SECRET', 'F-16 / KAAN Aviyonik & Silah Yukleme', 'Tolga Yalcin (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 3),
('AS20260279', 'Utku', 'Ozdemir', 'PVT', 4, 'ORDNANCE', 'B-', '1997-01-07', 'Canakkale', '2025-03-06', 'SAHIN-74', 'SECRET', 'TB2 / Akinci Yer Kontrol & Muhimmat', 'Mert Ozdemir (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'DEPLOYED', 3),
('AS20260280', 'Akif', 'Polat', 'PVT', 4, 'CONVOY_ESCORT', 'B+', '1997-02-13', 'Antalya', '2025-03-25', 'SAHIN-75', 'TOP_SECRET', 'ATAK Helikopter Bakim & Silah Sistemi', 'Ferhat Polat (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 3);

INSERT INTO Soldiers (ServiceNumber, FirstName, LastName, RankCode, UnitID, Specialty, BloodType, BirthDate, BirthCity, EnlistmentDate, Callsign, ClearanceLevel, WeaponQualification, EmergencyContact, ServiceNotes, Status, RegisteredByID) VALUES
('AS20260281', 'Mustafa', 'Keskin', 'PVT', 5, 'ORDNANCE', 'AB+', '1997-03-22', 'Samsun', '2025-04-13', 'YILDIRIM-01', 'CONFIDENTIAL', '155mm Firtina Obus Atis & Muhimmat', 'Recep Keskin (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260282', 'Yusuf', 'Eren', 'CPL', 5, 'CONVOY_ESCORT', 'AB-', '1997-04-28', 'Kocaeli', '2025-05-02', 'YILDIRIM-02', 'SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Utku Eren (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260283', 'Kerem', 'Seker', 'SGT', 5, 'INFANTRY', 'AB+', '1997-06-04', 'Mugla', '2025-05-21', 'YILDIRIM-03', 'SECRET', 'Topcu Radar & Balistik Hesaplama', 'Baki Seker (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260284', 'Tolga', 'Yaman', 'SSG', 5, 'ORDNANCE', 'AB-', '1997-07-11', 'Sivas', '2025-06-09', 'YILDIRIM-04', 'TOP_SECRET', 'MPT-76 Topcu Emniyet', 'Omer Yaman (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260285', 'Serkan', 'Arslan', 'PVT', 5, 'CONVOY_ESCORT', 'AB+', '1997-08-17', 'Van', '2025-06-28', 'YILDIRIM-05', 'CONFIDENTIAL', '155mm Firtina Obus Atis & Muhimmat', 'Onur Arslan (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260286', 'Batuhan', 'Ozcan', 'CPL', 5, 'INFANTRY', 'AB-', '1997-09-23', 'Kutahya', '2025-07-17', 'YILDIRIM-06', 'CONFIDENTIAL', 'OMTAS / Tanksavar Gudumlu Sistem', 'Batuhan Ozcan (Es)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260287', 'Efe', 'Karaca', 'SGT', 5, 'ORDNANCE', 'AB+', '1997-10-30', 'Ankara', '2025-08-05', 'YILDIRIM-07', 'SECRET', 'Topcu Radar & Balistik Hesaplama', 'Hakan Karaca (Kardes)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260288', 'Halil', 'Kaplan', 'SSG', 5, 'CONVOY_ESCORT', 'AB-', '1997-12-06', 'Konya', '2025-08-24', 'YILDIRIM-08', 'SECRET', 'MPT-76 Topcu Emniyet', 'Samet Kaplan (Baba)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'DEPLOYED', 3),
('AS20260289', 'Metin', 'Metin', 'PVT', 5, 'INFANTRY', 'AB+', '1998-01-12', 'Samsun', '2025-09-12', 'YILDIRIM-09', 'TOP_SECRET', '155mm Firtina Obus Atis & Muhimmat', 'Vedat Metin (Anne)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260290', 'Selim', 'Uslu', 'CPL', 5, 'ORDNANCE', 'AB-', '1998-02-18', 'Kocaeli', '2025-10-01', 'YILDIRIM-10', 'CONFIDENTIAL', 'OMTAS / Tanksavar Gudumlu Sistem', 'Bilal Uslu (Es)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ON_LEAVE', 3),
('AS20260291', 'Tugay', 'Yildirim', 'SGT', 5, 'CONVOY_ESCORT', 'AB+', '1998-03-27', 'Mugla', '2025-10-20', 'YILDIRIM-11', 'CONFIDENTIAL', 'Topcu Radar & Balistik Hesaplama', 'Emre Yildirim (Kardes)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260292', 'Zafer', 'Kurt', 'SSG', 5, 'INFANTRY', 'AB-', '1998-05-03', 'Sivas', '2025-11-08', 'YILDIRIM-12', 'SECRET', 'MPT-76 Topcu Emniyet', 'Arda Kurt (Baba)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260293', 'Aydin', 'Sari', 'PVT', 5, 'ORDNANCE', 'AB+', '1998-06-09', 'Van', '2025-11-27', 'YILDIRIM-13', 'SECRET', '155mm Firtina Obus Atis & Muhimmat', 'Oguzhan Sari (Anne)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260294', 'Ali', 'Guler', 'CPL', 5, 'CONVOY_ESCORT', 'AB-', '1998-07-16', 'Kutahya', '2025-12-16', 'YILDIRIM-14', 'TOP_SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Halil Guler (Es)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260295', 'Murat', 'Kalkan', 'SGT', 5, 'INFANTRY', 'AB+', '1998-08-22', 'Ankara', '2022-03-06', 'YILDIRIM-15', 'CONFIDENTIAL', 'Topcu Radar & Balistik Hesaplama', 'Sefa Kalkan (Kardes)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260296', 'Alper', 'Soylu', 'SSG', 5, 'ORDNANCE', 'AB-', '1998-09-28', 'Konya', '2022-03-25', 'YILDIRIM-16', 'CONFIDENTIAL', 'MPT-76 Topcu Emniyet', 'Yasin Soylu (Baba)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260297', 'Onur', 'Demir', 'PVT', 5, 'CONVOY_ESCORT', 'AB+', '1998-11-04', 'Samsun', '2022-04-13', 'YILDIRIM-17', 'SECRET', '155mm Firtina Obus Atis & Muhimmat', 'Ahmet Demir (Anne)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'DEPLOYED', 3),
('AS20260298', 'Volkan', 'Aslan', 'CPL', 5, 'INFANTRY', 'AB-', '1998-12-11', 'Kocaeli', '2022-05-02', 'YILDIRIM-18', 'SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Burak Aslan (Es)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260299', 'Oguzhan', 'Erdogan', 'SGT', 5, 'ORDNANCE', 'AB+', '1999-01-17', 'Mugla', '2022-05-21', 'YILDIRIM-19', 'TOP_SECRET', 'Topcu Radar & Balistik Hesaplama', 'Yigit Erdogan (Kardes)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260300', 'Egemen', 'Tas', 'SSG', 5, 'CONVOY_ESCORT', 'AB-', '1999-02-23', 'Sivas', '2022-06-09', 'YILDIRIM-20', 'CONFIDENTIAL', 'MPT-76 Topcu Emniyet', 'Alp Tas (Baba)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260301', 'Harun', 'Baysal', 'PVT', 5, 'INFANTRY', 'AB+', '1999-04-01', 'Van', '2022-06-28', 'YILDIRIM-21', 'CONFIDENTIAL', '155mm Firtina Obus Atis & Muhimmat', 'Harun Baysal (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260302', 'Necati', 'Pehlivan', 'CPL', 5, 'ORDNANCE', 'AB-', '1999-05-08', 'Kutahya', '2022-07-17', 'YILDIRIM-22', 'SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Selim Pehlivan (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260303', 'Semih', 'Yalcin', 'SGT', 5, 'CONVOY_ESCORT', 'AB+', '1999-06-14', 'Ankara', '2022-08-05', 'YILDIRIM-23', 'SECRET', 'Topcu Radar & Balistik Hesaplama', 'Yavuz Yalcin (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260304', 'Tuncay', 'Ozdemir', 'SSG', 5, 'INFANTRY', 'AB-', '1999-07-21', 'Konya', '2022-08-24', 'YILDIRIM-24', 'TOP_SECRET', 'MPT-76 Topcu Emniyet', 'Mehmet Ozdemir (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260305', 'Zeki', 'Polat', 'PVT', 5, 'ORDNANCE', 'AB+', '1999-08-27', 'Samsun', '2022-09-12', 'YILDIRIM-25', 'CONFIDENTIAL', '155mm Firtina Obus Atis & Muhimmat', 'Furkan Polat (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260306', 'Bahadir', 'Turan', 'CPL', 5, 'CONVOY_ESCORT', 'AB-', '1999-10-03', 'Kocaeli', '2022-10-01', 'YILDIRIM-26', 'CONFIDENTIAL', 'OMTAS / Tanksavar Gudumlu Sistem', 'Can Turan (Es)', 'Gece harekati ve termal goruntuleme sertifikali.', 'DEPLOYED', 3),
('AS20260307', 'Huseyin', 'Duman', 'SGT', 5, 'INFANTRY', 'AB+', '1999-11-09', 'Mugla', '2022-10-20', 'YILDIRIM-27', 'SECRET', 'Topcu Radar & Balistik Hesaplama', 'Berke Duman (Kardes)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260308', 'Omer', 'Kaymak', 'SSG', 5, 'ORDNANCE', 'AB-', '1999-12-16', 'Sivas', '2022-11-08', 'YILDIRIM-28', 'SECRET', 'MPT-76 Topcu Emniyet', 'Ilker Kaymak (Baba)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260309', 'Bora', 'Tuncer', 'PVT', 5, 'CONVOY_ESCORT', 'AB+', '2000-01-22', 'Van', '2022-11-27', 'YILDIRIM-29', 'TOP_SECRET', '155mm Firtina Obus Atis & Muhimmat', 'Semih Tuncer (Anne)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260310', 'Arda', 'Yildiz', 'CPL', 5, 'INFANTRY', 'AB-', '2000-02-28', 'Kutahya', '2022-12-16', 'YILDIRIM-30', 'CONFIDENTIAL', 'OMTAS / Tanksavar Gudumlu Sistem', 'Zafer Yildiz (Es)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260311', 'Gokhan', 'Koc', 'SGT', 5, 'ORDNANCE', 'AB+', '2000-04-05', 'Ankara', '2023-01-04', 'YILDIRIM-31', 'CONFIDENTIAL', 'Topcu Radar & Balistik Hesaplama', 'Mustafa Koc (Kardes)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260312', 'Alp', 'Acar', 'SSG', 5, 'CONVOY_ESCORT', 'AB-', '2000-05-12', 'Konya', '2023-01-23', 'YILDIRIM-32', 'SECRET', 'MPT-76 Topcu Emniyet', 'Kaan Acar (Baba)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260313', 'Enes', 'Avci', 'PVT', 5, 'INFANTRY', 'AB+', '2000-06-18', 'Samsun', '2023-02-11', 'YILDIRIM-33', 'SECRET', '155mm Firtina Obus Atis & Muhimmat', 'Cem Avci (Anne)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260314', 'Ilker', 'Ince', 'CPL', 5, 'ORDNANCE', 'AB-', '2000-07-25', 'Kocaeli', '2023-03-02', 'YILDIRIM-34', 'TOP_SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Berkay Ince (Es)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260315', 'Okan', 'Soyer', 'SGT', 5, 'CONVOY_ESCORT', 'AB+', '2000-08-31', 'Mugla', '2023-03-21', 'YILDIRIM-35', 'CONFIDENTIAL', 'Topcu Radar & Balistik Hesaplama', 'Kagan Soyer (Kardes)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'DEPLOYED', 3),
('AS20260316', 'Sinan', 'Kaya', 'SSG', 5, 'INFANTRY', 'AB-', '2000-10-07', 'Sivas', '2023-04-09', 'YILDIRIM-36', 'CONFIDENTIAL', 'MPT-76 Topcu Emniyet', 'Sinan Kaya (Baba)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260317', 'Ugur', 'Kilic', 'PVT', 5, 'ORDNANCE', 'AB+', '2000-11-13', 'Van', '2023-04-28', 'YILDIRIM-37', 'SECRET', '155mm Firtina Obus Atis & Muhimmat', 'Zeki Kilic (Anne)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260318', 'Adem', 'Cakir', 'CPL', 5, 'CONVOY_ESCORT', 'AB-', '2000-12-20', 'Kutahya', '2023-05-17', 'YILDIRIM-38', 'SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Ali Cakir (Es)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260319', 'Baki', 'Gunes', 'SGT', 5, 'INFANTRY', 'AB+', '2001-01-26', 'Ankara', '2023-06-05', 'YILDIRIM-39', 'TOP_SECRET', 'Topcu Radar & Balistik Hesaplama', 'Kerem Gunes (Kardes)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ON_LEAVE', 3),
('AS20260320', 'Hasan', 'Coskun', 'SSG', 5, 'ORDNANCE', 'AB-', '2001-03-04', 'Konya', '2023-06-24', 'YILDIRIM-40', 'CONFIDENTIAL', 'MPT-76 Topcu Emniyet', 'Kadir Coskun (Baba)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260321', 'Emre', 'Ozer', 'PVT', 5, 'CONVOY_ESCORT', 'AB+', '2001-04-10', 'Samsun', '2023-07-13', 'YILDIRIM-41', 'CONFIDENTIAL', '155mm Firtina Obus Atis & Muhimmat', 'Cihan Ozer (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260322', 'Eren', 'Varol', 'CPL', 5, 'INFANTRY', 'AB-', '2001-05-17', 'Kocaeli', '2023-08-01', 'YILDIRIM-42', 'SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Koray Varol (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260323', 'Yigit', 'Aydin', 'SGT', 5, 'ORDNANCE', 'AB+', '2001-06-23', 'Mugla', '2023-08-20', 'YILDIRIM-43', 'SECRET', 'Topcu Radar & Balistik Hesaplama', 'Soner Aydin (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260324', 'Erhan', 'Simsek', 'SSG', 5, 'CONVOY_ESCORT', 'AB-', '2001-07-30', 'Sivas', '2023-09-08', 'YILDIRIM-44', 'TOP_SECRET', 'MPT-76 Topcu Emniyet', 'Adem Simsek (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'DEPLOYED', 3),
('AS20260325', 'Berke', 'Bozkurt', 'PVT', 5, 'INFANTRY', 'AB+', '2001-09-05', 'Van', '2023-09-27', 'YILDIRIM-45', 'CONFIDENTIAL', '155mm Firtina Obus Atis & Muhimmat', 'Huseyin Bozkurt (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260326', 'Erdem', 'Tekin', 'CPL', 5, 'ORDNANCE', 'AB-', '2001-10-12', 'Kutahya', '2023-10-16', 'YILDIRIM-46', 'CONFIDENTIAL', 'OMTAS / Tanksavar Gudumlu Sistem', 'Alper Tekin (Es)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260327', 'Kagan', 'Kartal', 'SGT', 5, 'CONVOY_ESCORT', 'AB+', '2001-11-18', 'Ankara', '2023-11-04', 'YILDIRIM-47', 'SECRET', 'Topcu Radar & Balistik Hesaplama', 'Serkan Kartal (Kardes)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260328', 'Ozgur', 'Toprak', 'SSG', 5, 'INFANTRY', 'AB-', '2001-12-25', 'Konya', '2023-11-23', 'YILDIRIM-48', 'SECRET', 'MPT-76 Topcu Emniyet', 'Doruk Toprak (Baba)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260329', 'Soner', 'Sahin', 'PVT', 5, 'ORDNANCE', 'AB+', '2002-01-31', 'Samsun', '2023-12-12', 'YILDIRIM-49', 'TOP_SECRET', '155mm Firtina Obus Atis & Muhimmat', 'Levent Sahin (Anne)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260330', 'Utku', 'Kara', 'CPL', 5, 'CONVOY_ESCORT', 'AB-', '2002-03-09', 'Kocaeli', '2023-12-31', 'YILDIRIM-50', 'CONFIDENTIAL', 'OMTAS / Tanksavar Gudumlu Sistem', 'Taha Kara (Es)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260331', 'Akif', 'Can', 'SGT', 5, 'INFANTRY', 'AB+', '2002-04-15', 'Mugla', '2024-01-19', 'YILDIRIM-51', 'CONFIDENTIAL', 'Topcu Radar & Balistik Hesaplama', 'Akif Can (Kardes)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260332', 'Bilal', 'Ucar', 'SSG', 5, 'ORDNANCE', 'AB-', '2002-05-22', 'Sivas', '2024-02-07', 'YILDIRIM-52', 'SECRET', 'MPT-76 Topcu Emniyet', 'Hasan Ucar (Baba)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260333', 'Ibrahim', 'Genc', 'PVT', 5, 'CONVOY_ESCORT', 'AB+', '2002-06-28', 'Van', '2024-02-26', 'YILDIRIM-53', 'SECRET', '155mm Firtina Obus Atis & Muhimmat', 'Bora Genc (Anne)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'DEPLOYED', 3),
('AS20260334', 'Burak', 'Sen', 'CPL', 5, 'INFANTRY', 'AB-', '2002-08-04', 'Kutahya', '2024-03-16', 'YILDIRIM-54', 'TOP_SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Volkan Sen (Es)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260335', 'Deniz', 'Yilmaz', 'SGT', 5, 'ORDNANCE', 'AB+', '2002-09-10', 'Ankara', '2024-04-04', 'YILDIRIM-55', 'CONFIDENTIAL', 'Topcu Radar & Balistik Hesaplama', 'Efe Yilmaz (Kardes)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260336', 'Can', 'Dogan', 'SSG', 5, 'CONVOY_ESCORT', 'AB-', '2002-10-17', 'Konya', '2024-04-23', 'YILDIRIM-56', 'CONFIDENTIAL', 'MPT-76 Topcu Emniyet', 'Mahmut Dogan (Baba)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260337', 'Orhan', 'Korkmaz', 'PVT', 5, 'INFANTRY', 'AB+', '2002-11-23', 'Samsun', '2024-05-12', 'YILDIRIM-57', 'SECRET', '155mm Firtina Obus Atis & Muhimmat', 'Talha Korkmaz (Anne)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'ACTIVE', 3),
('AS20260338', 'Berkay', 'Bulut', 'CPL', 5, 'ORDNANCE', 'AB-', '2002-12-30', 'Kocaeli', '2024-05-31', 'YILDIRIM-58', 'SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Altan Bulut (Es)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260339', 'Fatih', 'Akin', 'SGT', 5, 'CONVOY_ESCORT', 'AB+', '2003-02-05', 'Mugla', '2024-06-19', 'YILDIRIM-59', 'TOP_SECRET', 'Topcu Radar & Balistik Hesaplama', 'Ibrahim Akin (Kardes)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260340', 'Koray', 'Oral', 'SSG', 5, 'INFANTRY', 'AB-', '2003-03-14', 'Sivas', '2024-07-08', 'YILDIRIM-60', 'CONFIDENTIAL', 'MPT-76 Topcu Emniyet', 'Eren Oral (Baba)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260341', 'Recep', 'Uysal', 'PVT', 5, 'ORDNANCE', 'AB+', '2003-04-20', 'Van', '2024-07-27', 'YILDIRIM-61', 'CONFIDENTIAL', '155mm Firtina Obus Atis & Muhimmat', 'Gokhan Uysal (Anne)', 'Gece harekati ve termal goruntuleme sertifikali.', 'ACTIVE', 3),
('AS20260342', 'Taha', 'Ozturk', 'CPL', 5, 'CONVOY_ESCORT', 'AB-', '2003-05-27', 'Kutahya', '2024-08-15', 'YILDIRIM-62', 'SECRET', 'OMTAS / Tanksavar Gudumlu Sistem', 'Egemen Ozturk (Es)', 'Agir silah ve muhimmat guvenlik brifingi guncel.', 'DEPLOYED', 3),
('AS20260343', 'Vedat', 'Ozkan', 'SGT', 5, 'INFANTRY', 'AB+', '2003-07-03', 'Ankara', '2024-09-03', 'YILDIRIM-63', 'SECRET', 'Topcu Radar & Balistik Hesaplama', 'Metin Ozkan (Kardes)', 'Ilk yardim ve muharebe yarali tahliye sertifikali.', 'ACTIVE', 3),
('AS20260344', 'Altan', 'Aksoy', 'SSG', 5, 'ORDNANCE', 'AB-', '2003-08-09', 'Konya', '2024-09-22', 'YILDIRIM-64', 'TOP_SECRET', 'MPT-76 Topcu Emniyet', 'Tayfun Aksoy (Baba)', 'Hava-yer koordinasyon ve muhabere uzmani.', 'ACTIVE', 3),
('AS20260345', 'Ahmet', 'Kocak', 'PVT', 5, 'CONVOY_ESCORT', 'AB+', '2003-09-15', 'Samsun', '2024-10-11', 'YILDIRIM-65', 'CONFIDENTIAL', '155mm Firtina Obus Atis & Muhimmat', 'Anil Kocak (Anne)', 'Lojistik konvoy guzergah kesif egitimi tamamlandi.', 'ACTIVE', 3),
('AS20260346', 'Murat', 'Ozer', 'PVT', 6, 'TANK_CREW', 'B-', '1995-01-17', 'Sakarya', '2024-10-30', 'KARTAL-01', 'SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Ismail Ozer (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260347', 'Alper', 'Varol', 'CPL', 6, 'INFANTRY', 'B+', '1995-02-23', 'Mersin', '2024-11-18', 'KARTAL-02', 'SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Deniz Varol (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260348', 'Onur', 'Aydin', 'SGT', 6, 'CONVOY_ESCORT', 'B-', '1995-04-01', 'Ordu', '2024-12-07', 'KARTAL-03', 'TOP_SECRET', '30mm ZMA Otomatik Top & UKSS', 'Erhan Aydin (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ON_LEAVE', 2),
('AS20260349', 'Volkan', 'Simsek', 'PVT', 6, 'TANK_CREW', 'B+', '1995-05-08', 'Diyarbakir', '2024-12-26', 'KARTAL-04', 'CONFIDENTIAL', 'MPT-76 + Gece Gorus Nisangahi', 'Enes Simsek (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260350', 'Oguzhan', 'Bozkurt', 'PVT', 6, 'INFANTRY', 'B-', '1995-06-14', 'Isparta', '2025-01-14', 'KARTAL-05', 'CONFIDENTIAL', 'Leopard 2A4 120mm Topcu & Nişanci', 'Necati Bozkurt (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2);

INSERT INTO Soldiers (ServiceNumber, FirstName, LastName, RankCode, UnitID, Specialty, BloodType, BirthDate, BirthCity, EnlistmentDate, Callsign, ClearanceLevel, WeaponQualification, EmergencyContact, ServiceNotes, Status, RegisteredByID) VALUES
('AS20260351', 'Egemen', 'Tekin', 'CPL', 6, 'CONVOY_ESCORT', 'B+', '1995-07-21', 'Istanbul', '2025-02-02', 'KARTAL-06', 'SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Tugay Tekin (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'DEPLOYED', 2),
('AS20260352', 'Harun', 'Kartal', 'SGT', 6, 'TANK_CREW', 'B-', '1995-08-27', 'Adana', '2025-02-21', 'KARTAL-07', 'SECRET', '30mm ZMA Otomatik Top & UKSS', 'Atakan Kartal (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260353', 'Necati', 'Toprak', 'PVT', 6, 'INFANTRY', 'B+', '1995-10-03', 'Trabzon', '2025-03-12', 'KARTAL-08', 'TOP_SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Osman Toprak (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260354', 'Semih', 'Sahin', 'PVT', 6, 'CONVOY_ESCORT', 'B-', '1995-11-09', 'Sakarya', '2025-03-31', 'KARTAL-09', 'CONFIDENTIAL', 'Leopard 2A4 120mm Topcu & Nişanci', 'Umut Sahin (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260355', 'Tuncay', 'Kara', 'CPL', 6, 'TANK_CREW', 'B+', '1995-12-16', 'Mersin', '2025-04-19', 'KARTAL-10', 'CONFIDENTIAL', 'Dogu Kis Sartlari Zirhli Surucu', 'Orhan Kara (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260356', 'Zeki', 'Can', 'SGT', 6, 'INFANTRY', 'B-', '1996-01-22', 'Ordu', '2025-05-08', 'KARTAL-11', 'SECRET', '30mm ZMA Otomatik Top & UKSS', 'Erdem Can (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260357', 'Bahadir', 'Ucar', 'PVT', 6, 'CONVOY_ESCORT', 'B+', '1996-02-28', 'Diyarbakir', '2025-05-27', 'KARTAL-12', 'SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Okan Ucar (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260358', 'Huseyin', 'Genc', 'PVT', 6, 'TANK_CREW', 'B-', '1996-04-05', 'Isparta', '2025-06-15', 'KARTAL-13', 'TOP_SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Tuncay Genc (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260359', 'Omer', 'Sen', 'CPL', 6, 'INFANTRY', 'B+', '1996-05-12', 'Istanbul', '2025-07-04', 'KARTAL-14', 'CONFIDENTIAL', 'Dogu Kis Sartlari Zirhli Surucu', 'Aydin Sen (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260360', 'Bora', 'Yilmaz', 'SGT', 6, 'CONVOY_ESCORT', 'B-', '1996-06-18', 'Adana', '2025-07-23', 'KARTAL-15', 'CONFIDENTIAL', '30mm ZMA Otomatik Top & UKSS', 'Yusuf Yilmaz (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'DEPLOYED', 2),
('AS20260361', 'Arda', 'Dogan', 'PVT', 6, 'TANK_CREW', 'B+', '1996-07-25', 'Trabzon', '2025-08-11', 'KARTAL-16', 'SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Baris Dogan (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260362', 'Gokhan', 'Korkmaz', 'PVT', 6, 'INFANTRY', 'B-', '1996-08-31', 'Sakarya', '2025-08-30', 'KARTAL-17', 'SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Tarik Korkmaz (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260363', 'Alp', 'Bulut', 'CPL', 6, 'CONVOY_ESCORT', 'B+', '1996-10-07', 'Mersin', '2025-09-18', 'KARTAL-18', 'TOP_SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Fatih Bulut (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260364', 'Enes', 'Akin', 'SGT', 6, 'TANK_CREW', 'B-', '1996-11-13', 'Ordu', '2025-10-07', 'KARTAL-19', 'CONFIDENTIAL', '30mm ZMA Otomatik Top & UKSS', 'Ozgur Akin (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260365', 'Ilker', 'Oral', 'PVT', 6, 'INFANTRY', 'B+', '1996-12-20', 'Diyarbakir', '2025-10-26', 'KARTAL-20', 'CONFIDENTIAL', 'MPT-76 + Gece Gorus Nisangahi', 'Ugur Oral (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260366', 'Okan', 'Uysal', 'PVT', 6, 'CONVOY_ESCORT', 'B-', '1997-01-26', 'Isparta', '2025-11-14', 'KARTAL-21', 'SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Bahadir Uysal (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260367', 'Sinan', 'Ozturk', 'CPL', 6, 'TANK_CREW', 'B+', '1997-03-04', 'Istanbul', '2025-12-03', 'KARTAL-22', 'SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Murat Ozturk (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260368', 'Ugur', 'Ozkan', 'SGT', 6, 'INFANTRY', 'B-', '1997-04-10', 'Adana', '2025-12-22', 'KARTAL-23', 'TOP_SECRET', '30mm ZMA Otomatik Top & UKSS', 'Tolga Ozkan (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260369', 'Adem', 'Aksoy', 'PVT', 6, 'CONVOY_ESCORT', 'B+', '1997-05-17', 'Trabzon', '2022-03-12', 'KARTAL-24', 'CONFIDENTIAL', 'MPT-76 + Gece Gorus Nisangahi', 'Mert Aksoy (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'DEPLOYED', 2),
('AS20260370', 'Baki', 'Kocak', 'PVT', 6, 'TANK_CREW', 'B-', '1997-06-23', 'Sakarya', '2022-03-31', 'KARTAL-25', 'CONFIDENTIAL', 'Leopard 2A4 120mm Topcu & Nişanci', 'Ferhat Kocak (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260371', 'Hasan', 'Karahan', 'CPL', 6, 'INFANTRY', 'B+', '1997-07-30', 'Mersin', '2022-04-19', 'KARTAL-26', 'SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Recep Karahan (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260372', 'Emre', 'Tasci', 'SGT', 6, 'CONVOY_ESCORT', 'B-', '1997-09-05', 'Ordu', '2022-05-08', 'KARTAL-27', 'SECRET', '30mm ZMA Otomatik Top & UKSS', 'Utku Tasci (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260373', 'Eren', 'Celik', 'PVT', 6, 'TANK_CREW', 'B+', '1997-10-12', 'Diyarbakir', '2022-05-27', 'KARTAL-28', 'TOP_SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Baki Celik (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260374', 'Yigit', 'Cetin', 'PVT', 6, 'INFANTRY', 'B-', '1997-11-18', 'Isparta', '2022-06-15', 'KARTAL-29', 'CONFIDENTIAL', 'Leopard 2A4 120mm Topcu & Nişanci', 'Omer Cetin (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260375', 'Erhan', 'Yavuz', 'CPL', 6, 'CONVOY_ESCORT', 'B+', '1997-12-25', 'Istanbul', '2022-07-04', 'KARTAL-30', 'CONFIDENTIAL', 'Dogu Kis Sartlari Zirhli Surucu', 'Onur Yavuz (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260376', 'Berke', 'Keskin', 'SGT', 6, 'TANK_CREW', 'B-', '1998-01-31', 'Adana', '2022-07-23', 'KARTAL-31', 'SECRET', '30mm ZMA Otomatik Top & UKSS', 'Batuhan Keskin (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260377', 'Erdem', 'Eren', 'PVT', 6, 'INFANTRY', 'B+', '1998-03-09', 'Trabzon', '2022-08-11', 'KARTAL-32', 'SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Hakan Eren (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ON_LEAVE', 2),
('AS20260378', 'Kagan', 'Seker', 'PVT', 6, 'CONVOY_ESCORT', 'B-', '1998-04-15', 'Sakarya', '2022-08-30', 'KARTAL-33', 'TOP_SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Samet Seker (Es)', 'Kis tatbikati ustun basari belgeli.', 'DEPLOYED', 2),
('AS20260379', 'Ozgur', 'Yaman', 'CPL', 6, 'TANK_CREW', 'B+', '1998-05-22', 'Mersin', '2022-09-18', 'KARTAL-34', 'CONFIDENTIAL', 'Dogu Kis Sartlari Zirhli Surucu', 'Vedat Yaman (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260380', 'Soner', 'Arslan', 'SGT', 6, 'INFANTRY', 'B-', '1998-06-28', 'Ordu', '2022-10-07', 'KARTAL-35', 'CONFIDENTIAL', '30mm ZMA Otomatik Top & UKSS', 'Bilal Arslan (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260381', 'Utku', 'Ozcan', 'PVT', 6, 'CONVOY_ESCORT', 'B+', '1998-08-04', 'Diyarbakir', '2022-10-26', 'KARTAL-36', 'SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Emre Ozcan (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260382', 'Akif', 'Karaca', 'PVT', 6, 'TANK_CREW', 'B-', '1998-09-10', 'Isparta', '2022-11-14', 'KARTAL-37', 'SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Arda Karaca (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260383', 'Bilal', 'Kaplan', 'CPL', 6, 'INFANTRY', 'B+', '1998-10-17', 'Istanbul', '2022-12-03', 'KARTAL-38', 'TOP_SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Oguzhan Kaplan (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260384', 'Ibrahim', 'Metin', 'SGT', 6, 'CONVOY_ESCORT', 'B-', '1998-11-23', 'Adana', '2022-12-22', 'KARTAL-39', 'CONFIDENTIAL', '30mm ZMA Otomatik Top & UKSS', 'Halil Metin (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260385', 'Burak', 'Uslu', 'PVT', 6, 'TANK_CREW', 'B+', '1998-12-30', 'Trabzon', '2023-01-10', 'KARTAL-40', 'CONFIDENTIAL', 'MPT-76 + Gece Gorus Nisangahi', 'Sefa Uslu (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260386', 'Deniz', 'Yildirim', 'PVT', 6, 'INFANTRY', 'B-', '1999-02-05', 'Sakarya', '2023-01-29', 'KARTAL-41', 'SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Yasin Yildirim (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260387', 'Can', 'Kurt', 'CPL', 6, 'CONVOY_ESCORT', 'B+', '1999-03-14', 'Mersin', '2023-02-17', 'KARTAL-42', 'SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Ahmet Kurt (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'DEPLOYED', 2),
('AS20260388', 'Orhan', 'Sari', 'SGT', 6, 'TANK_CREW', 'B-', '1999-04-20', 'Ordu', '2023-03-08', 'KARTAL-43', 'TOP_SECRET', '30mm ZMA Otomatik Top & UKSS', 'Burak Sari (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260389', 'Berkay', 'Guler', 'PVT', 6, 'INFANTRY', 'B+', '1999-05-27', 'Diyarbakir', '2023-03-27', 'KARTAL-44', 'CONFIDENTIAL', 'MPT-76 + Gece Gorus Nisangahi', 'Yigit Guler (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260390', 'Fatih', 'Kalkan', 'PVT', 6, 'CONVOY_ESCORT', 'B-', '1999-07-03', 'Isparta', '2023-04-15', 'KARTAL-45', 'CONFIDENTIAL', 'Leopard 2A4 120mm Topcu & Nişanci', 'Alp Kalkan (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260391', 'Koray', 'Soylu', 'CPL', 6, 'TANK_CREW', 'B+', '1999-08-09', 'Istanbul', '2023-05-04', 'KARTAL-46', 'SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Harun Soylu (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260392', 'Recep', 'Demir', 'SGT', 6, 'INFANTRY', 'B-', '1999-09-15', 'Adana', '2023-05-23', 'KARTAL-47', 'SECRET', '30mm ZMA Otomatik Top & UKSS', 'Selim Demir (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260393', 'Taha', 'Aslan', 'PVT', 6, 'CONVOY_ESCORT', 'B+', '1999-10-22', 'Trabzon', '2023-06-11', 'KARTAL-48', 'TOP_SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Yavuz Aslan (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260394', 'Vedat', 'Erdogan', 'PVT', 6, 'TANK_CREW', 'B-', '1999-11-28', 'Sakarya', '2023-06-30', 'KARTAL-49', 'CONFIDENTIAL', 'Leopard 2A4 120mm Topcu & Nişanci', 'Mehmet Erdogan (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260395', 'Altan', 'Tas', 'CPL', 6, 'INFANTRY', 'B+', '2000-01-04', 'Mersin', '2023-07-19', 'KARTAL-50', 'CONFIDENTIAL', 'Dogu Kis Sartlari Zirhli Surucu', 'Furkan Tas (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260396', 'Ahmet', 'Baysal', 'SGT', 6, 'CONVOY_ESCORT', 'B-', '2000-02-10', 'Ordu', '2023-08-07', 'KARTAL-51', 'SECRET', '30mm ZMA Otomatik Top & UKSS', 'Can Baysal (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'DEPLOYED', 2),
('AS20260397', 'Ismail', 'Pehlivan', 'PVT', 6, 'TANK_CREW', 'B+', '2000-03-18', 'Diyarbakir', '2023-08-26', 'KARTAL-52', 'SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Berke Pehlivan (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260398', 'Furkan', 'Yalcin', 'PVT', 6, 'INFANTRY', 'B-', '2000-04-24', 'Isparta', '2023-09-14', 'KARTAL-53', 'TOP_SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Ilker Yalcin (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260399', 'Umut', 'Ozdemir', 'CPL', 6, 'CONVOY_ESCORT', 'B+', '2000-05-31', 'Istanbul', '2023-10-03', 'KARTAL-54', 'CONFIDENTIAL', 'Dogu Kis Sartlari Zirhli Surucu', 'Semih Ozdemir (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260400', 'Cem', 'Polat', 'SGT', 6, 'TANK_CREW', 'B-', '2000-07-07', 'Adana', '2023-10-22', 'KARTAL-55', 'CONFIDENTIAL', '30mm ZMA Otomatik Top & UKSS', 'Zafer Polat (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260401', 'Tarik', 'Turan', 'PVT', 6, 'INFANTRY', 'B+', '2000-08-13', 'Trabzon', '2023-11-10', 'KARTAL-56', 'SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Mustafa Turan (Anne)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260402', 'Cihan', 'Duman', 'PVT', 6, 'CONVOY_ESCORT', 'B-', '2000-09-19', 'Sakarya', '2023-11-29', 'KARTAL-57', 'SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Kaan Duman (Es)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260403', 'Ferhat', 'Kaymak', 'CPL', 6, 'TANK_CREW', 'B+', '2000-10-26', 'Mersin', '2023-12-18', 'KARTAL-58', 'TOP_SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Cem Kaymak (Kardes)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260404', 'Levent', 'Tuncer', 'SGT', 6, 'INFANTRY', 'B-', '2000-12-02', 'Ordu', '2024-01-06', 'KARTAL-59', 'CONFIDENTIAL', '30mm ZMA Otomatik Top & UKSS', 'Berkay Tuncer (Baba)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260405', 'Samet', 'Yildiz', 'PVT', 6, 'CONVOY_ESCORT', 'B+', '2001-01-08', 'Diyarbakir', '2024-01-25', 'KARTAL-60', 'CONFIDENTIAL', 'MPT-76 + Gece Gorus Nisangahi', 'Kagan Yildiz (Anne)', 'Saha dayaniklilik testinden tam puan aldi.', 'DEPLOYED', 2),
('AS20260406', 'Talha', 'Koc', 'PVT', 6, 'TANK_CREW', 'B-', '2001-02-14', 'Isparta', '2024-02-13', 'KARTAL-61', 'SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Sinan Koc (Es)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ON_LEAVE', 2),
('AS20260407', 'Yasin', 'Acar', 'CPL', 6, 'INFANTRY', 'B+', '2001-03-23', 'Istanbul', '2024-03-03', 'KARTAL-62', 'SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Zeki Acar (Kardes)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260408', 'Anil', 'Avci', 'SGT', 6, 'CONVOY_ESCORT', 'B-', '2001-04-29', 'Adana', '2024-03-22', 'KARTAL-63', 'TOP_SECRET', '30mm ZMA Otomatik Top & UKSS', 'Ali Avci (Baba)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260409', 'Mehmet', 'Ince', 'PVT', 6, 'TANK_CREW', 'B+', '2001-06-05', 'Trabzon', '2024-04-10', 'KARTAL-64', 'CONFIDENTIAL', 'MPT-76 + Gece Gorus Nisangahi', 'Kerem Ince (Anne)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260410', 'Osman', 'Soyer', 'PVT', 6, 'INFANTRY', 'B-', '2001-07-12', 'Sakarya', '2024-04-29', 'KARTAL-65', 'CONFIDENTIAL', 'Leopard 2A4 120mm Topcu & Nişanci', 'Kadir Soyer (Es)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260411', 'Kaan', 'Kaya', 'CPL', 6, 'CONVOY_ESCORT', 'B+', '2001-08-18', 'Mersin', '2024-05-18', 'KARTAL-66', 'SECRET', 'Dogu Kis Sartlari Zirhli Surucu', 'Cihan Kaya (Kardes)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260412', 'Baris', 'Kilic', 'SGT', 6, 'TANK_CREW', 'B-', '2001-09-24', 'Ordu', '2024-06-06', 'KARTAL-67', 'SECRET', '30mm ZMA Otomatik Top & UKSS', 'Koray Kilic (Baba)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260413', 'Kadir', 'Cakir', 'PVT', 6, 'INFANTRY', 'B+', '2001-10-31', 'Diyarbakir', '2024-06-25', 'KARTAL-68', 'TOP_SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Soner Cakir (Anne)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260414', 'Mert', 'Gunes', 'PVT', 6, 'CONVOY_ESCORT', 'B-', '2001-12-07', 'Isparta', '2024-07-14', 'KARTAL-69', 'CONFIDENTIAL', 'Leopard 2A4 120mm Topcu & Nişanci', 'Adem Gunes (Es)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'DEPLOYED', 2),
('AS20260415', 'Doruk', 'Coskun', 'CPL', 6, 'TANK_CREW', 'B+', '2002-01-13', 'Istanbul', '2024-08-02', 'KARTAL-70', 'CONFIDENTIAL', 'Dogu Kis Sartlari Zirhli Surucu', 'Huseyin Coskun (Kardes)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2),
('AS20260416', 'Hakan', 'Ozer', 'SGT', 6, 'INFANTRY', 'B-', '2002-02-19', 'Adana', '2024-08-21', 'KARTAL-71', 'SECRET', '30mm ZMA Otomatik Top & UKSS', 'Alper Ozer (Baba)', 'Zirhli arac bakim ve saha onarim yetkinligine sahip.', 'ACTIVE', 2),
('AS20260417', 'Mahmut', 'Varol', 'PVT', 6, 'CONVOY_ESCORT', 'B+', '2002-03-28', 'Trabzon', '2024-09-09', 'KARTAL-72', 'SECRET', 'MPT-76 + Gece Gorus Nisangahi', 'Serkan Varol (Anne)', 'Yüksek irtifa ve soguk iklim gorevine tam hazir.', 'ACTIVE', 2),
('AS20260418', 'Sefa', 'Aydin', 'PVT', 6, 'TANK_CREW', 'B-', '2002-05-04', 'Sakarya', '2024-09-28', 'KARTAL-73', 'TOP_SECRET', 'Leopard 2A4 120mm Topcu & Nişanci', 'Doruk Aydin (Es)', 'Kis tatbikati ustun basari belgeli.', 'ACTIVE', 2),
('AS20260419', 'Tayfun', 'Simsek', 'CPL', 6, 'INFANTRY', 'B+', '2002-06-10', 'Mersin', '2024-10-17', 'KARTAL-74', 'CONFIDENTIAL', 'Dogu Kis Sartlari Zirhli Surucu', 'Levent Simsek (Kardes)', 'Konvoy koruma ve acil tahliye egitimi tamamlandi.', 'ACTIVE', 2),
('AS20260420', 'Yavuz', 'Bozkurt', 'SGT', 6, 'CONVOY_ESCORT', 'B-', '2002-07-17', 'Ordu', '2024-11-05', 'KARTAL-75', 'CONFIDENTIAL', '30mm ZMA Otomatik Top & UKSS', 'Taha Bozkurt (Baba)', 'Saha dayaniklilik testinden tam puan aldi.', 'ACTIVE', 2);

-- 4. TESISLER (2 Hangar + 2 Muhimmat Deposu)
INSERT INTO Depots (DepotCode, DepotName, DepotType, OperatingUnitID, ManagerID, Location, IsActive) VALUES
('HNG-AIR-01', 'Konya Hava Araclari Ana Hangari',     'HANGAR',           1, 2, 'Konya 3. Ana Jet Ussu',        TRUE),
('HNG-TNK-02', 'Ankara Zirhli & Tank Merkez Hangari', 'HANGAR',           1, 2, 'Ankara Etimesgut Zirhli Ussu', TRUE),
('AMM-DEP-01', 'Bati Merkez Muhimmat Deposu',         'AMMUNITION_DEPOT', 1, 3, 'Kirikkale Muhimmat Bolgesi',   TRUE),
('AMM-DEP-02', 'Dogu Taktik Muhimmat Deposu',         'AMMUNITION_DEPOT', 1, 3, 'Erzurum Lojistik Bolgesi',     TRUE);

-- 5. ENVANTER KALOGU (18 AIRCRAFT + 20 TANK + 10 AMMUNITION = 48 Model)
INSERT INTO Items (NSN, ModelCode, ItemName, Category, UnitOfIssue, UnitWeightKg, IsHazardous, ShelfLifeDays, ReorderLevel, Manufacturer, OriginCountry, CrewCapacity, MaxSpeedKmh, RangeKm, PrimaryArmament, ArmorOrAirframe, EngineSpec, RoleDescription, IsActive) VALUES
('1510011000001', 'KAAN-TFX', 'KAAN 5. Nesil Milli Muharip Ucak', 'AIRCRAFT', 'UNIT', 18500.00, FALSE, NULL, 2, 'TUSAS / TAI', 'Turkiye', 1, 2220, 2200, 'Dahili Silah Yuvasi: Gokdogan, Bozdogan, SOM-J', 'Radara Gorunmez Stealth Kompozit Govde', '2x F110-GE-129 Art Yakicili Turbofan', '5. nesil hava ustunlugu ve derin darbe savas ucagi.', TRUE),
('1510011000002', 'F16-V70', 'F-16C Viper Block 70 Savas Ucagi', 'AIRCRAFT', 'UNIT', 12000.00, FALSE, NULL, 4, 'Lockheed Martin', 'ABD', 1, 2414, 4220, 'M61A1 20mm Vulcan + AIM-120 AMRAAM + AIM-9X', 'Yuksek Manevra Alüminyum-Titanyum Govde', '1x F110-GE-129E Turbofan (131 kN)', 'Cok amacli taktik avci ve hava savunma ucagi.', TRUE),
('1510011000003', 'F16-D50', 'F-16D Block 50+ Cift Kisilik Savas Ucagi', 'AIRCRAFT', 'UNIT', 12450.00, FALSE, NULL, 3, 'TUSAS / LM', 'Turkiye', 2, 2400, 4100, 'M61A1 20mm + HARM Anti-Radyasyon + JDAM', 'CFT Konformal Yakit Tankli Taktik Govde', '1x F110-GE-129 Turbofan', 'SEAD elektronik harp ve iki pilotlu taarruz ucagi.', TRUE),
('1510011000004', 'F4E-2020', 'F-4E 2020 Terminator Avci Bombardi', 'AIRCRAFT', 'UNIT', 14200.00, FALSE, NULL, 2, 'McDonnell / IAI', 'ABD', 2, 2370, 2600, 'M61A1 20mm + SOM Seyir Fuzesi + Popeye', 'Agir Zirhli Cift Motorlu Supersonik Govde', '2x J79-GE-17A Turbojet', 'Agir yuk kapasiteli taktik bombardiman ve derin taarruz.', TRUE),
('1510011000005', 'TYPHOON-T4', 'Eurofighter Typhoon Tranche 4', 'AIRCRAFT', 'UNIT', 11000.00, FALSE, NULL, 2, 'Eurofighter GmbH', 'Avrupa', 1, 2495, 2900, 'Mauser BK-27 27mm + Meteor BVRAAM + IRIS-T', 'Kanard-Delta Karbon Fiber Kompozit', '2x Eurojet EJ200 Turbofan', 'Yuksek irtifa onleme ve hava ustunlugu savas ucagi.', TRUE),
('1510011000006', 'HURJET-01', 'HURJET Jet Egitim ve Hafif Taarruz', 'AIRCRAFT', 'UNIT', 6800.00, FALSE, NULL, 4, 'TUSAS / TAI', 'Turkiye', 2, 1715, 2222, 'Hafif Taarruz Podu + Gokdogan + HGK Gudumlu', 'Supersonik Hafif Kompozit Jet Govdesi', '1x F404-GE-102 Art Yakicili Turbofan', 'Hafif taarruz, yakin hava destegi ve jet harbe hazirlik.', TRUE),
('1510011000007', 'HURKUS-C', 'HURKUS-C Yakin Hava Destek Ucagi', 'AIRCRAFT', 'UNIT', 4200.00, FALSE, NULL, 4, 'TUSAS / TAI', 'Turkiye', 2, 574, 1478, '12.7mm Pod + UMTAS + Cirit + L-UMTAS', 'Kevlar Zirhli Kokpit & Turboprop Govde', '1x Pratt & Whitney PT6A-68T (1600 SHP)', 'Asimetrik harp ve dusuk maliyetli yakin hava destegi.', TRUE),
('1510011000008', 'A400M-ATLAS', 'A400M Atlas Stratejik Nakliye Ucagi', 'AIRCRAFT', 'UNIT', 76500.00, FALSE, NULL, 2, 'Airbus Defence', 'Avrupa', 3, 780, 8700, 'Oz Savunma Flare/Chaff & DIRCM Sistemi', 'Yuksek Kanatli Taktik-Stratejik Kargo Govde', '4x Europrop TP400-D6 Turboprop (44.000 SHP)', '37 ton agirlik, zirhli arac ve paraşutcu nakliye ucagi.', TRUE),
('1510011000009', 'C130-ERCIYES', 'C-130E Erciyes Taktik Nakliye Ucagi', 'AIRCRAFT', 'UNIT', 34400.00, FALSE, NULL, 2, 'Lockheed / TUSAS', 'ABD', 5, 592, 3800, 'Elektronik Karistirma & Flare Oz Savunma', 'Kisa Pist Inis Kabiliyetli Kargo Govde', '4x Allison T56-A-7 Turboprop', 'Toprak pistlere inebilen taktik birlik ve ikmal nakliyesi.', TRUE),
('1510011000010', 'KC135-TANKER', 'KC-135R Stratotanker Havadan Ikmal', 'AIRCRAFT', 'UNIT', 44600.00, FALSE, NULL, 1, 'Boeing', 'ABD', 3, 933, 5550, 'Boom & Drogue Havadan Yakit Ikmal Sistemi', 'Uzun Menzilli Tanker Govde (90 Ton Yakit)', '4x CFM56-2B1 Yuksek Bypass Turbofan', 'Savas ucaklari icin uzun menzilli havadan yakit ikmali.', TRUE),
('1510011000011', 'E7T-AWACS', 'E-7T Baris Kartali Havadan Erken Ihbar', 'AIRCRAFT', 'UNIT', 46600.00, FALSE, NULL, 1, 'Boeing / HAVELSAN', 'ABD', 10, 853, 6482, 'MESA 360 Derece AESA Hava/Deniz Gozetleme Radari', 'Sirt Ustu Sabit MESA Radarli Komuta Govde', '2x CFM56-7B27A Turbofan', 'Hava sahasi kontrolu, erken ihbar ve muharebe yonetimi.', TRUE),
('1520011000012', 'T129-ATAK', 'T129 ATAK Faz-2 Taarruz Helikopteri', 'AIRCRAFT', 'UNIT', 5000.00, FALSE, NULL, 4, 'TUSAS / TAI', 'Turkiye', 2, 281, 537, '20mm 3 Namlulu Top + 8x UMTAS + 16x Cirit', 'Tandem Zirhli Dar Siluet Helikopter Govdesi', '2x LHTEC CTS800-4A Turboşaft (2746 SHP)', 'Yuksek irtifa ve sicak iklim kesif/taarruz helikopteri.', TRUE),
('1520011000013', 'T929-ATAK2', 'T929 ATAK-II Agir Sinif Taarruz Helik.', 'AIRCRAFT', 'UNIT', 11500.00, FALSE, NULL, 2, 'TUSAS / TAI', 'Turkiye', 2, 318, 650, '30mm Top + 1500 kg Muhimmat (UMTAS, Cirit, Hava-Hava)', 'Balistik Zirhli 11 Ton Agir Taarruz Govdesi', '2x TV3-117VMA-SBM1V-01T (5000 SHP)', 'Agir taarruz, zirhli birlik avciligi ve yakin destek.', TRUE),
('1520011000014', 'T625-GOKBEY', 'T625 GOKBEY Genel Maksat Helikopteri', 'AIRCRAFT', 'UNIT', 6050.00, FALSE, NULL, 4, 'TUSAS / TAI', 'Turkiye', 2, 306, 948, 'Kapi Makineli Tufek + 12 Personel Kabini', 'Cift Motorlu Cok Amacli Kompozit Govde', '2x TEI TS1400 Turboşaft (2800 SHP)', 'Personel nakli, tibbi tahliye ve arama kurtarma.', TRUE),
('1520011000015', 'CH47-CHINOOK', 'CH-47F Chinook Agir Nakliye Helikopteri', 'AIRCRAFT', 'UNIT', 11200.00, FALSE, NULL, 3, 'Boeing Vertol', 'ABD', 3, 315, 741, '3x M134 Minigun / M240H Oz Savunma', 'Tandem Cift Rotorlu 10 Ton Agir Yuk Govde', '2x Honeywell T55-GA-714A (9466 SHP)', 'Agir topcu, muhimmat sandigi ve 55 asker hava nakli.', TRUE),
('1550011000016', 'TB2-SIHA', 'Bayraktar TB2 Taktik SIHA', 'AIRCRAFT', 'UNIT', 700.00, FALSE, NULL, 6, 'Baykar Savunma', 'Turkiye', 0, 222, 300, '4x MAM-L / MAM-C Lazer Gudumlu Akilli Muhimmat', 'Ters V Kuyruk Karbon Fiber Kompozit Govde', '1x Rotax 912iS / TEI PD170 (105 HP)', '27 saat havada kalisli taktik kesif ve nokta taarruz.', TRUE),
('1550011000017', 'AKINCI-TIHA', 'Bayraktar AKINCI TIHA Taarruz IHA', 'AIRCRAFT', 'UNIT', 5500.00, FALSE, NULL, 3, 'Baykar Savunma', 'Turkiye', 0, 361, 7500, '1500 kg Yuk: SOM Seyir, KGK, HGK, Gokdogan, MAM-T', 'Cift Motorlu Yuksek Irtifa (45.000 ft) Govde', '2x AI-450T / PT6A Turboprop (1500 HP)', 'Stratejik taarruz, AESA radar ve seyir fuzesi tasiyici.', TRUE),
('1550011000018', 'KIZILELMA', 'Bayraktar KIZILELMA Insansiz Savas Ucagi', 'AIRCRAFT', 'UNIT', 8500.00, FALSE, NULL, 2, 'Baykar Savunma', 'Turkiye', 0, 1100, 1850, 'Dahili Istasyon: Gokdogan, Bozdogan, TOLUN, SOM-J', 'Dusuk Radar Kesitli Kanard-Delta Jet Govde', '1x AI-322F Art Yakicili Turbofan', 'Insansiz jet muharebe ucagi, hava-hava ve derin darbe.', TRUE),
('2350012000001', 'ALTAY-T2', 'Altay T2 Ana Muharebe Tanki', 'TANK', 'UNIT', 65000.00, FALSE, NULL, 4, 'BMC Defense', 'Turkiye', 4, 65, 500, '120mm L/55 Yivsiz Top + 12.7mm SARP UKSS', 'Moduler Kompozit + ERA + AKKOR Aktif Koruma', '1500 HP BATU V12 Dizel Motor', 'Yeni nesil ana muharebe tanki, aktif koruma ve AESA.', TRUE),
('2350012000002', 'ALTAY-T1', 'Altay T1 Seri Uretim MBT', 'TANK', 'UNIT', 64000.00, FALSE, NULL, 3, 'BMC Defense', 'Turkiye', 4, 65, 480, '120mm L/55 Yivsiz Top + 7.62mm Es Eksenli', 'Roketsan Kompozit Zirh + AKKOR APS', '1500 HP DV27K V12 Dizel', 'Seri uretim ana muharebe tanki, yuksek atis gucu.', TRUE),
('2350012000003', 'LEO-2A4', 'Leopard 2A4 T1 Modernize MBT', 'TANK', 'UNIT', 57500.00, FALSE, NULL, 4, 'KMW / Roketsan', 'Almanya', 4, 68, 500, '120mm L/44 Rheinmetall + 2x MG3 7.62mm', 'T1 Era Reaktif Zirh + Kafes Zirh Paketi', '1500 HP MTU MB 873 Ka-501 V12 Dizel', 'Roketsan T1 zirh paketli modernize Leopard 2A4.', TRUE),
('2350012000004', 'LEO-2A7', 'Leopard 2A7+ Agir Muharebe Tanki', 'TANK', 'UNIT', 67500.00, FALSE, NULL, 2, 'KNDS / KMW', 'Almanya', 4, 70, 450, '120mm L/55A1 Programlanabilir + FLW 200 UKSS', '360 Derece Moduler Agir Kompozit + Mayin Zirh', '1500 HP MTU MB 873 + Yardimci Guc Unitesi', 'Meskun mahal ve agir cephe muharebesi ana tanki.', TRUE),
('2350012000005', 'M60T-SABRA', 'M60T Sabra Mk.III Modernize Tank', 'TANK', 'UNIT', 59000.00, FALSE, NULL, 3, 'MKE / ASELSAN', 'Turkiye', 4, 55, 450, '120mm MG253 Yivsiz Top + 12.7mm + 7.62mm', 'Moduler Pasif & Reaktif Zirh Paketi', '1000 HP MTU MT 881 Ka-501 Dizel', '120mm top ve dijital atis kontrollu agir tank.', TRUE),
('2350012000006', 'M60-FIRAT', 'M60TM Firat Modernize MBT', 'TANK', 'UNIT', 60500.00, FALSE, NULL, 3, 'ASELSAN', 'Turkiye', 4, 54, 440, '120mm Top + PULAT Aktif Koruma + SARP UKSS', 'PULAT APS + Tepedeki Lazer Uyari & Periskop', '1000 HP MTU Dizel + Renk Gece Gorus', 'PULAT aktif koruma ve 360 derece farkindalikli tank.', TRUE),
('2350012000007', 'M1A2-ABRAMS', 'M1A2 SEP v3 Abrams MBT', 'TANK', 'UNIT', 66800.00, FALSE, NULL, 2, 'General Dynamics', 'ABD', 4, 67, 426, '120mm M256 L/44 + CROWS-LP 12.7mm UKSS', 'Chobham + Seyreltilmis Uranyum Zirh + Trophy', '1500 HP Honeywell AGT1500 Gaz Turbini', 'Yuksek zirh korumali gaz turbinli ana muharebe tanki.', TRUE),
('2350012000008', 'K2-PANTHER', 'K2 Black Panther MBT', 'TANK', 'UNIT', 55000.00, FALSE, NULL, 2, 'Hyundai Rotem', 'G. Kore', 3, 70, 450, '120mm L/55 Otomatik Dolduruculu + 12.7mm', 'Kompozit + NERA + Hidropnomatik Suspansiyon', '1500 HP V12 Dizel (Otomatik Yukleyici)', 'Daglik arazi icin aktif suspansiyonlu 3 kisilik tank.', TRUE),
('2350012000009', 'CHALL-3', 'Challenger 3 Agir Zirhli MBT', 'TANK', 'UNIT', 66000.00, FALSE, NULL, 2, 'RBSL', 'Ingiltere', 4, 60, 500, '120mm L/55A1 Yivsiz Top + 7.62mm', 'Farnham / Epsom Moduler Zirh + Trophy APS', '1500 HP Perkins CV12-9A V12 Dizel', 'Agir zirhli dijital kuleli ana muharebe tanki.', TRUE),
('2350012000010', 'LECLERC-XLR', 'Leclerc XLR Ana Muharebe Tanki', 'TANK', 'UNIT', 57000.00, FALSE, NULL, 2, 'KNDS Nexter', 'Fransa', 3, 72, 550, '120mm CN120-26 L/52 Otomatik + 7.62mm UKSS', 'Scorpion Ag Merkezli Moduler Zirh', '1500 HP SACM V8X Hyperbar Dizel', 'Yuksek suratli otomatik dolduruculu muharebe tanki.', TRUE),
('2350012000011', 'MERKAVA-4M', 'Merkava Mk.4M Ana Muharebe Tanki', 'TANK', 'UNIT', 65000.00, FALSE, NULL, 2, 'MANTAK', 'Israil', 4, 64, 500, '120mm MG253 + 60mm Dahili Havan + 12.7mm', 'On Motor Yerlesimi + Trophy Aktif Koruma', '1500 HP GD883 V12 Dizel', 'Yuksek murettebat korumali ve arka kapili agir tank.', TRUE),
('2350012000012', 'TULPAR-105', 'Tulpar 105mm Hafif Tank', 'TANK', 'UNIT', 32000.00, FALSE, NULL, 4, 'Otokar', 'Turkiye', 3, 70, 600, '105mm Yuksek Basincli Yivli Top + 7.62mm', 'STANAG 4569 Seviye 5 Moduler Zirh', '810 HP Scania V8 Turbo Dizel', 'Yuksek hareket kabiliyetli hafif tank ve ates destegi.', TRUE),
('2350012000013', 'KAPLAN-MT', 'Kaplan MT Orta Sinif Tank', 'TANK', 'UNIT', 30000.00, FALSE, NULL, 4, 'FNSS / PT Pindad', 'Turkiye', 3, 70, 450, '105mm Cockerill Otomatik Top + 7.62mm', 'Balistik & Mayin Korumali Moduler Govde', '711 HP Caterpillar C13 Dizel', 'Zorlu arazi ve kopru sinirli bolgeler icin orta tank.', TRUE),
('2350012000014', 'PARS-8X8', 'PARS III 8x8 Zirhli Muharebe Araci', 'TANK', 'UNIT', 28000.00, FALSE, NULL, 6, 'FNSS', 'Turkiye', 3, 100, 800, 'SABER 25mm/30mm Otomatik Top + OMTAS Fuze', 'Amfibik & Mayina Dayanikli 8x8 Govde', '600 HP Dizel + Tum Tekerlerden Yonlendirme', 'Tekerlekli yuksek suratli zirhli muharebe araci.', TRUE),
('2350012000015', 'PARS-6X6', 'PARS Izci 6x6 Taktik Kesif Araci', 'TANK', 'UNIT', 24000.00, FALSE, NULL, 5, 'FNSS', 'Turkiye', 3, 100, 800, '12.7mm / 25mm UKSS + Kesif Radar & EO Diregi', 'Genis Gorus Acili Balistik Camli Kesif Govde', '523 HP Dizel 6x6', 'Ozel maksatli taktik kesif ve gozetleme araci.', TRUE),
('2350012000016', 'ARMA-8X8', 'Arma 8x8 Kornet-E Zirhli Tasiyici', 'TANK', 'UNIT', 26000.00, FALSE, NULL, 5, 'Otokar', 'Turkiye', 3, 105, 700, 'MIZRAK-30 30mm Top + 2x OMTAS Tanksavar', 'Monokok Yuksek Mayin & Balistik Koruma', '600 HP Turbo Dizel 8x8 Amfibik', 'Mekanize piyade tasima ve tanksavar muharebe araci.', TRUE),
('2350012000017', 'ZMA-15', 'ZMA-15 Modernize Paletli Zirhli', 'TANK', 'UNIT', 15500.00, FALSE, NULL, 6, 'FNSS / ASELSAN', 'Turkiye', 3, 65, 490, 'NEFER 25mm Insansiz Kule + Lazer Uyari', 'Aluminyum + Ek Celik Zirh + Yakin Cevre Kamera', '400 HP Detroit Diesel V6', 'NEFER kuleli modernize paletli mekanize piyade araci.', TRUE),
('2350012000018', 'KIRPI-II', 'Kirpi II 4x4 MRAP Zirhli Arac', 'TANK', 'UNIT', 19500.00, FALSE, NULL, 8, 'BMC Defense', 'Turkiye', 2, 100, 800, '12.7mm SARP Uzaktan Komutali Silah Sistemi', 'V-Tipi Monokok Mayin & EYP Korumali Govde', '375 HP Cummins Dizel + Bagimsiz Suspansiyon', '13 personel kapasiteli mayina dayanikli konvoy araci.', TRUE),
('2350012000019', 'EJDER-4X4', 'Ejder Yalcin 4x4 Taktik Zirhli', 'TANK', 'UNIT', 14000.00, FALSE, NULL, 8, 'Nurol Makina', 'Turkiye', 2, 120, 700, '12.7mm / 40mm Bomba Atar UKSS', 'Yuksek Mobilite & V-Govde Balistik Koruma', '375 HP Cummins Turbo Dizel', 'Hizli mudahale, konvoy eskortu ve komuta kontrol.', TRUE),
('2350012000020', 'FIRTINA-II', 'T-155 Firtina II Kundagi Motorlu Obus', 'TANK', 'UNIT', 47000.00, FALSE, NULL, 3, 'ASFAT / BMC', 'Turkiye', 4, 66, 480, '155mm L/52 Obus (40 km Menzil) + 12.7mm SARP', 'Zirhli Kaynakli Celik Kule + Tam Otomatik Yuk.', '1000 HP MTU-881 Ka-500 Dizel', 'Yeni nesil tam otomatik yukleyicili agir kundaği obus.', TRUE),
('1305013000001', 'AMMO-556', '5.56mm NATO Piyade Muhimmat Sandigi', 'AMMUNITION', 'CRATE', 24.50, TRUE, 1825, 40, 'MKE', 'Turkiye', 0, NULL, NULL, '5.56x45mm SS109 Celik Cekirdek (1000 Fisek)', 'Su Gecirmez NATO Standart Celik Sandik', NULL, 'Standart piyade tufekleri icin temel muhimmat.', TRUE),
('1305013000002', 'AMMO-762', '7.62mm NATO MPT-76 Muhimmat Sandigi', 'AMMUNITION', 'CRATE', 28.00, TRUE, 1825, 35, 'MKE', 'Turkiye', 0, NULL, NULL, '7.62x51mm M80 Tam Metal Gomlek (800 Fisek)', 'Hava Almaz Muhimmat Sandigi', NULL, 'MPT-76 ve PMT-76 makineli tufek muhimmati.', TRUE),
('1315013000003', 'AMMO-120AP', '120mm APFSDS Tank Sabot Mermisi Sandigi', 'AMMUNITION', 'CRATE', 82.00, TRUE, 2190, 25, 'MKE', 'Turkiye', 0, NULL, NULL, '120mm Tungsten Zirh Delici Sabot (4 Atim)', 'Darbe Emici NATO 120mm Muhimmat Sandigi', NULL, 'Altay, Leopard 2 ve M60T icin zirh delici sabot.', TRUE),
('1315013000004', 'AMMO-120HE', '120mm HE-T Tahrip Tank Mermisi Sandigi', 'AMMUNITION', 'CRATE', 78.00, TRUE, 2190, 20, 'MKE', 'Turkiye', 0, NULL, NULL, '120mm Cok Amacli Yuksek Infilakli (4 Atim)', 'Korumali NATO Tank Muhimmat Kutusu', NULL, 'Tahkimat ve piyade hedeflerine karsi tank mermisi.', TRUE),
('1320013000005', 'AMMO-155HE', '155mm Obus MOD-274 Topcu Muhimmati', 'AMMUNITION', 'CRATE', 190.00, TRUE, 1825, 20, 'MKE', 'Turkiye', 0, NULL, NULL, '155mm Uzun Menzilli Base-Bleed (4 Mermi)', 'Paletli Agir Topcu Muhimmat Paketi', NULL, 'T-155 Firtina II icin 40 km menzilli topcu mermisi.', TRUE),
('1410013000006', 'AMMO-AIM9X', 'AIM-9X Sidewinder Hava-Hava Fuzesi', 'AMMUNITION', 'PACK', 94.50, TRUE, 2555, 8, 'Raytheon', 'ABD', 0, NULL, NULL, 'Kizilotesi Arayici Baslikli Kisa Menzil Fuze', 'Iklim Kontrollu Taktik Fuze Konteyneri', NULL, 'F-16 ve KAAN icin yuksek manevrali hava-hava fuzesi.', TRUE),
('1410013000007', 'AMMO-GOKDG', 'GOKDOGAN Gorus Otesi Hava-Hava Fuzesi', 'AMMUNITION', 'PACK', 180.00, TRUE, 2555, 8, 'TUBITAK', 'Turkiye', 0, NULL, NULL, 'Aktif Radar Arayicili BVRAAM (65+ km)', 'Basinc Kontrollu Milli Fuze Konteyneri', NULL, 'KAAN, F-16 ve Kizilelma icin milli BVRAAM fuzesi.', TRUE),
('1427013000008', 'AMMO-OMTAS', 'OMTAS Orta Menzilli Tanksavar Fuzesi', 'AMMUNITION', 'PACK', 54.00, TRUE, 2190, 14, 'Roketsan', 'Turkiye', 0, NULL, NULL, 'Tandem Zirh Delici IIR Gudumlu (4 km)', 'Tup Icinde Atisa Hazir Fuze Paketi', NULL, 'Zirhli araclar ve piyade timleri icin tanksavar.', TRUE),
('1305013000009', 'AMMO-30MM', '30mm ZMA Otomatik Top Muhimmat Seridi', 'AMMUNITION', 'CRATE', 38.00, TRUE, 1825, 30, 'MKE', 'Turkiye', 0, NULL, NULL, '30x173mm APDS-T & HEI-T Karma Serit', 'Agir Hizmet Metal Muhimmat Sandigi', NULL, 'PARS, Arma ve ATAK-II otomatik top muhimmati.', TRUE),
('1325013000010', 'AMMO-MAML', 'MAM-L SIHA Akilli Muhimmat Paketi', 'AMMUNITION', 'PACK', 44.00, TRUE, 1825, 18, 'Roketsan', 'Turkiye', 0, NULL, NULL, 'Yari Aktif Lazer Gudumlu Termobarik/Tandem', 'Ikili SIHA Akilli Muhimmat Tasima Sandigi', NULL, 'Bayraktar TB2 ve Akinci icin yuksek hassasiyetli bomba.', TRUE);

-- 6. HANGAR VE MUHIMMAT DEPOSU STOKLARI
INSERT INTO Stocks (DepotID, ItemID, LotNumber, ReceivedQuantity, QuantityOnHand, ReceivedDate, ReceivedByID, ExpiryDate, IsQuarantined) VALUES
(1, 1, 'HNG-KAAN-TFX-01', 6, 6, '2026-09-15', 2, NULL, FALSE),
(1, 2, 'HNG-F16-V70-01', 16, 16, '2026-09-15', 2, NULL, FALSE),
(1, 3, 'HNG-F16-D50-01', 8, 8, '2026-09-15', 2, NULL, FALSE),
(1, 4, 'HNG-F4E-2020-01', 6, 6, '2026-09-15', 2, NULL, FALSE),
(1, 5, 'HNG-TYPHOON-T4-01', 6, 6, '2026-09-15', 2, NULL, FALSE),
(1, 6, 'HNG-HURJET-01-01', 10, 10, '2026-09-15', 2, NULL, FALSE),
(1, 7, 'HNG-HURKUS-C-01', 12, 12, '2026-09-15', 2, NULL, FALSE),
(1, 8, 'HNG-A400M-ATLAS-01', 8, 8, '2026-09-15', 2, NULL, FALSE),
(1, 9, 'HNG-C130-ERCIYES-01', 10, 10, '2026-09-15', 2, NULL, FALSE),
(1, 10, 'HNG-KC135-TANKER-01', 4, 4, '2026-09-15', 2, NULL, FALSE),
(1, 11, 'HNG-E7T-AWACS-01', 4, 4, '2026-09-15', 2, NULL, FALSE),
(1, 12, 'HNG-T129-ATAK-01', 14, 14, '2026-09-15', 2, NULL, FALSE),
(1, 13, 'HNG-T929-ATAK2-01', 6, 6, '2026-09-15', 2, NULL, FALSE),
(1, 14, 'HNG-T625-GOKBEY-01', 12, 12, '2026-09-15', 2, NULL, FALSE),
(1, 15, 'HNG-CH47-CHINOOK-01', 8, 8, '2026-09-15', 2, NULL, FALSE),
(1, 16, 'HNG-TB2-SIHA-01', 24, 24, '2026-09-15', 2, NULL, FALSE),
(1, 17, 'HNG-AKINCI-TIHA-01', 12, 12, '2026-09-15', 2, NULL, FALSE),
(1, 18, 'HNG-KIZILELMA-01', 6, 6, '2026-09-15', 2, NULL, FALSE),
(1, 12, 'HNG-T129-BAKIM', 2, 2, '2026-08-10', 2, NULL, TRUE),
(1, 2,  'HNG-F16-BAKIM',  2, 2, '2026-08-20', 2, NULL, TRUE),
(2, 19, 'HNG-ALTAY-T2-01', 18, 18, '2026-09-20', 2, NULL, FALSE),
(2, 20, 'HNG-ALTAY-T1-01', 14, 14, '2026-09-20', 2, NULL, FALSE),
(2, 21, 'HNG-LEO-2A4-01', 22, 22, '2026-09-20', 2, NULL, FALSE),
(2, 22, 'HNG-LEO-2A7-01', 10, 10, '2026-09-20', 2, NULL, FALSE),
(2, 23, 'HNG-M60T-SABRA-01', 16, 16, '2026-09-20', 2, NULL, FALSE),
(2, 24, 'HNG-M60-FIRAT-01', 14, 14, '2026-09-20', 2, NULL, FALSE),
(2, 25, 'HNG-M1A2-ABRAMS-01', 10, 10, '2026-09-20', 2, NULL, FALSE),
(2, 26, 'HNG-K2-PANTHER-01', 12, 12, '2026-09-20', 2, NULL, FALSE),
(2, 27, 'HNG-CHALL-3-01', 8, 8, '2026-09-20', 2, NULL, FALSE),
(2, 28, 'HNG-LECLERC-XLR-01', 10, 10, '2026-09-20', 2, NULL, FALSE),
(2, 29, 'HNG-MERKAVA-4M-01', 8, 8, '2026-09-20', 2, NULL, FALSE),
(2, 30, 'HNG-TULPAR-105-01', 14, 14, '2026-09-20', 2, NULL, FALSE),
(2, 31, 'HNG-KAPLAN-MT-01', 16, 16, '2026-09-20', 2, NULL, FALSE),
(2, 32, 'HNG-PARS-8X8-01', 24, 24, '2026-09-20', 2, NULL, FALSE),
(2, 33, 'HNG-PARS-6X6-01', 18, 18, '2026-09-20', 2, NULL, FALSE),
(2, 34, 'HNG-ARMA-8X8-01', 20, 20, '2026-09-20', 2, NULL, FALSE),
(2, 35, 'HNG-ZMA-15-01', 26, 26, '2026-09-20', 2, NULL, FALSE),
(2, 36, 'HNG-KIRPI-II-01', 32, 32, '2026-09-20', 2, NULL, FALSE),
(2, 37, 'HNG-EJDER-4X4-01', 28, 28, '2026-09-20', 2, NULL, FALSE),
(2, 38, 'HNG-FIRTINA-II-01', 16, 16, '2026-09-20', 2, NULL, FALSE),
(2, 19, 'HNG-ALTAY-BAKIM', 2, 2, '2026-08-15', 2, NULL, TRUE),
(2, 21, 'HNG-LEO2-BAKIM',  2, 2, '2026-08-25', 2, NULL, TRUE),
(3, 39, 'LOT-556-2026A', 120, 120, '2026-09-15', 3, '2027-04-01', FALSE),
(3, 39, 'LOT-556-2026B', 180, 180, '2026-11-01', 3, '2028-11-01', FALSE),
(3, 39, 'LOT-556-QUAR', 30, 30, '2026-08-01', 3, '2027-02-01', TRUE),
(3, 40, 'LOT-762-2026A', 140, 140, '2026-10-01', 3, '2028-05-01', FALSE),
(3, 41, 'LOT-120AP-26A', 70, 70, '2026-09-25', 3, '2028-04-15', FALSE),
(3, 42, 'LOT-120HE-26A', 65, 65, '2026-10-05', 3, '2028-08-10', FALSE),
(3, 43, 'LOT-155HE-26A', 55, 55, '2026-10-10', 3, '2028-06-15', FALSE),
(3, 44, 'LOT-AIM9X-26A', 28, 28, '2026-10-05', 3, '2029-10-05', FALSE),
(3, 45, 'LOT-GOKDG-26A', 24, 24, '2026-10-12', 3, '2029-11-12', FALSE),
(3, 46, 'LOT-OMTAS-26A', 40, 40, '2026-10-15', 3, '2029-04-15', FALSE),
(3, 47, 'LOT-30MM-26A', 90, 90, '2026-10-18', 3, '2028-10-18', FALSE),
(3, 48, 'LOT-MAML-26A', 60, 60, '2026-11-02', 3, '2028-11-02', FALSE),
(4, 39, 'LOT-556-DOGUA', 95, 95, '2026-10-20', 3, '2028-05-20', FALSE),
(4, 41, 'LOT-120AP-DOGU', 60, 60, '2026-10-25', 3, '2029-03-25', FALSE),
(4, 43, 'LOT-155HE-DOGU', 45, 45, '2026-10-28', 3, '2029-01-28', FALSE),
(4, 46, 'LOT-OMTAS-DOGU', 32, 32, '2026-11-05', 3, '2029-11-05', FALSE),
(4, 48, 'LOT-MAML-DOGU', 40, 40, '2026-11-10', 3, '2028-12-10', FALSE);

-- 7. 4 ROL ICIN ZENGIN ORNEK TEDARIK TALEPLERI (SupplyTickets) VE KONVOY SEVKIYATLARI

-- TICKET 1: APPROVED (Dispatcher 4'e atanmis — Dagitim Listesinde hemen gonderilmeye hazir!)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0001', 2, 6, 48, 'URGENT', '2026-12-20', '1. Mekanize Piyade Tugayi kis tatbikati: Kirpi II, PARS III ve 5.56mm muhimmat konvoyu');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (1, 36, 4), (1, 32, 2), (1, 39, 30);
UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = DATE_SUB(NOW(), INTERVAL 5 HOUR) WHERE TicketID = 1;
CALL sp_approve_ticket(1, 1, 4);

-- TICKET 2: APPROVED (Dispatcher 5'e atanmis — Dagitim Listesinde hemen gonderilmeye hazir!)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0002', 4, 8, 30, 'PRIORITY', '2026-12-21', '3. Ana Jet Ussu: Bayraktar Akinci TIHA, F-16C Viper ve Gokdogan fuze ikmali');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (2, 17, 2), (2, 2, 2), (2, 45, 6);
UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = DATE_SUB(NOW(), INTERVAL 4 HOUR) WHERE TicketID = 2;
CALL sp_approve_ticket(2, 1, 5);

-- TICKET 3: PENDING (SYS_GENERAL onayini bekliyor — ACIL / EMERGENCY Tank & Sabot)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0003', 3, 7, 40, 'EMERGENCY', '2026-12-16', '2. Zirhli Tank Taburu acil Altay T2, K2 Black Panther ve 120mm sabot muhimmat talebi');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (3, 19, 3), (3, 26, 2), (3, 41, 20), (3, 46, 8);
UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = DATE_SUB(NOW(), INTERVAL 3 HOUR) WHERE TicketID = 3;

-- TICKET 4: PENDING (SYS_GENERAL onayini bekliyor — Hava Ussu KAAN + Kizilelma + AIM-9X)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0004', 4, 8, 28, 'URGENT', '2026-12-19', '3. Ana Jet Ussu hava savunma devriyesi: KAAN, Kizilelma, AIM-9X ve MAM-L paketi');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (4, 1, 2), (4, 18, 2), (4, 44, 6), (4, 48, 12);
UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = DATE_SUB(NOW(), INTERVAL 2 HOUR) WHERE TicketID = 4;

-- TICKET 5: PENDING (SYS_GENERAL onayini bekliyor — Topcu Alayi Firtina II + 155mm)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0005', 5, 9, 35, 'PRIORITY', '2026-12-23', '4. Agir Topcu Alayi atis egitimi: T-155 Firtina II obus ve 155mm topcu muhimmati');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (5, 38, 2), (5, 43, 18);
UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = DATE_SUB(NOW(), INTERVAL 1 HOUR) WHERE TicketID = 5;

-- TICKET 6: IN_TRANSIT (Onaylanmis, sevk edilmis, yolda konvoylar)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0006', 6, 10, 64, 'EMERGENCY', '2026-12-17', '5. Dogu Zirhli Tugayi Leopard 2A4 T1 ve 120mm tank muhimmati ikmal konvoyu');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (6, 21, 3), (6, 41, 24);
UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = DATE_SUB(NOW(), INTERVAL 12 HOUR) WHERE TicketID = 6;
CALL sp_approve_ticket(6, 1, 4);

INSERT INTO Dispatches (DispatchNumber, TicketID, OriginDepotID, DispatcherID, ConvoyCode, AssignedSoldiers, PlannedDeparture, ExpectedArrival)
VALUES ('DSP-2026-0001', 6, 2, 4, 'CNV-DOGU-01', 38, DATE_SUB(NOW(), INTERVAL 4 HOUR), DATE_ADD(NOW(), INTERVAL 5 HOUR));
UPDATE Allocations SET DispatchID = 1 WHERE TicketID = 6 AND DepotID = 2 AND ReleasedAt IS NULL;
UPDATE Dispatches SET Status = 'DISPATCHED', DispatchedAt = DATE_SUB(NOW(), INTERVAL 3 HOUR) WHERE DispatchID = 1;
UPDATE Dispatches SET Status = 'IN_TRANSIT' WHERE DispatchID = 1;

INSERT INTO Dispatches (DispatchNumber, TicketID, OriginDepotID, DispatcherID, ConvoyCode, AssignedSoldiers, PlannedDeparture, ExpectedArrival)
VALUES ('DSP-2026-0002', 6, 3, 4, 'CNV-DOGU-02', 26, DATE_SUB(NOW(), INTERVAL 4 HOUR), DATE_ADD(NOW(), INTERVAL 4 HOUR));
UPDATE Allocations SET DispatchID = 2 WHERE TicketID = 6 AND DepotID = 3 AND ReleasedAt IS NULL;
UPDATE Dispatches SET Status = 'DISPATCHED', DispatchedAt = DATE_SUB(NOW(), INTERVAL 3 HOUR) WHERE DispatchID = 2;
UPDATE Dispatches SET Status = 'IN_TRANSIT' WHERE DispatchID = 2;

-- TICKET 7: DISPATCHED (1. Piyade Tugayina cikis yapilmis, Commander teslimat onaylayabilir)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0007', 2, 6, 36, 'URGENT', '2026-12-18', '1. Mekanize Piyade Tugayi Ejder Yalcin ve 7.62mm MPT-76 muhimmat sevkiyati');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (7, 37, 3), (7, 40, 25);
UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = DATE_SUB(NOW(), INTERVAL 9 HOUR) WHERE TicketID = 7;
CALL sp_approve_ticket(7, 1, 4);

INSERT INTO Dispatches (DispatchNumber, TicketID, OriginDepotID, DispatcherID, ConvoyCode, AssignedSoldiers, PlannedDeparture, ExpectedArrival)
VALUES ('DSP-2026-0003', 7, 2, 4, 'CNV-IST-01', 20, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_ADD(NOW(), INTERVAL 3 HOUR));
UPDATE Allocations SET DispatchID = 3 WHERE TicketID = 7 AND DepotID = 2 AND ReleasedAt IS NULL;
UPDATE Dispatches SET Status = 'DISPATCHED', DispatchedAt = DATE_SUB(NOW(), INTERVAL 1 HOUR) WHERE DispatchID = 3;

INSERT INTO Dispatches (DispatchNumber, TicketID, OriginDepotID, DispatcherID, ConvoyCode, AssignedSoldiers, PlannedDeparture, ExpectedArrival)
VALUES ('DSP-2026-0004', 7, 3, 4, 'CNV-IST-02', 16, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_ADD(NOW(), INTERVAL 3 HOUR));
UPDATE Allocations SET DispatchID = 4 WHERE TicketID = 7 AND DepotID = 3 AND ReleasedAt IS NULL;
UPDATE Dispatches SET Status = 'DISPATCHED', DispatchedAt = DATE_SUB(NOW(), INTERVAL 1 HOUR) WHERE DispatchID = 4;

-- TICKET 8: DELIVERED (Tamamlanmis hava ussu teslimati)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0008', 4, 8, 28, 'PRIORITY', '2026-12-15', 'Konya Hava Ussu T129 ATAK Faz-2 ve MAM-L akilli muhimmat teslimati');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (8, 12, 2), (8, 48, 10);
UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = DATE_SUB(NOW(), INTERVAL 24 HOUR) WHERE TicketID = 8;
CALL sp_approve_ticket(8, 1, 5);

INSERT INTO Dispatches (DispatchNumber, TicketID, OriginDepotID, DispatcherID, ConvoyCode, AssignedSoldiers, PlannedDeparture, ExpectedArrival)
VALUES ('DSP-2026-0005', 8, 1, 5, 'CNV-HAVA-01', 16, DATE_SUB(NOW(), INTERVAL 18 HOUR), DATE_SUB(NOW(), INTERVAL 12 HOUR));
UPDATE Allocations SET DispatchID = 5 WHERE TicketID = 8 AND DepotID = 1 AND ReleasedAt IS NULL;
UPDATE Dispatches SET Status = 'DISPATCHED', DispatchedAt = DATE_SUB(NOW(), INTERVAL 17 HOUR) WHERE DispatchID = 5;
UPDATE Dispatches SET Status = 'DELIVERED', DeliveredAt = DATE_SUB(NOW(), INTERVAL 13 HOUR), ReceivedByID = 8 WHERE DispatchID = 5;

INSERT INTO Dispatches (DispatchNumber, TicketID, OriginDepotID, DispatcherID, ConvoyCode, AssignedSoldiers, PlannedDeparture, ExpectedArrival)
VALUES ('DSP-2026-0006', 8, 3, 5, 'CNV-HAVA-02', 12, DATE_SUB(NOW(), INTERVAL 18 HOUR), DATE_SUB(NOW(), INTERVAL 11 HOUR));
UPDATE Allocations SET DispatchID = 6 WHERE TicketID = 8 AND DepotID = 3 AND ReleasedAt IS NULL;
UPDATE Dispatches SET Status = 'DISPATCHED', DispatchedAt = DATE_SUB(NOW(), INTERVAL 16 HOUR) WHERE DispatchID = 6;
UPDATE Dispatches SET Status = 'DELIVERED', DeliveredAt = DATE_SUB(NOW(), INTERVAL 12 HOUR), ReceivedByID = 8 WHERE DispatchID = 6;

-- TICKET 9: DRAFT (1. Mekanize Piyade Komutani icin hazir taslak)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0009', 2, 6, 22, 'ROUTINE', '2026-12-28', '1. Mekanize Piyade Tugayi ZMA-15 ve 30mm otomatik top muhimmati taslak talebi');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (9, 35, 2), (9, 47, 15);

-- TICKET 10: REJECTED (Gerekceli reddedilmis talep ornegi)
INSERT INTO SupplyTickets (TicketNumber, RequestingUnitID, CommanderID, SoldierCount, Priority, RequiredByDate, Justification)
VALUES ('TCK-2026-0010', 5, 9, 18, 'ROUTINE', '2026-12-30', '4. Topcu Alayi ek 155mm rezerv talebi');
INSERT INTO TicketItems (TicketID, ItemID, QuantityRequested) VALUES (10, 43, 12);
UPDATE SupplyTickets SET Status = 'PENDING', SubmittedAt = DATE_SUB(NOW(), INTERVAL 30 HOUR) WHERE TicketID = 10;
UPDATE SupplyTickets
   SET Status = 'REJECTED',
       ApprovedByID = 1,
       DecidedAt = DATE_SUB(NOW(), INTERVAL 25 HOUR),
       RejectionReason = '155mm rezerv dagilimi gelecek donem harekat planina kaydirildi.'
 WHERE TicketID = 10;

-- 8. BELGE NUMARA SAYACLARI (DocumentSequences)
INSERT INTO DocumentSequences (DocType, SeqYear, LastNumber)
SELECT 'TCK', 2026, COALESCE(MAX(CAST(SUBSTRING_INDEX(TicketNumber, '-', -1) AS UNSIGNED)), 0)
  FROM SupplyTickets WHERE TicketNumber LIKE 'TCK-2026-%';
INSERT INTO DocumentSequences (DocType, SeqYear, LastNumber)
SELECT 'DSP', 2026, COALESCE(MAX(CAST(SUBSTRING_INDEX(DispatchNumber, '-', -1) AS UNSIGNED)), 0)
  FROM Dispatches WHERE DispatchNumber LIKE 'DSP-2026-%';
