# ThermoBloom Backend - Setup Guide

## 📋 Prerequisites

- Node.js 18+ dan npm
- ESP32 dengan sensor DHT22
- WiFi network (ESP32 dan komputer harus di jaringan yang sama)

## 🚀 Installation & Running

### 1. Install Dependencies
```powershell
cd backend
npm install
```

### 2. Start Backend Server
```powershell
# Development mode (auto-reload)
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

Backend akan berjalan di: **http://localhost:3000**

### 3. Access Swagger Documentation
Buka browser: **http://localhost:3000/api/docs**

## 🔌 ESP32 Setup

### 1. Install Arduino IDE Libraries
- WiFi (built-in ESP32)
- HTTPClient (built-in ESP32)
- DHT sensor library by Adafruit

### 2. Upload Code
1. Buka `ESP32_DHT22_NESTJS.ino` di Arduino IDE
2. Ganti WiFi credentials:
   ```cpp
   const char* ssid = "NAMA_WIFI_KAMU";
   const char* password = "PASSWORD_WIFI_KAMU";
   ```
3. Ganti IP backend (cek IP komputer dengan `ipconfig`):
   ```cpp
   const char* serverUrl = "http://192.168.1.100:3000/api/sensor/reading";
   ```
4. Upload ke ESP32
5. Buka Serial Monitor (115200 baud) untuk melihat IP ESP32

### 3. Test ESP32
- Buka Serial Monitor
- Pastikan WiFi connected
- Pastikan data terkirim ke backend (response 201)

## 📡 API Endpoints

### ESP32 Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sensor/reading` | Kirim data sensor dari ESP32 |

### Web BFF Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sensor/web` | Full payload untuk desktop (history 48 readings + stats) |
| GET | `/api/sensor/mobile` | Simplified payload untuk mobile (5 readings terakhir) |

### Utility Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sensor/latest` | Ambil reading terbaru |
| GET | `/api/sensor/history?limit=48` | Ambil history (default 48) |
| GET | `/api/sensor/stats` | Ambil statistik (min/max/avg) |

## 🔄 Update Frontend

Ubah file `.env` di root project:
```env
# Ganti dengan IP backend NestJS
VITE_SENSOR_API_URL=http://192.168.1.100:3000/api/sensor
```

## 🏗️ Clean Layering Architecture

```
backend/src/
├── domain/
│   └── entities/
│       └── sensor-reading.entity.ts      # Entity definition
├── application/
│   ├── dto/
│   │   └── sensor-reading.dto.ts         # DTOs & validation
│   └── services/
│       └── sensor.service.ts             # Business logic
└── infrastructure/
    ├── http/
    │   └── sensor.controller.ts          # HTTP controllers
    └── filters/
        └── global-exceptions.filter.ts   # Error handling
```

## 🎯 Fitur Utama

### 1. Clean Layering ✅
- **Domain**: Entities (SensorReading)
- **Application**: Services & DTOs
- **Infrastructure**: Controllers & Filters

### 2. REST API dengan Swagger ✅
- Auto-generated documentation
- Request/Response schemas
- Try-it-out functionality

### 3. Global Exception Filter ✅
- Consistent error format
- HTTP status codes
- Timestamp & error codes

### 4. BFF Pattern ✅
- `/api/sensor/web` - Desktop view (rich data)
- `/api/sensor/mobile` - Mobile view (simplified)

### 5. Real-time Data ✅
- ESP32 sends data every 5 seconds
- SQLite database for persistence
- 48 readings history (4 hours at 5min intervals)

## 🐛 Troubleshooting

### Backend tidak start
```powershell
# Check port 3000
netstat -ano | findstr :3000

# Kill process if needed
taskkill /F /PID <pid>
```

### ESP32 tidak bisa konek
- Pastikan WiFi credentials benar
- Pastikan ESP32 dan komputer di network yang sama
- Cek firewall (allow port 3000)
- Test dengan browser: `http://192.168.1.100:3000/api/sensor/latest`

### CORS Error
- Backend sudah di-configure CORS untuk localhost:8080
- Jika frontend di port lain, tambahkan di `main.ts`

### Database Error
- SQLite file akan auto-create di `backend/thermobloom.db`
- Jika corrupt, delete file dan restart backend

## 📊 Data Flow

```
ESP32 (DHT22)
    ↓ [HTTP POST every 5s]
NestJS Backend (Port 3000)
    ↓ [Save to SQLite]
Database (thermobloom.db)
    ↓ [Query]
Frontend (React - Port 8080)
    ↓ [Display]
User sees real-time temperature & humidity
```

## 🎓 Testing

### Test dengan curl
```powershell
# Send test data
curl -X POST http://localhost:3000/api/sensor/reading `
  -H "Content-Type: application/json" `
  -d "{\"temperature\":25.5,\"humidity\":60.2,\"deviceId\":\"TEST\",\"location\":\"Lab\"}"

# Get latest
curl http://localhost:3000/api/sensor/latest

# Get web payload
curl http://localhost:3000/api/sensor/web

# Get mobile payload
curl http://localhost:3000/api/sensor/mobile
```

### Test dengan Postman/Thunder Client
1. Import dari Swagger: http://localhost:3000/api/docs
2. Test POST /api/sensor/reading
3. Test GET endpoints

## 📝 Environment Variables

Backend mendukung:
```env
PORT=3000  # Default: 3000
```

## 🔒 Security Notes

- CORS hanya allow origin tertentu
- Input validation dengan class-validator
- SQL injection protection (TypeORM parameterized queries)
- Global exception handling (no stack traces to client)

## 🚀 Production Deployment

### Build
```powershell
npm run build
```

### Start
```powershell
npm run start:prod
```

### Recommended
- Gunakan PM2 untuk process management
- Setup reverse proxy (Nginx)
- Enable HTTPS
- Use PostgreSQL instead of SQLite untuk production

---

**Dibuat untuk**: Tugas RPL - ThermoBloom  
**Backend**: NestJS + TypeORM + SQLite  
**Frontend**: React + Vite + Tailwind  
**Hardware**: ESP32 + DHT22  
**Tahun**: 2026