# ThermoBloom Monitor

Proyek ini adalah sistem monitoring suhu dan kelembapan berbasis web yang terhubung ke sensor DHT22 yang dipasang pada ESP32. Aplikasi menampilkan data secara real-time di browser dan dapat dipakai untuk kebutuhan tugas akhir/presentasi.

## Fitur utama
- Monitoring suhu dan kelembapan secara real-time
- Tampilan dashboard yang informatif untuk desktop dan mobile
- Integrasi dengan ESP32/DHT22 melalui endpoint HTTP JSON
- Fallback ke data simulasi jika sensor belum terhubung
- Export data ke CSV

## Spesifikasi alat
- ESP32
- DHT22
- Wi-Fi lokal

## Konfigurasi
1. Salin file .env.example menjadi .env
2. Isi nilai VITE_SENSOR_API_URL dengan alamat IP ESP32 Anda, misalnya:
   VITE_SENSOR_API_URL=http://192.168.1.50:80
3. Jalankan aplikasi dengan npm install lalu npm run dev

## Contoh endpoint ESP32
ESP32 dapat mengirim data JSON pada endpoint /sensor dengan format:
{
  "temperature": 24.3,
  "humidity": 56.7
}

## Contoh sketch ESP32
File contoh sketch tersedia di ESP32_DHT22_EXAMPLE.ino

## Struktur proyek
- src/pages/Index.tsx : halaman utama dashboard
- src/lib/sensorApi.ts : logika pembacaan sensor dan fallback data
- src/components : komponen UI monitoring

## Catatan presentasi
Project ini siap dipakai untuk demo dan laporan karena menampilkan alur kerja mulai dari sensor hardware, pengiriman data, hingga visualisasi di web.
