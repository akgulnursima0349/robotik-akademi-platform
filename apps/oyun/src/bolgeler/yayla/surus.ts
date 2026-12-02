/* Büyük mBot yolculuğu: çizgi izleme benzetimi önceden hesaplanır, gerçek zamanda oynatılır.
   Kahraman ve Karabaş robotun üstünde, kamera arkadan izler. */
import * as THREE from "three";
import { calistir, YAYLA_PISTI, type Kural, type Sonuc } from "../../lab/cizgi";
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
  constructor(private yayla: Yayla, program: Kural[], private oyuncu: Karakter, private kopek: Karabas, private kontrol: Kontrol) {
    this.sonuc = calistir(YAYLA_PISTI, program, 120);
    kopek.oynat("Idle");
  }
  /** her kare; yolculuk bittiği karede true döner */
  guncelle(dt: number): boolean {
    this.t += dt;
    const iz = this.sonuc.iz, i = Math.min(iz.length - 1, Math.floor(this.t / KAYIT_ARALIGI)), d = iz[i];
    this.yayla.mbotKoy(d);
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
    const n = s.sonuc === "kural-yok" ? "Büyük mBot karla kapanmış bir kesikte durdu: iki göz de beyaz gördü ve bu durum için kural yoktu."
      : s.sonuc === "cikti" ? "Büyük mBot uzun bir virajda izden çıktı." : "Büyük mBot yolda takıldı.";
    return `${n} Yolun %${Math.round(s.ilerleme * 100)} kadarı geçildi. Programına dönüp düzelt.`;
  }
}
