import asyncio
import json
import socket
from bleak import BleakClient, BleakScanner
import websockets

# === BLE Konfigurasyon ===
DEVICE_PREFIX = "Postur_"
CHARACTERISTIC_UUID = "a3c87501-8ed3-4bdf-8a39-a01bebede295"

# === WebSocket — 0.0.0.0 ile LAN'dan da erisilir ===
WS_HOST = "0.0.0.0"
WS_PORT = 8765

# Bagli istemciler ve son veri
connected_clients = set()
latest_data = {}

def get_lan_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except Exception:
        return "localhost"

async def ws_handler(websocket):
    """Web app veya Unity baglanir, surekli son veriyi alir."""
    connected_clients.add(websocket)
    client_addr = websocket.remote_address
    print(f"[WS] Istemci baglandi: {client_addr} (toplam: {len(connected_clients)})")
    try:
        # Son bilinen veriyi yeni istemciye aninda gonder
        for msg in latest_data.values():
            try:
                await websocket.send(msg)
            except Exception:
                pass
        async for _ in websocket:
            pass
    except websockets.exceptions.ConnectionClosed:
        pass
    finally:
        connected_clients.discard(websocket)
        print(f"[WS] Istemci koptu: {client_addr} (toplam: {len(connected_clients)})")

async def broadcast(payload):
    """Tum baglilara veri yayinla."""
    if not connected_clients:
        return
    dead = set()
    for ws in connected_clients:
        try:
            await ws.send(payload)
        except Exception:
            dead.add(ws)
    for ws in dead:
        connected_clients.discard(ws)

async def handle_sensor(device, name):
    """Tek bir M5'i dinle, gelen veriyi WS'e yayinla."""
    print(f"[BLE] {name} -> baglaniyor...")
    try:
        async with BleakClient(device) as client:
            print(f"[BLE] {name} -> BAGLANDI")

            def callback(_, data):
                text = data.decode('utf-8').strip()
                # Format: "A,12.34,-5.67"
                parts = text.split(',')
                if len(parts) == 3:
                    try:
                        sensor_id = parts[0]
                        pitch = float(parts[1])
                        roll = float(parts[2])
                        msg = json.dumps({
                            "id": sensor_id,
                            "pitch": pitch,
                            "roll": roll
                        })
                        latest_data[sensor_id] = msg
                        asyncio.create_task(broadcast(msg))
                        print(f"  {sensor_id}: P={pitch:+6.2f} R={roll:+6.2f}")
                    except ValueError:
                        pass

            await client.start_notify(CHARACTERISTIC_UUID, callback)

            while client.is_connected:
                await asyncio.sleep(1)
    except Exception as e:
        print(f"[BLE] {name} hata: {e}")

async def main():
    lan_ip = get_lan_ip()

    print("=" * 55)
    print("  POSTUR PRO — BLE -> WebSocket Koprusu")
    print("=" * 55)
    print(f"\n[WS] Sunucu baslatiliyor: ws://0.0.0.0:{WS_PORT}")
    print(f"[LAN] Lokal erisim  : ws://localhost:{WS_PORT}")
    print(f"[LAN] Ag erisimi    : ws://{lan_ip}:{WS_PORT}")
    print(f"[WEB] Web arayuzu   : http://{lan_ip}:3000")
    print(f"\n[BLE] M5 cihazlari taranyor ({DEVICE_PREFIX}*)...")

    # WebSocket sunucusunu baslat (tum arayuzler)
    await websockets.serve(ws_handler, WS_HOST, WS_PORT)

    # M5 cihazlarini tara
    devices = await BleakScanner.discover(timeout=8.0)
    m5_devices = [d for d in devices if d.name and d.name.startswith(DEVICE_PREFIX)]

    if not m5_devices:
        print("\n! M5 bulunamadi. WebSocket sunucusu calisiyor, demo mod icin web arayuzunden 'Demo Modu'nu ac.")
        print("  Kontrol: M5 acik mi? Kod yuklendi mi? BLE 'Bekliyor' yaziyor mu?")
        # Sunucu calismaya devam eder, ileride baglanan istemcilere hizmet eder
        await asyncio.Future()
        return

    print(f"\n[BLE] Bulundu: {len(m5_devices)} cihaz")
    for d in m5_devices:
        print(f"   - {d.name} [{d.address}]")
    print()

    # Her cihazi paralel dinle
    tasks = [handle_sensor(d, d.name) for d in m5_devices]
    await asyncio.gather(*tasks)

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n[STOP] Kapatildi.")
