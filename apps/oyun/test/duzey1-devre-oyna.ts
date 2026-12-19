/* Ünite 3-4 sahnelerini arayüzsüz oynatır: devre kurulur, program yorumlayıcıda çalışır, senaryo (öğrencinin
   dokunuşları) uygulanır, laboratuvarın gözlemcisi ve ek ölçütler her 20 ms'de bakar. Ders oynatıcısıyla aynı koruma kipinde. */
import { derle, Yorumlayici } from "../src/lab/arduino/yorumlayici";
import { SanalKart } from "../src/lab/devre/kart";
import { Gozlemci, type Anlik, type Olcut } from "../src/lab/kabuk/gozlem";
import { EkGozlemci, EK_TURLER, type EkOlcut } from "../src/lab/kabuk/gozlemEk";
import { motorDurumu } from "../src/lab/devre/motor";
import type { Devre } from "../src/lab/devre/devre";
import type { HerOlcut, Olay, OrtamDurumu, Senaryo } from "../src/duzey1/unite34/tipler";

export interface Oynatma { basarili: boolean; sure: number; seri: string; uyarilar: string[]; yandi: boolean; kisaDevre: boolean; hata: string | null }

export function oyna(devre: Devre, kod: string, basari: HerOlcut[], senaryo: Senaryo, ortamlar?: OrtamDurumu[], koruma = true): Oynatma {
  devre = JSON.parse(JSON.stringify(devre));
  const ortam = { sicaklik: 20, nem: 40, isik: 100, ...(ortamlar?.[0]?.ortam ?? {}) };
  const kart = new SanalKart(devre, ortam);
  kart.koruma = koruma;
  let y: Yorumlayici;
  try { y = new Yorumlayici(derle(kod).program, kart); }
  catch (e) { return { basarili: false, sure: 0, seri: "", uyarilar: [], yandi: false, kisaDevre: false, hata: String((e as Error).message) }; }
  kart.zaman = () => y.zaman;
  const eski = basari.filter((o) => !EK_TURLER.has(o.t)) as Olcut[], yeni = basari.filter((o) => EK_TURLER.has(o.t)) as EkOlcut[];
  const g1 = new Gozlemci(eski), g2 = new EkGozlemci(yeni);
  const varsayilan = new Map(devre.parcalar.map((p) => [p.id, p.ayar]));
  let basarili = false, ms = 0, yandi = false, kisa = false, sonOrtam = "";
  for (; ms < senaryo.sure && !basarili; ms += 20) {
    const aktif = (senaryo.olaylar ?? []).filter((o) => ms >= o.bas && ms < o.bit);
    const ortamId = aktif.find((o) => o.ortam)?.ortam ?? ortamlar?.[0]?.id ?? "";
    if (ortamlar && ortamId !== sonOrtam) { sonOrtam = ortamId; Object.assign(ortam, ortamlar.find((o) => o.id === ortamId)!.ortam); kart.bozul(); }
    const basili = aktif.some((o) => o.buton);
    for (const p of devre.parcalar) {
      if (p.tur === "buton" && !!p.basili !== basili) { p.basili = basili; kart.bozul(); }
      const ayar = (tur: string, cevir: (x: number) => number, al: (o: Olay) => number | undefined) => {
        if (p.tur !== tur) return;
        const o = aktif.find((x) => al(x) !== undefined); const v = o ? cevir(al(o)!) : varsayilan.get(p.id);
        if (p.ayar !== v) { p.ayar = v; kart.bozul(); }
      };
      ayar("hcsr04", (cm) => (cm - 2) / 198, (o) => o.mesafe);
      ayar("su", (x) => x, (o) => o.seviye);
      ayar("pot", (x) => x, (o) => o.pot);
    }
    y.calistir((ms + 20) * 1000);
    const durum = kart.durum;
    if ([...durum.ledler.values()].some((l) => l.yandi)) yandi = true;
    if (durum.kisaDevre.length) kisa = true;
    const calisiyor = y.durum === "calisiyor";
    const ses = calisiyor ? kart.buzzerCaliyor() : null;
    const a: Anlik = {
      devre, durum, calisiyor, ortam: ortamlar ? sonOrtam : null, sicaklik: ortam.sicaklik, seri: kart.seri, pistBitti: false, pistIlerleme: 0,
      servolar: calisiyor ? kart.servolar() : undefined, lcd: calisiyor ? kart.lcdGoruntu() : null, buzzer: !!ses, buzzerFrekans: ses?.frekans ?? null,
      motor: calisiyor ? motorDurumu(devre, kart) : null, kart
    };
    const r1 = g1.guncelle(a, 20), r2 = g2.guncelle(a, 20);
    basarili = [...r1, ...r2].every(Boolean);
    if (y.durum === "hata") break;
  }
  const md = motorDurumu(devre, kart);
  return { basarili, sure: ms, seri: kart.seri, uyarilar: [...kart.uyarilar.map((u) => u.mesaj), ...(md?.uyari ? [md.uyari] : [])], yandi, kisaDevre: kisa, hata: y.durum === "hata" ? String(y.hata?.message) : null };
}
