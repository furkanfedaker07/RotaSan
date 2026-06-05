-- ============================================
-- VERİTABANI İLİŞKİ SORGULARI
-- ============================================

-- 1. Customers – Vehicles (1-N)
-- Bir müşteri birden fazla araca sahip olabilir
SELECT 
    c.id AS CustomerId,
    c.firstName AS MusteriAdi,
    c.lastName AS MusteriSoyadi,
    c.phone AS Telefon,
    v.id AS VehicleId,
    v.plateNo AS PlakaNo,
    v.model AS Model,
    v.year AS Yil,
    b.name AS Marka,
    v.createdAt AS AracOlusturmaTarihi
FROM 
    [dbo].[Customer] c
    LEFT JOIN [dbo].[Vehicle] v ON c.id = v.customerId
    LEFT JOIN [dbo].[Brand] b ON v.brandId = b.id
ORDER BY 
    c.lastName, c.firstName, v.plateNo;

-- ============================================

-- 2. Vehicles – Service_Records (1-N)
-- Bir araç zaman içinde birden fazla servis kaydı alabilir
SELECT 
    v.id AS VehicleId,
    v.plateNo AS PlakaNo,
    v.model AS Model,
    v.year AS Yil,
    b.name AS Marka,
    sr.id AS ServiceRecordId,
    sr.description AS Aciklama,
    sr.startAt AS BaslangicTarihi,
    sr.endAt AS BitisTarihi,
    sr.durationMinutes AS SureDakika,
    sr.status AS Durum,
    sr.createdAt AS ServisOlusturmaTarihi
FROM 
    [dbo].[Vehicle] v
    LEFT JOIN [dbo].[Brand] b ON v.brandId = b.id
    LEFT JOIN [dbo].[ServiceRecord] sr ON v.id = sr.vehicleId
ORDER BY 
    v.plateNo, sr.startAt DESC;

-- ============================================

-- 3. Service_Types – Service_Records (1-N)
-- Her servis kaydı tek bir servis tipine aittir
SELECT 
    st.id AS ServiceTypeId,
    st.name AS ServisTuruAdi,
    sr.id AS ServiceRecordId,
    sr.description AS Aciklama,
    sr.startAt AS BaslangicTarihi,
    sr.endAt AS BitisTarihi,
    sr.durationMinutes AS SureDakika,
    sr.status AS Durum,
    v.plateNo AS PlakaNo,
    sr.createdAt AS ServisOlusturmaTarihi
FROM 
    [dbo].[ServiceType] st
    LEFT JOIN [dbo].[ServiceRecord] sr ON st.id = sr.serviceTypeId
    LEFT JOIN [dbo].[Vehicle] v ON sr.vehicleId = v.id
ORDER BY 
    st.name, sr.startAt DESC;

-- ============================================

-- 4. Users/Mechanics – Service_Records (1-N)
-- Bir usta birden fazla servis kaydından sorumlu olabilir
SELECT 
    m.id AS MechanicId,
    m.firstName AS UstaAdi,
    m.lastName AS UstaSoyadi,
    m.specialty AS Uzmanlik,
    u.email AS Email,
    sr.id AS ServiceRecordId,
    sr.description AS Aciklama,
    sr.startAt AS BaslangicTarihi,
    sr.endAt AS BitisTarihi,
    sr.durationMinutes AS SureDakika,
    sr.status AS Durum,
    v.plateNo AS PlakaNo,
    sr.createdAt AS ServisOlusturmaTarihi
FROM 
    [dbo].[Mechanic] m
    LEFT JOIN [dbo].[User] u ON m.userId = u.id
    LEFT JOIN [dbo].[ServiceRecord] sr ON m.id = sr.mechanicId
    LEFT JOIN [dbo].[Vehicle] v ON sr.vehicleId = v.id
ORDER BY 
    m.lastName, m.firstName, sr.startAt DESC;

-- ============================================

-- 5. Service_Records – Parts (N-N)
-- Bu ilişki SERVICE_PARTS ara tablosu ile sağlanmıştır
SELECT 
    sr.id AS ServiceRecordId,
    sr.description AS ServisAciklama,
    sr.startAt AS ServisBaslangicTarihi,
    sr.status AS ServisDurum,
    v.plateNo AS PlakaNo,
    srp.id AS ServiceRecordPartId,
    p.id AS PartId,
    p.name AS ParcaAdi,
    p.defaultUnitPrice AS VarsayilanBirimFiyat,
    srp.quantity AS Miktar,
    srp.unitPriceAtTime AS IslemAnindakiFiyat,
    srp.lineTotal AS SatirToplami,
    srp.createdAt AS ParcaEklemeTarihi
FROM 
    [dbo].[ServiceRecord] sr
    LEFT JOIN [dbo].[Vehicle] v ON sr.vehicleId = v.id
    LEFT JOIN [dbo].[ServiceRecordPart] srp ON sr.id = srp.serviceRecordId
    LEFT JOIN [dbo].[Part] p ON srp.partId = p.id
ORDER BY 
    sr.startAt DESC, p.name;

-- ============================================

-- 6. Service_Records – Payments (1-N)
-- Bir servis için birden fazla ödeme yapılabilir
SELECT 
    sr.id AS ServiceRecordId,
    sr.description AS ServisAciklama,
    sr.startAt AS ServisBaslangicTarihi,
    sr.status AS ServisDurum,
    v.plateNo AS PlakaNo,
    p.id AS PaymentId,
    p.amount AS OdemeTutari,
    p.paidAt AS OdemeTarihi,
    p.method AS OdemeYontemi,
    p.note AS Not,
    p.createdAt AS OdemeOlusturmaTarihi
FROM 
    [dbo].[ServiceRecord] sr
    LEFT JOIN [dbo].[Vehicle] v ON sr.vehicleId = v.id
    LEFT JOIN [dbo].[Payment] p ON sr.id = p.serviceRecordId
ORDER BY 
    sr.startAt DESC, p.paidAt DESC;

-- ============================================
-- BİRLEŞİK SORGULAR (DETAYLI RAPORLAR)
-- ============================================

-- Tüm İlişkileri Birleştiren Master Sorgu
-- Müşteri -> Araç -> Servis Kayıtları -> Parçalar ve Ödemeler
SELECT 
    -- Müşteri Bilgileri
    c.id AS CustomerId,
    c.firstName AS MusteriAdi,
    c.lastName AS MusteriSoyadi,
    c.phone AS MusteriTelefon,
    
    -- Araç Bilgileri
    v.id AS VehicleId,
    v.plateNo AS PlakaNo,
    v.model AS Model,
    v.year AS Yil,
    b.name AS Marka,
    
    -- Servis Kaydı Bilgileri
    sr.id AS ServiceRecordId,
    sr.description AS ServisAciklama,
    sr.startAt AS ServisBaslangicTarihi,
    sr.endAt AS ServisBitisTarihi,
    sr.durationMinutes AS SureDakika,
    sr.status AS ServisDurum,
    
    -- Servis Türü
    st.name AS ServisTuru,
    
    -- Usta Bilgileri
    m.firstName AS UstaAdi,
    m.lastName AS UstaSoyadi,
    m.specialty AS UstaUzmanlik,
    
    -- Parça Bilgileri (Eğer varsa)
    p.name AS ParcaAdi,
    srp.quantity AS ParcaMiktari,
    srp.unitPriceAtTime AS ParcaBirimFiyat,
    srp.lineTotal AS ParcaToplamTutar,
    
    -- Ödeme Bilgileri (Eğer varsa)
    pay.amount AS OdemeTutari,
    pay.paidAt AS OdemeTarihi,
    pay.method AS OdemeYontemi
    
FROM 
    [dbo].[Customer] c
    INNER JOIN [dbo].[Vehicle] v ON c.id = v.customerId
    LEFT JOIN [dbo].[Brand] b ON v.brandId = b.id
    LEFT JOIN [dbo].[ServiceRecord] sr ON v.id = sr.vehicleId
    LEFT JOIN [dbo].[ServiceType] st ON sr.serviceTypeId = st.id
    LEFT JOIN [dbo].[Mechanic] m ON sr.mechanicId = m.id
    LEFT JOIN [dbo].[ServiceRecordPart] srp ON sr.id = srp.serviceRecordId
    LEFT JOIN [dbo].[Part] p ON srp.partId = p.id
    LEFT JOIN [dbo].[Payment] pay ON sr.id = pay.serviceRecordId
ORDER BY 
    c.lastName, c.firstName, v.plateNo, sr.startAt DESC;

-- ============================================
-- SERVİS KAYDI BAZLI DETAYLI RAPOR
-- ============================================

-- Her servis kaydı için tüm bilgileri gösteren sorgu
SELECT 
    sr.id AS ServiceRecordId,
    sr.description AS ServisAciklama,
    sr.startAt AS BaslangicTarihi,
    sr.endAt AS BitisTarihi,
    sr.durationMinutes AS SureDakika,
    sr.status AS Durum,
    
    -- Araç ve Müşteri
    v.plateNo AS PlakaNo,
    v.model AS Model,
    v.year AS Yil,
    b.name AS Marka,
    c.firstName + ' ' + c.lastName AS MusteriAdiSoyadi,
    c.phone AS MusteriTelefon,
    
    -- Servis Türü
    st.name AS ServisTuru,
    
    -- Usta
    m.firstName + ' ' + m.lastName AS UstaAdiSoyadi,
    m.specialty AS UstaUzmanlik,
    
    -- Toplam Parça Tutarı
    ISNULL(SUM(srp.lineTotal), 0) AS ToplamParcaTutari,
    
    -- Toplam Ödeme Tutarı
    ISNULL(SUM(pay.amount), 0) AS ToplamOdemeTutari,
    
    -- Kalan Tutar
    ISNULL(SUM(srp.lineTotal), 0) - ISNULL(SUM(pay.amount), 0) AS KalanTutar
    
FROM 
    [dbo].[ServiceRecord] sr
    INNER JOIN [dbo].[Vehicle] v ON sr.vehicleId = v.id
    LEFT JOIN [dbo].[Brand] b ON v.brandId = b.id
    INNER JOIN [dbo].[Customer] c ON v.customerId = c.id
    LEFT JOIN [dbo].[ServiceType] st ON sr.serviceTypeId = st.id
    LEFT JOIN [dbo].[Mechanic] m ON sr.mechanicId = m.id
    LEFT JOIN [dbo].[ServiceRecordPart] srp ON sr.id = srp.serviceRecordId
    LEFT JOIN [dbo].[Payment] pay ON sr.id = pay.serviceRecordId
GROUP BY 
    sr.id, sr.description, sr.startAt, sr.endAt, sr.durationMinutes, sr.status,
    v.plateNo, v.model, v.year, b.name, c.firstName, c.lastName, c.phone,
    st.name, m.firstName, m.lastName, m.specialty
ORDER BY 
    sr.startAt DESC;

-- ============================================
-- İSTATİSTİK SORGULARI
-- ============================================

-- Müşteri başına araç sayısı
SELECT 
    c.id AS CustomerId,
    c.firstName + ' ' + c.lastName AS MusteriAdiSoyadi,
    COUNT(v.id) AS AracSayisi
FROM 
    [dbo].[Customer] c
    LEFT JOIN [dbo].[Vehicle] v ON c.id = v.customerId
GROUP BY 
    c.id, c.firstName, c.lastName
ORDER BY 
    AracSayisi DESC, c.lastName;

-- Araç başına servis kaydı sayısı
SELECT 
    v.id AS VehicleId,
    v.plateNo AS PlakaNo,
    v.model AS Model,
    COUNT(sr.id) AS ServisKaydiSayisi
FROM 
    [dbo].[Vehicle] v
    LEFT JOIN [dbo].[ServiceRecord] sr ON v.id = sr.vehicleId
GROUP BY 
    v.id, v.plateNo, v.model
ORDER BY 
    ServisKaydiSayisi DESC, v.plateNo;

-- Usta başına servis kaydı sayısı
SELECT 
    m.id AS MechanicId,
    m.firstName + ' ' + m.lastName AS UstaAdiSoyadi,
    m.specialty AS Uzmanlik,
    COUNT(sr.id) AS ServisKaydiSayisi
FROM 
    [dbo].[Mechanic] m
    LEFT JOIN [dbo].[ServiceRecord] sr ON m.id = sr.mechanicId
GROUP BY 
    m.id, m.firstName, m.lastName, m.specialty
ORDER BY 
    ServisKaydiSayisi DESC, m.lastName;

-- Servis türü başına servis kaydı sayısı
SELECT 
    st.id AS ServiceTypeId,
    st.name AS ServisTuruAdi,
    COUNT(sr.id) AS ServisKaydiSayisi
FROM 
    [dbo].[ServiceType] st
    LEFT JOIN [dbo].[ServiceRecord] sr ON st.id = sr.serviceTypeId
GROUP BY 
    st.id, st.name
ORDER BY 
    ServisKaydiSayisi DESC, st.name;

-- Servis kaydı başına parça sayısı
SELECT 
    sr.id AS ServiceRecordId,
    sr.description AS ServisAciklama,
    v.plateNo AS PlakaNo,
    COUNT(srp.id) AS ParcaSayisi,
    SUM(srp.lineTotal) AS ToplamParcaTutari
FROM 
    [dbo].[ServiceRecord] sr
    LEFT JOIN [dbo].[Vehicle] v ON sr.vehicleId = v.id
    LEFT JOIN [dbo].[ServiceRecordPart] srp ON sr.id = srp.serviceRecordId
GROUP BY 
    sr.id, sr.description, v.plateNo
ORDER BY 
    ParcaSayisi DESC;

-- Servis kaydı başına ödeme sayısı ve toplam tutar
SELECT 
    sr.id AS ServiceRecordId,
    sr.description AS ServisAciklama,
    v.plateNo AS PlakaNo,
    COUNT(pay.id) AS OdemeSayisi,
    SUM(pay.amount) AS ToplamOdemeTutari
FROM 
    [dbo].[ServiceRecord] sr
    LEFT JOIN [dbo].[Vehicle] v ON sr.vehicleId = v.id
    LEFT JOIN [dbo].[Payment] pay ON sr.id = pay.serviceRecordId
GROUP BY 
    sr.id, sr.description, v.plateNo
ORDER BY 
    OdemeSayisi DESC;

