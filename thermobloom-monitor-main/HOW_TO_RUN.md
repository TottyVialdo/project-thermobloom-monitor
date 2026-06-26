# 🚀 ThermoBloom Monitor — Panduan Lengkap

Sistem monitoring suhu dan kelembapan **real-time** berbasis web yang terhubung ke sensor **DHT22** pada **ESP32**. Data mengalir dari hardware → backend NestJS → frontend React secara langsung, **tanpa simulasi**.

---

## 📋 Arsitektur Sistem

```
┌──────────────────────────────────────────────────────────┐
│                    ESP32 + DHT22                          │
│  - Baca suhu & kelembapan setiap 3 detik                  │
│  - POST JSON ke backend via HTTP                          │
└──────────────────────┬───────────────────────────────────┘
                       │ POST http://IP:3000/api/sensor/reading
                       ▼
┌──────────────────────────────────────────────────────────┐
│              NestJS Backend (Port 3000)                   │
│  - Menerima data dari ESP32                              │
│  - Simpan ke SQLite database                             │
│  - BFF Pattern: /api/sensor/web & /api/sensor/mobile     │
│  - Swagger docs di /api/docs                              │
└──────────────────────┬───────────────────────────────────┘
                       │ GET /api/sensor/web (desktop)
                       │ GET /api/sensor/mobile (mobile)
                       ▼
┌──────────────────────────────────────────────────────────┐
│           React Frontend (Vite, Port 8080)                │
│  - Desktop View: chart 4 jam, tabel, statistik            │
│  - Mobile View: 5 pengukuran terakhir (auto-detect)      │
│  - Polling data setiap 3 detik                            │
│  - Indikator koneksi ESP32 (🟢/🔴)                       │
│  - Klasifikasi suhu: ❄️🍃🌶️🔥                           │
└──────────────────────────────────────────────────────────┘
```

---

## 📦 Komponen yang Dibutuhkan

| No | Komponen | Keterangan |
|----|----------|------------|
| 1 | **ESP32** | Mikrokontroler dengan WiFi |
| 2 | **DHT22** | Sensor suhu & kelembapan |
| 3 | **Kabel jumper** | Untuk wiring DHT22 ke ESP32 |
| 4 | **Resistor 10kΩ** | (Opsional) Pull-up untuk DHT22 |
| 5 | **Kabel USB** | Untuk upload program & power ESP32 |
| 6 | **Laptop/Komputer** | Untuk menjalankan backend & frontend |
| 7 | **WiFi** | ESP32 dan laptop harus di jaringan yang SAMA |

---

## 🎯 LANGKAH 1: Install Software

### ✅ 1.1 Node.js 18+
- Download & install: https://nodejs.org/
- Cek instalasi:
  ```powershell
  node --version   # harus v18.x atau lebih tinggi
  npm --version    # harus 9.x atau lebih tinggi
  ```

### ✅ 1.2 Arduino IDE
- Download: https://www.arduino.cc/en/software
- Install ESP32 board:
  1. Buka Arduino IDE
  2. **File → Preferences**
  3. **Additional Board Manager URLs**, isi:
     ```
     https://dl.espressif.com/dl/package_esp32_index.json
     ```
  4. **Tools → Board → Boards Manager**
  5. Search "ESP32" → **Install**

### ✅ 1.3 Library Arduino
1. **Sketch → Include Library → Manage Libraries**
2. Install library berikut:
   - **DHT sensor library** by Adafruit
   - **Adafruit Unified Sensor** by Adafruit

---

## 🎯 LANGKAH 2: Setup Backend NestJS

### ✅ 2.1 Buka Terminal #1 (PowerShell)

```powershell
# Masuk ke folder backend
cd thermobloom-monitor-main/backend

# Install dependencies (hanya pertama kali, tunggu sampai selesai)
npm install
```

**Output:**
```
added xxx packages, and audited xxx packages
```

### ✅ 2.2 Jalankan Backend Server

```powershell
npm run start:dev
```

**Output yang diharapkan:**
```
🚀 ThermoBloom Backend running on port 3000
📊 Swagger docs: http://localhost:3000/api/docs
🔗 ESP32 endpoint: http://localhost:3000/api/sensor/reading
```

✅ **Backend berjalan di http://localhost:3000**

⚠️ **JANGAN TUTUP TERMINAL INI!** Biarkan berjalan.

---

## 🎯 LANGKAH 3: Setup Frontend React

### ✅ 3.1 Buka Terminal #2 (PowerShell baru)

```powershell
# Masuk ke folder project (root)
cd thermobloom-monitor-main

# Install dependencies (hanya pertama kali)
npm install
```

### ✅ 3.2 Konfigurasi Environment

File `.env` sudah ada dengan isi:
```env
VITE_SENSOR_API_URL=http://localhost:3000/api/sensor
```

> **Catatan:** Jika backend berjalan di IP yang berbeda (misal deployment ke komputer lain), ganti `localhost` dengan IP komputer backend.

### ✅ 3.3 Jalankan Frontend

```powershell
npm run dev
```

**Output yang diharapkan:**
```
  VITE v5.4.19  ready in 559 ms

  ➜  Local:   http://localhost:8080/
  ➜  Network: http://192.168.1.28:8080/
```

✅ **Frontend berjalan di http://localhost:8080**

⚠️ **JANGAN TUTUP TERMINAL INI!** Biarkan berjalan.

---

## 🎯 LANGKAH 4: Setup ESP32 + DHT22

### ✅ 4.1 Wiring Hardware

```
ESP32              DHT22
──────             ──────
GPIO 4     ──────  Data Pin (tengah)
3.3V       ──────  VCC (kiri, pin 1)
GND        ──────  GND (kanan, pin 4)
```

> ⚠️ **PENTING:**
> - Jangan terbalik VCC dan GND — bisa merusak sensor!
> - DHT22 bisa pakai 3.3V atau 5V
> - Disarankan tambahkan resistor 10kΩ antara Data (GPIO4) dan VCC (3.3V)

### ✅ 4.2 Upload Program ke ESP32

#### A. Buka file `ESP32_DHT22_NESTJS.ino`

Bisa double-click file tersebut, atau dari Arduino IDE: **File → Open**

#### B. Ganti WiFi Credentials

Di Arduino IDE, cari baris berikut:
```cpp
const char* ssid = "NAMA_WIFI_KAMU";
const char* password = "PASSWORD_WIFI_KAMU";
```

Ganti dengan WiFi kamu:
```cpp
const char* ssid = "NamaWiFiKamu";
const char* password = "PasswordWiFiKamu";
```

#### C. Cek IP Address Komputer Kamu

**Windows:**
```powershell
ipconfig
```
Cari **IPv4 Address** di adapter yang terhubung ke WiFi, misalnya: `192.168.1.100`

#### D. Ganti Server URL di ESP32 Code

Cari baris ini:
```cpp
const char* serverUrl = "http://192.168.1.100:3000/api/sensor/reading";
```

Ganti `192.168.1.100` dengan **IP komputer kamu**:
```cpp
const char* serverUrl = "http://192.168.1.50:3000/api/sensor/reading";
```

#### E. Upload ke ESP32

1. **Tools → Board → ESP32 Arduino →** Pilih board kamu (misal: "ESP32 Dev Module")
2. **Tools → Port →** Pilih port COM yang terdeteksi
3. Klik tombol **→ (Upload)** di kiri atas
4. Tunggu sampai tulisan **"Done uploading"**

#### F. Buka Serial Monitor

- **Tools → Serial Monitor** atau tekan `Ctrl+Shift+M`
- Set **Baud Rate** ke **115200**

**Output yang diharapkan:**
```
=================================
🚀 ThermoBloom ESP32 Starting...
=================================
✅ DHT22 initialized
📡 Connecting to WiFi....✅ WiFi Connected!
📍 IP Address: 192.168.1.75
🔗 Server URL: http://192.168.1.50:3000/api/sensor/reading
=================================

📊 Sensor Reading:
   Temperature: 25.5°C
   Humidity: 60.2%
📤 Sending to backend...
   Payload: {"temperature":25.5,"humidity":60.2,...}
✅ Response: 201
```

✅ **ESP32 sekarang aktif dan mengirim data setiap 3 detik!**

---

## 🎯 LANGKAH 5: Uji Coba Sistem

### ✅ 5.1 Buka Frontend

Buka browser dan akses:
- **http://localhost:8080** (dari laptop)
- **http://192.168.1.28:8080** (dari HP di WiFi yang sama — otomatis Mobile View)

### ✅ 5.2 Cek Indikator Koneksi

Di pojok kanan atas header, ada indikator status:

| Indikator | Warna | Arti |
|-----------|-------|------|
| 🟢 **ESP32 Terhubung** | Hijau glow | Data diterima < 15 detik yang lalu |
| 🔴 **ESP32 Terputus** | Merah | Data terakhir sudah > 15 detik (ESP32 mati atau WiFi putus) |
| 🟡 **Menghubungkan...** | Kuning kedip | Loading pertama atau sedang reconnect |

### ✅ 5.3 Cek Klasifikasi Suhu

Data suhu akan otomatis diklasifikasikan:

| Rentang Suhu | Kategori | Emoji | Warna |
|-------------|----------|-------|-------|
| `< 18°C` | ❄️ Dingin | Biru |
| `18°C – 29°C` | 🍃 Sejuk | Hijau |
| `30°C – 35°C` | 🌶️ Panas | Kuning |
| `> 35°C` | 🔥 Panas Ekstrim | Merah |

### ✅ 5.4 Test Disconnect ESP32

1. Pastikan ESP32 terhubung → indikator 🟢
2. Cabut kabel USB ESP32 (atau matikan)
3. Tunggu **15 detik**
4. Indikator akan otomatis berubah menjadi 🔴 **"ESP32 Terputus"**
5. Colok ESP32 lagi
6. Indikator akan kembali 🟢 **"ESP32 Terhubung"**

### ✅ 5.5 Test API Langsung (via Swagger)

Buka **http://localhost:3000/api/docs** untuk dokumentasi API lengkap dengan fitur try-out.

### ✅ 5.6 Cek Database

Data sensor tersimpan di:
```
thermobloom-monitor-main/backend/thermobloom.db
```
Bisa dibuka dengan SQLite Browser.

---

## 🎯 LANGKAH 6: Mobile View

### ✅ 6.1 Dari HP Beneran

1. Colok HP ke **WiFi yang SAMA** dengan laptop
2. Buka browser → ketik: `http://192.168.1.28:8080`
3. Halaman otomatis menyesuaikan tampilan **Mobile View**

### ✅ 6.2 Dari Chrome DevTools

1. Buka `http://localhost:8080`
2. Tekan **F12 → Ctrl+Shift+M** (toggle device toolbar)
3. Pilih device (iPhone, Pixel, dll)
4. Refresh halaman

### ✅ 6.3 Perbedaan Mobile vs Desktop

| Fitur | Desktop | Mobile |
|-------|---------|--------|
| Chart riwayat 4 jam | ✅ | ❌ |
| Tabel riwayat 10 data | ✅ | ❌ |
| Statistik suhu (min/avg/max) | ✅ | ❌ |
| Card perangkat (ID, lokasi, uptime) | ✅ | ❌ |
| 5 pengukuran terakhir | ❌ | ✅ |
| Export CSV | ✅ | ✅ |
| Indikator koneksi ESP32 | ✅ | ✅ |

---

## 🔧 Troubleshooting

### ❌ Backend tidak bisa start
```powershell
# Cek apakah port 3000 sudah dipakai
netstat -ano | findstr :3000

# Jika ada, kill process
taskkill /F /PID <PID>

# Restart backend
npm run start:dev
```

### ❌ Frontend tidak bisa connect ke backend
- Cek file `.env` — pastikan:
  ```env
  VITE_SENSOR_API_URL=http://localhost:3000/api/sensor
  ```
- Pastikan backend sudah running di port 3000
- Cek browser console (F12) untuk error CORS

### ❌ ESP32 tidak bisa konek WiFi
- Cek SSID dan password (huruf besar/kecil harus sesuai)
- **ESP32 hanya support 2.4GHz WiFi**, bukan 5GHz
- Cek jarak ESP32 ke router WiFi

### ❌ ESP32 tidak bisa kirim data ke backend
- Cek IP backend di kode ESP32 (harus IP komputer yang benar)
- Cek firewall Windows — allow port 3000
- Test dari browser: `http://192.168.1.50:3000/api/sensor/latest`
- Pastikan ESP32 dan komputer di **WiFi yang SAMA**

### ❌ Indikator selalu merah (ESP32 Terputus)
- Pastikan backend berjalan
- Pastikan file `.env` sudah benar
- Cek apakah ESP32 mengirim data (lihat Serial Monitor)
- Cek apakah ada data di database (cek `thermobloom.db`)

### ❌ DHT22 baca NaN (error sensor)
- Cek wiring: VCC, GND, Data
- Tambahkan resistor 10kΩ antara Data dan VCC
- Pastikan library DHT sudah terinstall

### ❌ Frontend error build
```powershell
npm run build
```
Jika ada error, pastikan semua file TypeScript tidak ada error.

---

## ✅ Checklist Sukses

- [ ] Backend NestJS running di **http://localhost:3000**
- [ ] Frontend React running di **http://localhost:8080**
- [ ] ESP32 connected ke WiFi
- [ ] ESP32 POST data ke backend (Response 201)
- [ ] Indikator frontend 🟢 **ESP32 Terhubung**
- [ ] Data suhu & kelembapan muncul di dashboard
- [ ] Chart update setiap 3 detik
- [ ] Klasifikasi suhu muncul (❄️🍃🌶️🔥)
- [ ] Export CSV berfungsi
- [ ] Mobile view berfungsi (dari HP atau DevTools)
- [ ] Indikator berubah 🔴 saat ESP32 dicabut
- [ ] Indikator kembali 🟢 saat ESP32 dicolok lagi

---

## 📊 Arsitektur File

```
thermobloom-monitor-main/
├── .env                          # Konfigurasi API URL
├── ESP32_DHT22_NESTJS.ino        # Program ESP32
├── HOW_TO_RUN.md                 # Panduan ini
├── backend/
│   ├── src/
│   │   ├── main.ts               # Entry point backend
│   │   ├── app.module.ts          # Module utama
│   │   ├── domain/entities/       # Entity TypeORM (sensor-reading.entity.ts)
│   │   ├── application/
│   │   │   ├── dto/               # DTO & validasi
│   │   │   └── services/          # Business logic (sensor.service.ts)
│   │   └── infrastructure/
│   │       ├── http/              # Controller (sensor.controller.ts)
│   │       └── filters/           # Global exception filter
│   └── package.json
├── src/
│   ├── pages/Index.tsx            # Halaman utama dashboard
│   ├── lib/
│   │   ├── sensorApi.ts           # Fetch ke backend BFF endpoint
│   │   └── sensorStatus.ts        # Klasifikasi suhu (dingin/sejuk/panas/ekstrem)
│   └── components/                # UI components
└── package.json
```

---

## 🎉 SELESAI!

Sistem ThermoBloom sekarang **100% operational**:

```
ESP32 (DHT22) ──[3s]──→ NestJS Backend ──[3s]──→ React Frontend
     ↓                        ↓                        ↓
  Baca sensor            Simpan ke SQLite         Tampilkan di browser
                                                   + Indikator koneksi 🟢/🔴
                                                   + Klasifikasi suhu ❄️🍃🌶️🔥
                                                   + Auto-detect mobile/desktop
```

**Kecepatan update end-to-end: ~6 detik** (ESP32 kirim tiap 3 detik + frontend polling tiap 3 detik).

### Tentang Klasifikasi Suhu
| Kondisi | Range | Emoji |
|---------|-------|-------|
| ❄️ Dingin | < 18°C | Biru |
| 🍃 Sejuk | 18°C – 29°C | Hijau |
| 🌶️ Panas | 30°C – 35°C | Kuning |
| 🔥 Panas Ekstrim | > 35°C | Merah |

### Fitur Lengkap
- ✅ Real-time dari ESP32/DHT22 (tanpa simulasi)
- ✅ Indikator koneksi ESP32 (connect/disconnect otomatis)
- ✅ Desktop View dengan chart, tabel & statistik
- ✅ Mobile View dengan 5 data terakhir (auto-detect)
- ✅ Export data ke CSV
- ✅ Klasifikasi suhu otomatis (4 kategori)
- ✅ Swagger API documentation
- ✅ Retry otomatis jika koneksi gagal
- ✅ Database SQLite (data persist)

**Happy Monitoring! 🌡️🌿**