-- ============================================
-- MSSQL Test Sorguları
-- Auto Repair Workshop Management System
-- ============================================

-- ============================================
-- ÖNEMLİ: ÖNCE DOĞRU VERİTABANINI SEÇİN!
-- ============================================
-- SSMS'de üst kısımdaki dropdown'dan "OtoServisDB" veritabanını seçin
-- VEYA aşağıdaki komutu çalıştırın:

USE OtoServisDB;
GO

-- ============================================
-- VERİTABANI VE TABLO KONTROLÜ
-- ============================================

-- Mevcut veritabanını göster
SELECT DB_NAME() AS CurrentDatabase;

-- Tüm veritabanlarını listele
SELECT name FROM sys.databases;

-- Mevcut veritabanındaki tüm tabloları listele
SELECT 
    TABLE_SCHEMA,
    TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;

-- User tablosunun var olup olmadığını kontrol et
IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'User')
    SELECT 'User tablosu mevcut' AS Status;
ELSE
    SELECT 'User tablosu bulunamadı!' AS Status;

-- Tüm tabloları ve satır sayılarını göster
SELECT 
    t.name AS TableName,
    p.rows AS RowCount
FROM sys.tables t
INNER JOIN sys.partitions p ON t.object_id = p.object_id
WHERE p.index_id IN (0, 1)
ORDER BY t.name;

-- ============================================
-- 1. USER TABLOSU
-- ============================================

-- Tüm kullanıcıları listele
SELECT * FROM [User];

-- Belirli bir kullanıcıyı bul
SELECT * FROM [User] WHERE email = 'test@example.com';

-- Müşteri rolündeki kullanıcıları listele
SELECT * FROM [User] WHERE role = 'CUSTOMER';

-- Usta rolündeki kullanıcıları listele
SELECT * FROM [User] WHERE role = 'MECHANIC';

-- Kullanıcı sayısı
SELECT COUNT(*) AS TotalUsers FROM [User];

-- Rol bazında kullanıcı sayıları
SELECT role, COUNT(*) AS Count FROM [User] GROUP BY role;


-- ============================================
-- 2. CUSTOMER TABLOSU
-- ============================================

-- Tüm müşterileri listele
SELECT * FROM Customer;

-- Müşteri bilgilerini user bilgileriyle birlikte getir
SELECT 
    c.id,
    c.firstName,
    c.lastName,
    c.phone,
    u.email,
    u.role
FROM Customer c
INNER JOIN [User] u ON c.userId = u.id;

-- Belirli bir müşteriyi bul
SELECT * FROM Customer WHERE id = 'customer-id-here';

-- Telefon numarası olan müşteriler
SELECT * FROM Customer WHERE phone IS NOT NULL;


-- ============================================
-- 3. MECHANIC TABLOSU
-- ============================================

-- Tüm ustaları listele
SELECT * FROM Mechanic;

-- Usta bilgilerini user bilgileriyle birlikte getir
SELECT 
    m.id,
    m.firstName,
    m.lastName,
    m.specialty,
    u.email
FROM Mechanic m
INNER JOIN [User] u ON m.userId = u.id;

-- Belirli bir usta bul
SELECT * FROM Mechanic WHERE id = 'mechanic-id-here';

-- Uzmanlık alanına göre ustalar
SELECT * FROM Mechanic WHERE specialty = 'Motor';


-- ============================================
-- 4. BRAND TABLOSU
-- ============================================

-- Tüm markaları listele
SELECT * FROM Brand ORDER BY name;

-- Marka sayısı
SELECT COUNT(*) AS TotalBrands FROM Brand;

-- En çok kullanılan markalar (araç sayısına göre)
SELECT 
    b.name,
    COUNT(v.id) AS VehicleCount
FROM Brand b
LEFT JOIN Vehicle v ON b.id = v.brandId
GROUP BY b.id, b.name
ORDER BY VehicleCount DESC;


-- ============================================
-- 5. VEHICLE TABLOSU
-- ============================================

-- Tüm araçları listele
SELECT * FROM Vehicle;

-- Araç bilgilerini marka ve müşteri bilgileriyle birlikte getir
SELECT 
    v.id,
    v.plateNo,
    v.model,
    v.year,
    b.name AS BrandName,
    c.firstName + ' ' + c.lastName AS CustomerName,
    u.email AS CustomerEmail
FROM Vehicle v
LEFT JOIN Brand b ON v.brandId = b.id
INNER JOIN Customer c ON v.customerId = c.id
INNER JOIN [User] u ON c.userId = u.id;

-- Belirli bir plakaya sahip araç
SELECT * FROM Vehicle WHERE plateNo = '34 ABC 123';

-- Markası olmayan araçlar
SELECT * FROM Vehicle WHERE brandId IS NULL;

-- Modeli olmayan araçlar
SELECT * FROM Vehicle WHERE model IS NULL;

-- Müşteriye göre araç sayısı
SELECT 
    c.firstName + ' ' + c.lastName AS CustomerName,
    COUNT(v.id) AS VehicleCount
FROM Customer c
LEFT JOIN Vehicle v ON c.id = v.customerId
GROUP BY c.id, c.firstName, c.lastName
ORDER BY VehicleCount DESC;


-- ============================================
-- 6. SERVICETYPE TABLOSU
-- ============================================

-- Tüm servis türlerini listele
SELECT * FROM ServiceType ORDER BY name;

-- Servis türü sayısı
SELECT COUNT(*) AS TotalServiceTypes FROM ServiceType;

-- En çok kullanılan servis türleri
SELECT 
    st.name,
    COUNT(sr.id) AS RecordCount
FROM ServiceType st
LEFT JOIN ServiceRecord sr ON st.id = sr.serviceTypeId
GROUP BY st.id, st.name
ORDER BY RecordCount DESC;


-- ============================================
-- 7. SERVICERECORD TABLOSU
-- ============================================

-- Tüm servis kayıtlarını listele
SELECT * FROM ServiceRecord ORDER BY startAt DESC;

-- Servis kayıtlarını detaylı bilgilerle getir
SELECT 
    sr.id,
    sr.startAt,
    sr.endAt,
    sr.durationMinutes,
    sr.status,
    sr.description,
    v.plateNo AS VehiclePlate,
    b.name AS BrandName,
    v.model AS VehicleModel,
    m.firstName + ' ' + m.lastName AS MechanicName,
    st.name AS ServiceTypeName,
    c.firstName + ' ' + c.lastName AS CustomerName
FROM ServiceRecord sr
INNER JOIN Vehicle v ON sr.vehicleId = v.id
LEFT JOIN Brand b ON v.brandId = b.id
INNER JOIN Mechanic m ON sr.mechanicId = m.id
INNER JOIN ServiceType st ON sr.serviceTypeId = st.id
INNER JOIN Customer c ON v.customerId = c.id
ORDER BY sr.startAt DESC;

-- Beklemede olan servis kayıtları
SELECT * FROM ServiceRecord WHERE status = 'PENDING';

-- Devam eden servis kayıtları
SELECT * FROM ServiceRecord WHERE status = 'IN_PROGRESS';

-- Tamamlanan servis kayıtları
SELECT * FROM ServiceRecord WHERE status = 'COMPLETED';

-- Bugün açılan servis kayıtları
SELECT * FROM ServiceRecord 
WHERE CAST(startAt AS DATE) = CAST(GETDATE() AS DATE);

-- Son 7 günde tamamlanan servis kayıtları
SELECT * FROM ServiceRecord 
WHERE status = 'COMPLETED' 
  AND endAt >= DATEADD(DAY, -7, GETDATE());

-- Süre bilgisi olan servis kayıtları
SELECT * FROM ServiceRecord WHERE durationMinutes IS NOT NULL;

-- Ortalama servis süresi (dakika)
SELECT AVG(CAST(durationMinutes AS FLOAT)) AS AvgDuration 
FROM ServiceRecord 
WHERE durationMinutes IS NOT NULL;


-- ============================================
-- 8. PART TABLOSU
-- ============================================

-- Tüm parçaları listele
SELECT * FROM Part ORDER BY name;

-- Parça sayısı
SELECT COUNT(*) AS TotalParts FROM Part;

-- En pahalı parçalar
SELECT * FROM Part ORDER BY defaultUnitPrice DESC;

-- Stokta olan parçalar
SELECT * FROM Part WHERE stock IS NOT NULL AND stock > 0;

-- Stokta olmayan parçalar
SELECT * FROM Part WHERE stock IS NULL OR stock = 0;


-- ============================================
-- 9. SERVICERECORDPART TABLOSU
-- ============================================

-- Tüm servis kaydı-parça ilişkilerini listele
SELECT * FROM ServiceRecordPart;

-- Servis kaydı-parça bilgilerini detaylı getir
SELECT 
    srp.id,
    srp.quantity,
    srp.unitPriceAtTime,
    srp.lineTotal,
    p.name AS PartName,
    sr.id AS ServiceRecordId,
    v.plateNo AS VehiclePlate
FROM ServiceRecordPart srp
INNER JOIN Part p ON srp.partId = p.id
INNER JOIN ServiceRecord sr ON srp.serviceRecordId = sr.id
INNER JOIN Vehicle v ON sr.vehicleId = v.id;

-- Belirli bir servis kaydındaki parçalar
SELECT 
    p.name,
    srp.quantity,
    srp.unitPriceAtTime,
    srp.lineTotal
FROM ServiceRecordPart srp
INNER JOIN Part p ON srp.partId = p.id
WHERE srp.serviceRecordId = 'service-record-id-here';

-- Servis kaydına göre toplam parça tutarı
SELECT 
    sr.id AS ServiceRecordId,
    SUM(srp.lineTotal) AS TotalPartsCost
FROM ServiceRecord sr
LEFT JOIN ServiceRecordPart srp ON sr.id = srp.serviceRecordId
GROUP BY sr.id;


-- ============================================
-- 10. PAYMENT TABLOSU
-- ============================================

-- Tüm ödemeleri listele
SELECT * FROM Payment ORDER BY paidAt DESC;

-- Ödeme bilgilerini servis kaydı bilgileriyle birlikte getir
SELECT 
    p.id,
    p.amount,
    p.paidAt,
    p.method,
    p.note,
    sr.id AS ServiceRecordId,
    v.plateNo AS VehiclePlate,
    c.firstName + ' ' + c.lastName AS CustomerName
FROM Payment p
INNER JOIN ServiceRecord sr ON p.serviceRecordId = sr.id
INNER JOIN Vehicle v ON sr.vehicleId = v.id
INNER JOIN Customer c ON v.customerId = c.id
ORDER BY p.paidAt DESC;

-- Belirli bir servis kaydındaki ödemeler
SELECT * FROM Payment 
WHERE serviceRecordId = 'service-record-id-here';

-- Bugün yapılan ödemeler
SELECT * FROM Payment 
WHERE CAST(paidAt AS DATE) = CAST(GETDATE() AS DATE);

-- Ödeme yöntemine göre ödemeler
SELECT 
    method,
    COUNT(*) AS Count,
    SUM(amount) AS TotalAmount
FROM Payment
GROUP BY method;

-- Nakit ödemeler
SELECT * FROM Payment WHERE method = 'CASH';

-- Kredi kartı ödemeleri
SELECT * FROM Payment WHERE method = 'CREDIT_CARD';

-- Banka transferi ödemeleri
SELECT * FROM Payment WHERE method = 'BANK_TRANSFER';


-- ============================================
-- KARMAŞIK SORGULAR
-- ============================================

-- Müşteri bazında toplam servis kaydı sayısı
SELECT 
    c.firstName + ' ' + c.lastName AS CustomerName,
    u.email,
    COUNT(sr.id) AS TotalServiceRecords
FROM Customer c
INNER JOIN [User] u ON c.userId = u.id
LEFT JOIN Vehicle v ON c.id = v.customerId
LEFT JOIN ServiceRecord sr ON v.id = sr.vehicleId
GROUP BY c.id, c.firstName, c.lastName, u.email
ORDER BY TotalServiceRecords DESC;

-- Usta bazında toplam servis kaydı sayısı
SELECT 
    m.firstName + ' ' + m.lastName AS MechanicName,
    COUNT(sr.id) AS TotalServiceRecords
FROM Mechanic m
LEFT JOIN ServiceRecord sr ON m.id = sr.mechanicId
GROUP BY m.id, m.firstName, m.lastName
ORDER BY TotalServiceRecords DESC;

-- Servis kaydı detaylı özet (parça ve ödeme bilgileriyle)
SELECT 
    sr.id AS ServiceRecordId,
    v.plateNo,
    st.name AS ServiceType,
    sr.status,
    sr.startAt,
    sr.endAt,
    sr.durationMinutes,
    ISNULL(SUM(srp.lineTotal), 0) AS TotalPartsCost,
    ISNULL(SUM(p.amount), 0) AS TotalPayments,
    ISNULL(SUM(srp.lineTotal), 0) - ISNULL(SUM(p.amount), 0) AS RemainingAmount
FROM ServiceRecord sr
INNER JOIN Vehicle v ON sr.vehicleId = v.id
INNER JOIN ServiceType st ON sr.serviceTypeId = st.id
LEFT JOIN ServiceRecordPart srp ON sr.id = srp.serviceRecordId
LEFT JOIN Payment p ON sr.id = p.serviceRecordId
GROUP BY sr.id, v.plateNo, st.name, sr.status, sr.startAt, sr.endAt, sr.durationMinutes;

-- En çok kullanılan parçalar
SELECT 
    p.name,
    SUM(srp.quantity) AS TotalQuantity,
    COUNT(DISTINCT srp.serviceRecordId) AS UsedInRecords
FROM Part p
INNER JOIN ServiceRecordPart srp ON p.id = srp.partId
GROUP BY p.id, p.name
ORDER BY TotalQuantity DESC;

-- Aylık servis kaydı istatistikleri
SELECT 
    YEAR(startAt) AS Year,
    MONTH(startAt) AS Month,
    COUNT(*) AS RecordCount,
    SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS CompletedCount
FROM ServiceRecord
GROUP BY YEAR(startAt), MONTH(startAt)
ORDER BY Year DESC, Month DESC;

-- Müşteri bazında toplam harcama
SELECT 
    c.firstName + ' ' + c.lastName AS CustomerName,
    u.email,
    ISNULL(SUM(srp.lineTotal), 0) AS TotalSpent
FROM Customer c
INNER JOIN [User] u ON c.userId = u.id
LEFT JOIN Vehicle v ON c.id = v.customerId
LEFT JOIN ServiceRecord sr ON v.id = sr.vehicleId
LEFT JOIN ServiceRecordPart srp ON sr.id = srp.serviceRecordId
GROUP BY c.id, c.firstName, c.lastName, u.email
ORDER BY TotalSpent DESC;


-- ============================================
-- TEST VERİSİ EKLEME (INSERT)
-- ============================================

-- Yeni kullanıcı ekle (Müşteri)
INSERT INTO [User] (id, email, passwordHash, role, createdAt, updatedAt)
VALUES (NEWID(), 'musteri@test.com', 'hashed_password_here', 'CUSTOMER', GETDATE(), GETDATE());

-- Yeni kullanıcı ekle (Usta)
INSERT INTO [User] (id, email, passwordHash, role, createdAt, updatedAt)
VALUES (NEWID(), 'usta@test.com', 'hashed_password_here', 'MECHANIC', GETDATE(), GETDATE());

-- Yeni marka ekle
INSERT INTO Brand (id, name, createdAt, updatedAt)
VALUES (NEWID(), 'BMW', GETDATE(), GETDATE());

-- Yeni servis türü ekle
INSERT INTO ServiceType (id, name, createdAt, updatedAt)
VALUES (NEWID(), 'Bakım', GETDATE(), GETDATE());

-- Yeni parça ekle
INSERT INTO Part (id, name, defaultUnitPrice, stock, createdAt, updatedAt)
VALUES (NEWID(), 'Yağ Filtresi', 150.00, 10, GETDATE(), GETDATE());


-- ============================================
-- GÜNCELLEME (UPDATE)
-- ============================================

-- Servis kaydı durumunu güncelle
UPDATE ServiceRecord 
SET status = 'COMPLETED', 
    endAt = GETDATE(),
    durationMinutes = DATEDIFF(MINUTE, startAt, GETDATE())
WHERE id = 'service-record-id-here';

-- Araç modelini güncelle
UPDATE Vehicle 
SET model = 'Yeni Model'
WHERE id = 'vehicle-id-here';

-- Parça fiyatını güncelle
UPDATE Part 
SET defaultUnitPrice = 200.00
WHERE id = 'part-id-here';


-- ============================================
-- SİLME (DELETE) - DİKKATLİ KULLANIN!
-- ============================================

-- Belirli bir ödemeyi sil
-- DELETE FROM Payment WHERE id = 'payment-id-here';

-- Belirli bir servis kaydı parçasını sil
-- DELETE FROM ServiceRecordPart WHERE id = 'part-id-here';

-- Tüm test verilerini temizle (ÇOK DİKKATLİ!)
-- DELETE FROM Payment;
-- DELETE FROM ServiceRecordPart;
-- DELETE FROM ServiceRecord;
-- DELETE FROM Vehicle;
-- DELETE FROM Part;
-- DELETE FROM ServiceType;
-- DELETE FROM Brand;
-- DELETE FROM Mechanic;
-- DELETE FROM Customer;
-- DELETE FROM [User];

