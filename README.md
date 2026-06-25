# PosturPro — Giyilebilir Gerçek Zamanlı Postür Takip ve Geri Bildirim Sistemi

IMU sensörleri ile boyun ve sırt duruşunu gerçek zamanlı izleyen, kullanıcıya
görsel geri bildirim ve düzeltici egzersiz öneren giyilebilir sistem.

## Bileşenler
- `imucuk.ino` — M5StickC Plus2 üzerinde kablosuz iletişim denemesi
- `main.py` — BLE → WebSocket köprü uygulaması (Python, bleak + websockets)
- `posturpro-web/` — Next.js + React tabanlı web arayüzü (3B avatar, açı göstergeleri, skor, egzersizler)
- `WebSocketBridge.cs` — Unity tabanlı erken görselleştirme prototipi

## Çalıştırma
1. M5 cihazlarını aç (BLE yayını).
2. `python main.py` ile köprüyü başlat (ws://0.0.0.0:8765).
3. `posturpro-web/` içinde `npm install && npm run dev`.
4. Tarayıcıda "Kalibre Et" ile sıfır noktasını ayarla.
