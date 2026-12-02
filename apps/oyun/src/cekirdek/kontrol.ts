/* Giriş (klavye, fare, dokunmatik) ve üçüncü şahıs kamera. */
import * as THREE from "three";
import { zeminYuksekligi } from "./zemin";

export const lerpAci = (a: number, b: number, t: number) => { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; };

/* ---------- kontroller ve kamera ---------- */
export class Kontrol {
  readonly tuslar = new Set<string>();
  yaw = Math.PI; pitch = 0.32; uzaklik = 6.2;
  joy = { x: 0, y: 0 };
  etkilesimIstegi = false;
  kilitli = false;
  /** ayarlardan: fare hassasiyeti ve dikey eksenin yönü */
  hassasiyet = 1; tersY = false;
  private gercekUzaklik = 6;
  constructor(readonly tuval: HTMLElement, joystick: HTMLElement, etkilesimDugmesi: HTMLElement) {
    addEventListener("keydown", (e) => {
      if ((e.target as HTMLElement).closest?.("input,textarea,select")) return;
      this.tuslar.add(e.code);
      if (!this.kilitli && (e.code === "KeyE" || e.code === "Enter")) this.etkilesimIstegi = true;
      if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
    });
    addEventListener("keyup", (e) => this.tuslar.delete(e.code));
    addEventListener("blur", () => this.tuslar.clear());
    let surukle: { x: number; y: number; id: number } | null = null;
    tuval.addEventListener("pointerdown", (e) => { surukle = { x: e.clientX, y: e.clientY, id: e.pointerId }; tuval.setPointerCapture(e.pointerId); });
    tuval.addEventListener("pointermove", (e) => {
      if (!surukle || e.pointerId !== surukle.id) return;
      this.yaw -= (e.clientX - surukle.x) * 0.006 * this.hassasiyet; this.pitch = Math.max(0.05, Math.min(1.1, this.pitch + (e.clientY - surukle.y) * 0.004 * this.hassasiyet * (this.tersY ? -1 : 1)));
      surukle.x = e.clientX; surukle.y = e.clientY;
    });
    tuval.addEventListener("pointerup", () => (surukle = null));
    tuval.addEventListener("wheel", (e) => { this.uzaklik = Math.max(3, Math.min(11, this.uzaklik + e.deltaY * 0.004)); }, { passive: true });
    /* dokunmatik joystick */
    const top = joystick.querySelector<HTMLElement>(".joy-top")!;
    let jid = -1, merkez = { x: 0, y: 0 };
    joystick.addEventListener("pointerdown", (e) => { jid = e.pointerId; joystick.setPointerCapture(jid); const r = joystick.getBoundingClientRect(); merkez = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; hareket(e); });
    const hareket = (e: PointerEvent) => {
      if (e.pointerId !== jid) return;
      let dx = e.clientX - merkez.x, dy = e.clientY - merkez.y; const d = Math.hypot(dx, dy), m = 48;
      if (d > m) { dx = (dx / d) * m; dy = (dy / d) * m; }
      this.joy = { x: dx / m, y: dy / m }; top.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    joystick.addEventListener("pointermove", hareket);
    const birak = () => { jid = -1; this.joy = { x: 0, y: 0 }; top.style.transform = ""; };
    joystick.addEventListener("pointerup", birak); joystick.addEventListener("pointercancel", birak);
    etkilesimDugmesi.addEventListener("click", () => (this.etkilesimIstegi = true));
  }
  /** kameraya göre hareket yönü ve koşu */
  girdi(): { yon: THREE.Vector3; kos: boolean } {
    if (this.kilitli) return { yon: new THREE.Vector3(), kos: false };
    const t = this.tuslar;
    let ileri = (t.has("KeyW") || t.has("ArrowUp") ? 1 : 0) - (t.has("KeyS") || t.has("ArrowDown") ? 1 : 0);
    let yan = (t.has("KeyD") || t.has("ArrowRight") ? 1 : 0) - (t.has("KeyA") || t.has("ArrowLeft") ? 1 : 0);
    ileri -= this.joy.y; yan += this.joy.x;
    const v = new THREE.Vector3(yan, 0, -ileri);
    if (v.lengthSq() > 1) v.normalize();
    v.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    return { yon: v, kos: t.has("ShiftLeft") || t.has("ShiftRight") || Math.hypot(this.joy.x, this.joy.y) > 0.92 };
  }
  /** engelSiniri: hedeften kameraya doğru, engele çarpmadan gidilebilecek en uzak mesafe */
  kamera(k: THREE.PerspectiveCamera, hedef: THREE.Vector3, dt: number, engelSiniri?: (h: THREE.Vector3, yon: THREE.Vector3, d: number) => number) {
    const h = hedef.clone().add(new THREE.Vector3(0, 1.45, 0));
    const yon = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch));
    const hedefUzaklik = engelSiniri ? Math.max(1.2, engelSiniri(h, yon, this.uzaklik)) : this.uzaklik;
    /* engelden kaçarken hızlı yaklaş, açılırken yavaş uzaklaş */
    this.gercekUzaklik += (hedefUzaklik - this.gercekUzaklik) * (1 - Math.exp(-dt * (hedefUzaklik < this.gercekUzaklik ? 20 : 3)));
    const ist = yon.clone().multiplyScalar(this.gercekUzaklik).add(h);
    ist.y = Math.max(ist.y, zeminYuksekligi(ist.x, ist.z) + 0.6);
    k.position.lerp(ist, 1 - Math.exp(-dt * 8));
    k.lookAt(h);
  }
}

