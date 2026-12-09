/* Oyunun tanıdığı Arduino kitaplıkları: hangi başlık hangi sınıfı ve sabitleri getirir, sınıfların metotları kaç argüman alır.
   Davranışın kendisi karttadır (kart.ts): DHT ortamdan okur, motorlar robotu sürer. */

export interface SinifTanimi {
  /** kurucu argüman sayısı [en az, en çok] */
  kurucu: [number, number];
  /** metot adı → [en az, en çok] argüman */
  metotlar: Record<string, [number, number]>;
  /** nokta ile okunan üyeler: ad → "int" ya da başka bir sınıfın adı (IrReceiver.decodedIRData.command) */
  uyeler?: Record<string, string>;
}
export interface KitaplikTanimi {
  siniflar: Record<string, SinifTanimi>; sabitler: Record<string, number>;
  /** kitaplığın hazır kurduğu nesneler: ad → sınıf (IRremote'un IrReceiver'ı gibi) */
  kuresel?: Record<string, string>;
}

export const KITAPLIKLAR: Record<string, KitaplikTanimi> = {
  /* Adafruit DHT sensor library */
  "DHT.h": {
    siniflar: { DHT: { kurucu: [2, 3], metotlar: { begin: [0, 1], readTemperature: [0, 2], readHumidity: [0, 1], computeHeatIndex: [2, 3] } } },
    sabitler: { DHT11: 11, DHT12: 12, DHT21: 21, DHT22: 22, AM2301: 21 }
  },
  /* Arduino Servo kitaplığı: herhangi bir dijital pinden servo sürer */
  "Servo.h": {
    siniflar: { Servo: { kurucu: [0, 0], metotlar: { attach: [1, 3], write: [1, 1], writeMicroseconds: [1, 1], read: [0, 0], attached: [0, 0], detach: [0, 0] } } },
    sabitler: {}
  },
  /* LiquidCrystal_I2C (Frank de Brabander): I2C modüllü 16×2 LCD */
  "LiquidCrystal_I2C.h": {
    siniflar: { LiquidCrystal_I2C: { kurucu: [3, 3], metotlar: { init: [0, 0], begin: [0, 3], backlight: [0, 0], noBacklight: [0, 0], clear: [0, 0], home: [0, 0], setCursor: [2, 2], print: [1, 2], display: [0, 0], noDisplay: [0, 0], cursor: [0, 0], noCursor: [0, 0], blink: [0, 0], noBlink: [0, 0] } } },
    sabitler: {}
  },
  /* IRremote 4.x: kızılötesi alıcı; kitaplık IrReceiver nesnesini kendisi kurar */
  "IRremote.hpp": {
    siniflar: {
      IRrecv: { kurucu: [0, 1], metotlar: { begin: [1, 3], decode: [0, 0], resume: [0, 0], start: [0, 0], stop: [0, 0], available: [0, 0] }, uyeler: { decodedIRData: "IRData" } },
      IRData: { kurucu: [0, 0], metotlar: {}, uyeler: { command: "int", address: "int", protocol: "int" } }
    },
    sabitler: { ENABLE_LED_FEEDBACK: 1, DISABLE_LED_FEEDBACK: 0, USE_DEFAULT_FEEDBACK_LED_PIN: 0, NEC: 8 },
    kuresel: { IrReceiver: "IRrecv" }
  },
  /* mBot (mCore) kitaplığı: mBlock'un Arduino kipinde ürettiği kodun kullandığı kısım */
  "MeMCore.h": {
    siniflar: {
      MeDCMotor: { kurucu: [1, 1], metotlar: { run: [1, 1], stop: [0, 0] } },
      MeLineFollower: { kurucu: [1, 1], metotlar: { readSensors: [0, 0], readSensor1: [0, 0], readSensor2: [0, 0] } },
      MeUltrasonicSensor: { kurucu: [1, 1], metotlar: { distanceCm: [0, 1] } }
    },
    sabitler: { M1: 9, M2: 10, PORT_1: 1, PORT_2: 2, PORT_3: 3, PORT_4: 4, S1_IN_S2_IN: 0, S1_IN_S2_OUT: 1, S1_OUT_S2_IN: 2, S1_OUT_S2_OUT: 3 }
  }
};
/** başlık dosyalarının eşdeğer yazımları */
export const BASLIK_ESLERI: Record<string, string> = { "MeMCore.h": "MeMCore.h", "MeOrion.h": "MeMCore.h", "DHT.h": "DHT.h", "Servo.h": "Servo.h", "LiquidCrystal_I2C.h": "LiquidCrystal_I2C.h", "IRremote.hpp": "IRremote.hpp", "IRremote.h": "IRremote.hpp", "Arduino.h": "Arduino.h", "Wire.h": "Wire.h", "SoftwareSerial.h": "SoftwareSerial.h" };
/** eklenmesi zararsız, ama oyunda işlevi olmayan başlıklar */
export const ETKISIZ_BASLIKLAR = new Set(["Arduino.h", "Wire.h", "SoftwareSerial.h", "Arduino_FreeRTOS.h"]);

/** bütün bilinen sınıflar → başlık (eksik #include mesajı için) */
export const BILINEN_SINIFLAR = new Map<string, string>(Object.entries(KITAPLIKLAR).flatMap(([b, k]) => Object.keys(k.siniflar).map((s) => [s, b] as [string, string])));
