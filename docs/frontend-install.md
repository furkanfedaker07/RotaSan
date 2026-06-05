# Frontend Kurulum Talimatları

## Ön Gereksinimler

1. **Node.js** (v18 veya üzeri) yüklü olmalı
   - [Node.js İndir](https://nodejs.org/)
   - Kurulumdan sonra terminali yeniden başlatın

## Kurulum Adımları

1. Frontend dizinine gidin:
```bash
cd frontend
```

2. Bağımlılıkları yükleyin:
```bash
npm install
```

veya yarn kullanıyorsanız:
```bash
yarn install
```

3. Geliştirme sunucusunu başlatın:
```bash
npm run dev
```

Frontend `http://localhost:3000` adresinde çalışacak.

## Sorun Giderme

### npm komutu bulunamıyor

- Node.js'in yüklü olduğundan emin olun
- Terminali yeniden başlatın
- PATH ortam değişkenini kontrol edin

### Bağımlılık hataları

- `node_modules` klasörünü silin ve tekrar `npm install` çalıştırın
- `package-lock.json` dosyasını silin ve tekrar deneyin

### Port 3000 kullanımda

- Farklı bir port kullanmak için: `npm run dev -- -p 3001`
- Veya `.env.local` dosyası oluşturun:
```
PORT=3001
```







