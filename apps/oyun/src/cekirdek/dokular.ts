/* Kodla çizilen ortak dokular: taş, Divriği'den esinlenen geçme deseni. */
import * as THREE from "three";

export function kanvas(w: number, h: number, ciz: (c: CanvasRenderingContext2D) => void, tekrar = true): THREE.CanvasTexture {
  /* tuval yoksa (birim testleri) boş doku */
  const cv = typeof document === "undefined" ? null : document.createElement("canvas");
  const c = cv?.getContext("2d");
  if (cv && c) { cv.width = w; cv.height = h; ciz(c); }
  const t = new THREE.CanvasTexture(cv as HTMLCanvasElement); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
export function tasDokusu(renk = "#cdb89a"): THREE.CanvasTexture {
  return kanvas(512, 512, (c) => {
    c.fillStyle = renk; c.fillRect(0, 0, 512, 512);
    const bh = 64;
    for (let y = 0; y < 512; y += bh) for (let x = -((y / bh) % 2) * 48; x < 512; x += 96) {
      const g = 180 + Math.random() * 40; c.fillStyle = `rgb(${g + 20},${g},${g - 25})`; c.fillRect(x + 3, y + 3, 90, bh - 6);
      for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(80,60,40,${Math.random() * 0.12})`; c.fillRect(x + Math.random() * 90, y + Math.random() * bh, 3, 3); }
    }
  });
}
/** Divriği Ulu Camii taş işçiliğinden esinlenen sekiz köşeli yıldız ve geçme deseni */
export function desenDokusu(): THREE.CanvasTexture {
  return kanvas(512, 512, (c) => {
    c.fillStyle = "#c9a77c"; c.fillRect(0, 0, 512, 512);
    const yildiz = (cx: number, cy: number, r: number) => {
      c.beginPath();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rr = i % 2 ? r * 0.62 : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      c.closePath();
    };
    for (let y = 0; y <= 512; y += 128) for (let x = 0; x <= 512; x += 128) {
      c.fillStyle = "#a8835a"; yildiz(x, y, 54); c.fill();
      c.strokeStyle = "#7a5a38"; c.lineWidth = 4; yildiz(x, y, 54); c.stroke();
      c.fillStyle = "#d9bd94"; yildiz(x, y, 30); c.fill(); c.strokeStyle = "#7a5a38"; c.lineWidth = 3; yildiz(x, y, 30); c.stroke();
      c.beginPath(); c.arc(x, y, 10, 0, Math.PI * 2); c.fillStyle = "#8a6642"; c.fill();
      c.strokeStyle = "#8a6642"; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 64, y + 4); c.lineTo(x + 64, y + 124); c.moveTo(x + 4, y + 64); c.lineTo(x + 124, y + 64); c.stroke();
    }
  });
}
