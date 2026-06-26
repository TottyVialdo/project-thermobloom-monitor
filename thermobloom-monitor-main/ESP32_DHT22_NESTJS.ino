#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

// ============ KONFIGURASI WIFI ============
const char* ssid = "NAMA_WIFI_KAMU";
const char* password = "PASSWORD_WIFI_KAMU";

// ============ KONFIGURASI DHT22 ============
#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

// ============ KONFIGURASI BACKEND ============
// Ganti dengan IP address laptop/komputer yang menjalankan NestJS
// Bisa cek IP dengan command: ipconfig (Windows) atau ifconfig (Linux/Mac)
const char* serverUrl = "http://192.168.1.100:3000/api/sensor/reading";

// ============ KONFIGURASI DEVICE ============
const char* deviceId = "ESP32-DHT22-001";
const char* location = "Greenhouse Utama";

// ============ VARIABEL ============
unsigned long lastReading = 0;
const unsigned long readingInterval = 3000; // Kirim data setiap 3 detik

void setup() {
  Serial.begin(115200);
  Serial.println("\n\n=================================");
  Serial.println("🚀 ThermoBloom ESP32 Starting...");
  Serial.println("=================================");

  // Inisialisasi DHT22
  dht.begin();
  Serial.println("✅ DHT22 initialized");

  // Koneksi WiFi
  WiFi.begin(ssid, password);
  Serial.print("📡 Connecting to WiFi");
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi Connected!");
    Serial.print("📍 IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("🔗 Server URL: ");
    Serial.println(serverUrl);
  } else {
    Serial.println("\n❌ WiFi Connection Failed!");
    Serial.println("⚠️  Will retry in loop...");
  }
  
  Serial.println("=================================\n");
}

void loop() {
  // Cek koneksi WiFi
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ WiFi disconnected, reconnecting...");
    WiFi.begin(ssid, password);
    delay(5000);
    return;
  }

  // Kirim data sesuai interval
  unsigned long currentMillis = millis();
  if (currentMillis - lastReading >= readingInterval) {
    lastReading = currentMillis;
    sendSensorData();
  }

  delay(100);
}

void sendSensorData() {
  // Baca sensor DHT22
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  // Validasi pembacaan
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("❌ Failed to read from DHT22 sensor!");
    return;
  }

  Serial.println("\n📊 Sensor Reading:");
  Serial.printf("   Temperature: %.1f°C\n", temperature);
  Serial.printf("   Humidity: %.1f%%\n", humidity);

  // Kirim ke backend NestJS
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");
    
    // Buat JSON payload
    String jsonPayload = "{";
    jsonPayload += "\"temperature\":" + String(temperature, 1) + ",";
    jsonPayload += "\"humidity\":" + String(humidity, 1) + ",";
    jsonPayload += "\"deviceId\":\"" + String(deviceId) + "\",";
    jsonPayload += "\"location\":\"" + String(location) + "\"";
    jsonPayload += "}";

    Serial.println("📤 Sending to backend...");
    Serial.println("   Payload: " + jsonPayload);

    // Kirim POST request
    int httpResponseCode = http.POST(jsonPayload);

    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.printf("✅ Response: %d\n", httpResponseCode);
      Serial.println("   Body: " + response);
    } else {
      Serial.printf("❌ Error: %s\n", http.errorToString(httpResponseCode).c_str());
    }

    http.end();
  } else {
    Serial.println("❌ WiFi not connected, skipping send");
  }
}