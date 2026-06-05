# .next Klasörü Hakkında

## ❌ Manuel Eklemeye Gerek YOK!

`.next` klasörü **otomatik olarak** oluşturulur. Manuel olarak eklemenize gerek yoktur.

## 🔄 Nasıl Oluşturulur?

### Development Modu
```bash
cd frontend
npm run dev
```

Bu komut çalıştırıldığında:
- `.next` klasörü otomatik oluşturulur
- Next.js development server başlar
- `http://localhost:3000` adresinde çalışır

### Production Build
```bash
cd frontend
npm run build
```

Bu komut:
- Production için optimize edilmiş `.next` klasörü oluşturur
- Tüm sayfaları build eder
- Static dosyaları hazırlar

## 📁 .next Klasörü Nedir?

`.next` klasörü Next.js'in:
- Build çıktıları
- Compiled sayfalar
- Static dosyalar
- Cache dosyaları

için kullandığı klasördür.

## ⚠️ Önemli Notlar

1. **Git'e eklemeyin**: `.next` klasörü `.gitignore` dosyasında olmalı
2. **Silinebilir**: İstediğiniz zaman silebilirsiniz, tekrar build edildiğinde oluşur
3. **Otomatik**: Her `npm run dev` veya `npm run build` komutunda yeniden oluşturulur

## 🚀 Hızlı Başlatma

```bash
# Frontend dizinine git
cd frontend

# Development server'ı başlat
npm run dev
```

Komut çalıştıktan sonra:
- ✅ `.next` klasörü otomatik oluşur
- ✅ Server `http://localhost:3000` adresinde çalışır
- ✅ Tarayıcıda otomatik açılır (opsiyonel)

## 🔧 Sorun Giderme

### .next klasörü oluşmuyor

1. **PowerShell Execution Policy kontrolü:**
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

2. **Node.js ve npm çalışıyor mu kontrol edin:**
   ```bash
   node --version
   npm --version
   ```

3. **Paketler yüklü mü kontrol edin:**
   ```bash
   cd frontend
   npm install
   ```

4. **Hata mesajlarını kontrol edin:**
   ```bash
   npm run dev
   ```

### .next klasörünü temizlemek

Eğer sorun yaşıyorsanız, `.next` klasörünü silebilirsiniz:
```bash
cd frontend
Remove-Item -Recurse -Force .next
npm run dev
```

## ✅ Sonuç

**Manuel eklemeye gerek YOK!** Sadece `npm run dev` komutunu çalıştırın, `.next` klasörü otomatik oluşacaktır.







