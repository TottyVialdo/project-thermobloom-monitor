#include <AM2302-Sensor.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Adafruit_Sensor.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);

const char* ssid = "iPhone";
const char* password = "totty654";

WebServer server(80);

void setup() {
  Serial.begin(115200);

  dht.begin();

  WiFi.begin(ssid, password);

  Serial.print("Connecting");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi Connected");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());

  server.on("/sensor", HTTP_GET, []() {

    server.sendHeader("Access-Control-Allow-Origin", "*");

    float temperature = dht.readTemperature();
    float humidity = dht.readHumidity();

    if (isnan(temperature) || isnan(humidity)) {
      server.send(
        500,
        "application/json",
        "{\"error\":\"DHT22 read failed\"}"
      );
      return;
    }

    String json =
      "{\"temperature\":" +
      String(temperature,1) +
      ",\"humidity\":" +
      String(humidity,1) +
      "}";

    server.send(200, "application/json", json);
  });

  server.begin();
}

void loop() {
  server.handleClient();
}