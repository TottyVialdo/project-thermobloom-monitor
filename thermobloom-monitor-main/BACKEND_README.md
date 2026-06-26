# ThermoBloom - Complete System Documentation

## 🎯 Project Overview

**ThermoBloom** adalah sistem monitoring suhu dan kelembapan real-time menggunakan:
- **Hardware**: ESP32 + DHT22 Sensor
- **Backend**: NestJS + TypeORM + SQLite
- **Frontend**: React + Vite + Tailwind CSS
- **Architecture**: Clean Layering + BFF Pattern

## 📋 Requirements Compliance

### 1. ✅ Arsitektur Backend - Clean Layering
```
Domain Layer
  └── entities/sensor-reading.entity.ts

Application Layer
  ├── dto/sensor-reading.dto.ts
  └── services/sensor.service.ts

Infrastructure Layer
  ├── http/sensor.controller.ts
  └── filters/global-exceptions.filter.ts
```

### 2. ✅ Integrasi API - REST + Swagger
- Auto-generated Swagger documentation
- OpenAPI 3.0 compliant
- Request/Response validation
- Interactive API testing

### 3. ✅ Frontend Lintas Platform
- Responsive design (Mobile & Desktop)
- React 18 + TypeScript
- Vite build tool
- Tailwind CSS styling

### 4. ✅ Fitur Utama (BFF Pattern)
- **Web BFF**: `/api/sensor/web` - Full dashboard dengan history 48 readings
- **Mobile BFF**: `/api/sensor/mobile` - Simplified view dengan 5 readings terakhir
- Real-time updates setiap 5 detik

### 5. ✅ Error Handling - Global Exception Filter
- Consistent error response format
- HTTP status codes
- Timestamp & error codes
- No stack traces exposed to client

## 🚀 Quick Start

### Option 1: Full Stack (Recommended)

#### Terminal 1 - Backend (NestJS)
```powershell
cd backend
npm install
npm run start:dev
```
Backend running at: **http://localhost:3000**

#### Terminal 2 - Frontend (Vite)
```powershell
npm run dev
```
Frontend running at: **http://localhost:8080**

#### Terminal 3 - ESP32 (Arduino IDE)
1. Upload `ESP32_DHT22_NESTJS.ino`
2. Buka Serial Monitor (115200 baud)
3. Pastikan WiFi connected

### Option 2: Frontend Only (Demo Mode)
```powershell
npm run dev
```
Frontend akan menggunakan data simulasi jika backend tidak terhubung.

## 📁 Project Structure

```
thermobloom-monitor-main/
├── backend/                          # NestJS Backend
│   ├── src/
│   │   ├── domain/
│   │   │   └── entities/
│   │   │       └── sensor-reading.entity.ts
│   │   ├── application/
│   │   │   ├── dto/
│   │   │   │   └── sensor-reading.dto.ts
│   │   │   └── services/
│   │   │       └── sensor.service.ts
│   │   ├── infrastructure/
│   │   │   ├── http/
│   │   │   │   └── sensor.controller.ts
│   │   │   └── filters/
│   │   │       └── global-exceptions.filter.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── SETUP_GUIDE.md
│
├── src/                              # React Frontend
│   ├── lib/
│   │   ├── sensorApi.ts             # API client (BFF integration)
│   │   └── sensorStatus.ts          # Status logic
│   ├── components/
│   │   ├── StatusCard.tsx           # Main display card
│   │   ├── SensorChart.tsx          # Recharts visualization
│   │   └── ...
│   └── pages/
│       └── Index.tsx                # Main page
│
├── ESP32_DHT22_NESTJS.ino           # ESP32 firmware
├── .env                              # Frontend config
└── package.json                      # Frontend dependencies
```

## 🔌 ESP32 Configuration

### Hardware Setup
```
ESP32 Pinout:
  - DHT22 Data Pin: GPIO 4
  - VCC: 3.3V atau 5V
  - GND: GND
```

### Software Setup
1. Install libraries di Arduino IDE:
   - DHT sensor library by Adafruit
   - Adafruit Unified Sensor

2. Upload `ESP32_DHT22_NESTJS.ino`

3. Configure:
   ```cpp
   const char* ssid = "NAMA_WIFI_KAMU";
   const char* password = "PASSWORD_WIFI";
   const char* serverUrl = "http://IP_KOMPUTER:3000/api/sensor/reading";
   ```

4. Open Serial Monitor (115200 baud) untuk debug

## 📡 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Swagger UI
```
http://localhost:3000/api/docs
```

### Endpoints

#### POST /sensor/reading
**ESP32 endpoint untuk kirim data**
```json
Request:
{
  "temperature": 25.5,
  "humidity": 60.2,
  "deviceId": "ESP32-DHT22-001",
  "location": "Greenhouse Utama"
}

Response (201):
{
  "id": "uuid",
  "temperature": 25.5,
  "humidity": 60.2,
  "deviceId": "ESP32-DHT22-001",
  "location": "Greenhouse Utama",
  "timestamp": "2026-06-26T04:00:00.000Z"
}
```

#### GET /sensor/latest
**Ambil reading terbaru**
```json
Response (200):
{
  "id": "uuid",
  "temperature": 25.5,
  "humidity": 60.2,
  "deviceId": "ESP32-DHT22-001",
  "location": "Greenhouse Utama",
  "timestamp": "2026-06-26T04:00:00.000Z"
}
```

#### GET /sensor/web
**Web BFF - Full payload untuk desktop**
```json
Response (200):
{
  "source": "web",
  "current": { ... },
  "history": [ ... ],  // 48 readings
  "stats": {
    "min": 22.5,
    "max": 28.3,
    "avg": 25.4,
    "minH": 55.0,
    "maxH": 75.0,
    "avgH": 65.2
  },
  "device": {
    "id": "TB-001",
    "location": "Greenhouse Utama",
    "uptimeHours": 128
  }
}
```

#### GET /sensor/mobile
**Mobile BFF - Simplified payload**
```json
Response (200):
{
  "source": "mobile",
  "current": { ... },
  "recent": [ ... ],  // 5 readings terakhir
  "device": {
    "id": "TB-001",
    "location": "Greenhouse Utama"
  }
}
```

## 🎨 Frontend Features

### Desktop View
- Large status card dengan animasi
- 4-hour history chart (Recharts)
- Statistics panel (Min/Max/Avg)
- Device information
- History table (10 latest)
- CSV export button

### Mobile View
- Compact status card
- 5 latest readings
- Export button
- Touch-friendly UI

### Temperature Status
- ❄️ **Cold** (<18°C): Ice particles animation
- 🍃 **Normal** (18-30°C): Leaf particles animation
- 🌶️ **Warning** (30-35°C): Small fire particles
- 🔥 **Danger** (>35°C): Large fire particles + heat haze

### Humidity Status
- 💧 **Lembap** (>75%)
- ✨ **Nyaman** (40-75%)
- 🏜️ **Kering** (<40%)

## 🧪 Testing

### 1. Test Backend
```powershell
# Health check
curl http://localhost:3000/api/sensor/latest

# Send test data
curl -X POST http://localhost:3000/api/sensor/reading `
  -H "Content-Type: application/json" `
  -d "{\"temperature\":25.5,\"humidity\":60.2}"

# Get web payload
curl http://localhost:3000/api/sensor/web

# Get mobile payload
curl http://localhost:3000/api/sensor/mobile
```

### 2. Test ESP32
- Upload code ke ESP32
- Buka Serial Monitor
- Verify:
  - ✅ WiFi connected
  - ✅ IP address shown
  - ✅ Data sent successfully (HTTP 201)
  - ✅ Response from backend

### 3. Test Frontend
1. Buka http://localhost:8080
2. Verify:
   - ✅ Data muncul (jika backend running)
   - ✅ Fallback ke simulasi (jika backend offline)
   - ✅ Chart update setiap 6 detik
   - ✅ Responsive di mobile & desktop
   - ✅ Demo mode toggle bekerja

## 🐛 Troubleshooting

### Backend Issues
```powershell
# Port 3000 sudah dipakai?
netstat -ano | findstr :3000
taskkill /F /PID <pid>

# Database corrupt?
# Delete backend/thermobloom.db dan restart
```

### ESP32 Issues
- WiFi credentials salah? → Cek Serial Monitor
- IP backend salah? → Cek `ipconfig` di Windows
- Firewall blocking? → Allow port 3000 di Windows Firewall
- DHT22 error? → Cek wiring (VCC, GND, Data GPIO4)

### Frontend Issues
- CORS error? → Backend sudah di-configure CORS
- Data tidak update? → Cek Network tab di browser DevTools
- Chart kosong? → Tunggu beberapa detik untuk data masuk

## 📊 Data Flow Diagram

```
┌─────────────┐
│   ESP32     │
│  + DHT22    │
└──────┬──────┘
       │ HTTP POST (5s)
       │ {"temp": 25.5, "hum": 60.2}
       ▼
┌─────────────────────┐
│   NestJS Backend    │
│   Port: 3000        │
│                     │
│  ┌───────────────┐  │
│  │  Controller   │  │
│  │  /sensor/*    │  │
│  └───────┬───────┘  │
│          │          │
│  ┌───────▼───────┐  │
│  │   Service     │  │
│  │ (Business Log)│  │
│  └───────┬───────┘  │
│          │          │
│  ┌───────▼───────┐  │
│  │   TypeORM     │  │
│  │  (SQLite)     │  │
│  └───────┬───────┘  │
└──────────┼──────────┘
           │
           │ Query
           ▼
┌─────────────────────┐
│  React Frontend     │
│  Port: 8080         │
│                     │
│  ┌───────────────┐  │
│  │  sensorApi.ts │  │
│  │  (BFF Client) │  │
│  └───────┬───────┘  │
│          │          │
│  ┌───────▼───────┐  │
│  │  Components   │  │
│  │  - StatusCard │  │
│  │  - Chart      │  │
│  │  - Animations │  │
│  └───────────────┘  │
└─────────────────────┘
```

## 🎯 Key Features Implemented

### Backend (NestJS)
- ✅ Clean Layering Architecture
- ✅ REST API dengan Swagger documentation
- ✅ Global Exception Filter
- ✅ Input validation (class-validator)
- ✅ SQLite database dengan TypeORM
- ✅ BFF endpoints (Web & Mobile)
- ✅ CORS configuration
- ✅ Error handling yang konsisten

### Frontend (React)
- ✅ Real-time data fetching (6s interval)
- ✅ Responsive design (Mobile & Desktop)
- ✅ Animated UI dengan Framer Motion
- ✅ Data visualization dengan Recharts
- ✅ Demo mode untuk testing
- ✅ CSV export functionality
- ✅ Fallback ke simulasi jika backend offline
- ✅ Retry mechanism (3x dengan exponential backoff)

### Hardware (ESP32)
- ✅ WiFi connectivity
- ✅ DHT22 sensor reading
- ✅ HTTP POST ke backend
- ✅ Auto-reconnect WiFi
- ✅ Error handling & logging
- ✅ Configurable interval (5 detik)

## 📝 Environment Variables

### Frontend (.env)
```env
VITE_SENSOR_API_URL=http://localhost:3000/api/sensor
```

### Backend (optional .env)
```env
PORT=3000
```

## 🔒 Security & Best Practices

- Input validation di semua endpoint
- CORS restricted ke specific origins
- No sensitive data di error messages
- SQL injection protection (TypeORM)
- Type safety dengan TypeScript
- Error handling yang konsisten

## 🚀 Production Deployment

### Backend
```powershell
npm run build
npm run start:prod
```

### Frontend
```powershell
npm run build
# Deploy dist/ folder ke hosting
```

### ESP32
- Ganti WiFi credentials
- Ganti server URL ke IP production
- Set static IP untuk ESP32 (optional)

## 📚 Dependencies

### Backend
- @nestjs/core, @nestjs/common
- @nestjs/typeorm, @nestjs/swagger
- typeorm, sqlite3
- class-validator, class-transformer

### Frontend
- react, react-dom
- vite, typescript
- tailwindcss
- framer-motion
- recharts
- @tanstack/react-query
- lucide-react

### ESP32
- WiFi (built-in)
- HTTPClient (built-in)
- DHT sensor library

## 🎓 Learning Resources

- NestJS: https://nestjs.com
- TypeORM: https://typeorm.io
- React: https://react.dev
- Vite: https://vitejs.dev
- ESP32: https://docs.espressif.com

---

**Status**: ✅ Ready for Production  
**Last Updated**: 2026  
**Version**: 1.0.0