#include <SPI.h>
#include <LoRa.h>

void setup() {
  Serial.begin(115200);
  LoRa.setPins(7, 10, 3);   // NSS, RST, DIO0
  if (!LoRa.begin(433E6)) {
    Serial.println("LoRa başlamadı");
    while (1);
  }
  Serial.println("LoRa hazır");
}

void loop() {
  LoRa.beginPacket();
  LoRa.print("merhaba ");
  LoRa.print(millis());
  LoRa.endPacket();
  delay(2000);
}