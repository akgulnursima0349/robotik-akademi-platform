/* Büyük mBot yolculuğu: çizgi izleme benzetimi önceden hesaplanır, gerçek zamanda oynatılır.
   Kahraman ve Karabaş robotun üstünde, kamera arkadan izler. */
import * as THREE from "three";
import { calistir, YAYLA_PISTI, type Sonuc } from "../../lab/cizgi";
import { kodKontrolcusu } from "../../lab/mbot/mbot";
import { lerpAci, type Kontrol } from "../../cekirdek/kontrol";
import type { Karakter } from "../../karakter/kahraman";
import type { Karabas } from "../../karakter/karabas";
import type { Yayla } from "./yayla";

/** benzetim kaydının adımı (saniye) */
const KAYIT_ARALIGI = 0.04;

export class Surus {
  readonly sonuc: Sonuc;
  t = 0;
  bitti = false;
  private ileri = new THREE.Vector3();
  /** kod: istasyonda yazılan mBot programı (Arduino C); yayla izinde baştan sona önceden benzetilir */
  constructor(private yayla: Yayla, kod: string, private oyuncu: Karakter, private kopek: Karabas, private kontrol: Kontrol) {
    let s: Sonuc;
    try { s = calistir(YAYLA_PISTI, kodKontrolcusu(kod), 120); }
    catch (h) { s = { sonuc: "hata", sure: 0, ilerleme: 0, iz: [calistir(YAYLA_PISTI, [], 0.001).iz[0]], sonKural: -1, gozler: ["siyah", "siyah"], hata: h instanceof Error ? h.message : String(h) }; }
    this.sonuc = s;
    kopek.oynat("Otur");
  }
  /** her kare; yolculuk bittiği karede true döner */
  guncelle(dt: number): boolean {
    this.t += dt;
    const iz = this.sonuc.iz, i = Math.min(iz.length - 1, Math.floor(this.t / KAYIT_ARALIGI)), d = iz[i];
    /* kayıtlar 0,04 sn arayla: aradaki konum ve açı yumuşatılır, robot ve kamera kare kare sıçramaz */
    const s2 = iz[Math.min(iz.length - 1, i + 1)], f = Math.min(1, this.t / KAYIT_ARALIGI - i);
    let fa = s2.a - d.a; fa = Math.atan2(Math.sin(fa), Math.cos(fa));
    this.yayla.mbotKoy({ x: d.x + (s2.x - d.x) * f, y: d.y + (s2.y - d.y) * f, a: d.a + fa * f });
    const m = this.yayla.buyukMbot.kok;
    for (const t of this.yayla.buyukMbot.tekerler) t.rotation.z -= ((d.vSol + d.vSag) / 2) * 0.24 * dt * 0.9;
    const ileri = this.ileri.set(Math.cos(-m.rotation.y), 0, Math.sin(-m.rotation.y));
    const o = this.oyuncu, k = this.kopek;
    o.kok.position.copy(m.position).addScaledVector(ileri, -0.2).setY(m.position.y + 1.72);
    o.kok.rotation.y = Math.atan2(ileri.x, ileri.z); o.hiz = 0;
    k.kok.position.copy(m.position).addScaledVector(ileri, 1.25).setY(m.position.y + 0.9);
    k.kok.rotation.y = o.kok.rotation.y; k.hedef.copy(k.kok.position);
    k.karistirici.update(dt);
    const hedefYaw = Math.atan2(-ileri.x, -ileri.z);
    this.kontrol.yaw = lerpAci(this.kontrol.yaw, hedefYaw, 1 - Math.exp(-dt * 2)); this.kontrol.pitch = 0.32; this.kontrol.uzaklik = 9;
    if (!this.bitti && i >= iz.length - 1) { this.bitti = true; return true; }
    return false;
  }
  get basarili() { return this.sonuc.sonuc === "tamam"; }
  /** başarısızlığın çocuğa anlatılan nedeni */
  get neden(): string {
    const s = this.sonuc;
    const ikisiBeyaz = s.gozler[0] === "beyaz" && s.gozler[1] === "beyaz";
    const n = s.sonuc === "hata" ? `Program hata verdi: ${s.hata}`
      : ikisiBeyaz && (s.sonuc === "durdu" || s.sonuc === "cikti") ? "Büyük mBot karla kapanmış bir kesikte yolunu kaybetti: iki göz de beyaz gördü."
      : s.sonuc === "cikti" ? "Büyük mBot uzun bir virajda izden çıktı." : "Büyük mBot yolda takıldı.";
    return `${n} Yolun %${Math.round(s.ilerleme * 100)} kadarı geçildi. Programına dönüp düzelt.`;
  }
}
