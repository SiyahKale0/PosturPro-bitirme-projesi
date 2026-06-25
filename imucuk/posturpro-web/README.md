# Postür Pro — Web Demo

Akıllı postür izleme sisteminin web arayüzü. Boyun (A) ve sırt (B) M5StickC Plus2 sensörlerinden gelen verileri gerçek zamanlı 3D karakter, açı göstergeleri ve postür skoru olarak görselleştirir.

## Hızlı başlangıç

```powershell
# Bu klasörde
npm install      # bağımlılıklar (zaten yüklü olabilir)
npm run dev      # http://localhost:3000
```

Python köprüsü (üst klasördeki `main.py`) çalışıyorsa `ws://localhost:8765` adresinden otomatik bağlanır.

**Sensörsüz deneme:** Ayarlar → Bağlantı → **Demo Modu** aç.

## Çalışma akışı

1. M5 sensörleri açık, BLE yayınlıyor.
2. `python main.py` çalıştır — terminal `[WS] Sunucu baslatiliyor: ws://0.0.0.0:8765` yazmalı.
3. `npm run dev` ile bu webi başlat.
4. Tarayıcıda **Kalibre Et** ile doğru duruşu sıfır noktası yap.
5. Eğil — avatar gerçek zamanlı yansıtır.

## Telefondan açmak

Aynı Wi-Fi'de iseniz, terminalin verdiği LAN IP'siyle:
- `http://192.168.x.x:3000` — web arayüzü
- Ayarlar → Sunucu URL: `ws://192.168.x.x:8765`

## Mimari

```
src/
├─ app/                 Next.js App Router (layout, page, globals)
├─ components/
│  ├─ layout/           TopNav, BottomTabs, AuroraBackground, Onboarding
│  ├─ monitoring/       3D avatar, ScorePanel, AngleGauge, ActionBar
│  ├─ exercises/        ExerciseCard, ExerciseModal, ExerciseIllustration
│  ├─ settings/         Connection, Calibration, Thresholds, Sign, Dev
│  ├─ status/           ConnectionBadge, SensorBadge
│  └─ ui/               Button, Card, Slider, Toggle, Input, Modal, Toaster
├─ lib/
│  ├─ websocket/        Auto-reconnect WebSocket istemcisi
│  ├─ posture/          Açı pipeline'ı + 60sn skor hesabı
│  └─ utils/            cn, açı yardımcıları
├─ stores/              Zustand (settings persist, sensor, session, toast)
├─ hooks/               useWebSocket bridge, useCalibration, useMediaQuery
├─ data/                Egzersiz veritabanı (8 egzersiz)
└─ theme/               tokens.ts
```

## Açı pipeline'ı

`processReading()` ham veriyi şu sırada işler:

1. **Wrap normalize** (-180 / +180)
2. **Offset çıkar** (kalibrasyon)
3. **Dead zone** (|x| < 2° → 0, ayarlanabilir)
4. **Sign çevir** (pitchSign = -1, rollSign = 1 varsayılan)
5. **Sensitivity** (0.5x varsayılan)
6. **Clamp** (±45°)
7. **Lerp smoothing** (α = 0.4 varsayılan)

Tüm parametreler **Ayarlar** sayfasından canlı olarak değiştirilebilir.

## Skor

Son 60 saniye penceresinde:
```
score = 100 - badSec - warnSec*0.3   (sınırlı 0-100)
```

- `bad`: |açı| > eşik (Boyun 20°, Sırt 15° varsayılan)
- `warn`: 0.6×eşik < |açı| < eşik
- `good`: |açı| < 0.6×eşik

## Klavye / Erişilebilirlik

- Tüm interactive element'ler tab ile geçilebilir
- Slider'lar ok tuşlarıyla
- ESC ile modal kapatma
- `prefers-reduced-motion` desteklenir (Ayarlar → Hareketi Azalt)

## Tasarım sistemi özeti

- **Renkler:** deep navy bg (#050816) + electric blue accent (#3B82F6)
- **Glassmorphism:** `glass` / `glass-strong` utility class'ları
- **Fontlar:** Inter (UI) + JetBrains Mono (numerik)
- **Animasyon:** framer-motion + Tailwind keyframes (aurora blob'lar, shimmer, breath)
- **3D:** react-three-fiber + drei + postprocessing (Bloom, ChromaticAberration, Vignette)
- **8pt grid:** Tüm boşluklar 8/16/24/32

## Build / Deploy

```powershell
npm run build    # production
npm start        # http://localhost:3000 (prod modu)
```

`next.config.js` `.glb` dosyaları için webpack asset/resource loader içerir; gerçek bir GLB model kullanmak isterseniz `public/models/` altına bırakıp `PostureModel.tsx` içinden yükleyin.
