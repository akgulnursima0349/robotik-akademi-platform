/* Ünite 3-4'ün 20 dersi ve 200 sahnesi: her devre, mBot ve sumo sahnesi laboratuvarın motoruyla oynatılır.
   Başvuru çözümü geçmeli; rehberli ve hata sahnesinin başlangıcı ve yaygın yanlışlar geçmemeli. */
import { describe, expect, it } from "vitest";
import { oyna, type Oynatma } from "./duzey1-devre-oyna";
import { blokTurleri, type Prog } from "../src/duzey1/unite34/dsl";
import { cpp } from "../src/duzey1/unite34/kod";
import { calistir, DERS_PISTLERI } from "../src/lab/cizgi";
import { kodKontrolcusu } from "../src/lab/mbot/mbot";
import { mbotSumoBeyni, sumoMaciOyna, rakipBeyni } from "../src/lab/mbot/sumo";
import { PARCA_TANIMLARI } from "../src/lab/devre/parcalar";
import type { Devre } from "../src/lab/devre/devre";
import type { Ders, DevreSahnesi, KartVeri, MbotSahnesi, Sahne, SumoSahnesi } from "../src/duzey1/unite34/tipler";
import { UNITE34_DERSLERI } from "../src/duzey1/unite34";

export const sorunlar: string[] = [];
const sorun = (d: Ders, s: Sahne | null, m: string) => sorunlar.push(`${d.no}${s ? ` sahne ${s.no}` : ""}: ${m}`);
/* sıra sayıları (13. pin) cümle sonu sayılmaz */
const cumleSay = (t: string) => (t.match(/(?<!\d)[.!?](\s|$)/g) ?? []).length || 1;
const BOS: Devre = { parcalar: [], kablolar: [] };
const ORTAK_BLOK = new Set(["ard_baslangic", "mbot_baslangic", "math_number", "variables_get", "variables_set", "math_change", "DEGISKENLER", "ard_seviye"]);
const temizMi = (o: Oynatma) => o.basarili && !o.yandi && !o.kisaDevre && !o.hata;

export const sonuclar = new Map<string, Oynatma | { sonuc: string; ilerleme?: number } | { raunt: [number, number] }>();

function bloklarUygun(d: Ders, s: Sahne, pr: Prog, bloklar: string[]) {
  const izin = new Set([...bloklar, ...ORTAK_BLOK]);
  if (bloklar.includes("DEGISKENLER")) ["variables_get", "variables_set", "math_change"].forEach((x) => izin.add(x));
  for (const t of blokTurleri(pr)) if (!izin.has(t)) sorun(d, s, `çözümde paletsiz blok: ${t}`);
}

function devreSahnesi(d: Ders, s: DevreSahnesi) {
  const oy = (dv: Devre, pr: Prog) => oyna(dv, cpp(pr), s.basari, s.senaryo, s.ortamlar);
  const r = oy(s.cozumDevre, s.cozum);
  sonuclar.set(`${d.no}/${s.no}`, r);
  if (!temizMi(r)) sorun(d, s, `başvuru çözümü geçmiyor (${JSON.stringify({ b: r.basarili, y: r.yandi, k: r.kisaDevre, h: r.hata, u: r.uyarilar })})`);
  if (r.uyarilar.length) sorun(d, s, `çözüm uyarı veriyor: ${r.uyarilar.join(" | ")}`);
  if (s.kip !== "kur") { if (!s.bloklar) sorun(d, s, "palet yok"); else bloklarUygun(d, s, s.cozum, s.bloklar); }
  if (s.kip === "program" && s.hazirDevre && JSON.stringify(s.hazirDevre) !== JSON.stringify(s.cozumDevre)) sorun(d, s, "program kipinde hazır devre çözüm devresiyle aynı olmalı");
  if (s.kip === "kur" && s.programKilitli && (!s.baslangic || JSON.stringify(s.baslangic) !== JSON.stringify(s.cozum))) sorun(d, s, "kur kipinde kilitli program çözümle aynı olmalı");
  if (s.kip !== "program") {
    const tepsi = new Map(s.tepsi ?? []), hazir = new Map<string, number>();
    for (const p of s.hazirDevre?.parcalar ?? []) hazir.set(p.tur, (hazir.get(p.tur) ?? 0) + 1);
    const gerek = new Map<string, number>();
    for (const p of s.cozumDevre.parcalar) gerek.set(p.tur, (gerek.get(p.tur) ?? 0) + 1);
    for (const [t, n] of gerek) if ((tepsi.get(t) ?? 0) + (hazir.get(t) ?? 0) < n) sorun(d, s, `tepside ${t} eksik`);
    for (const [t] of tepsi) if (t !== "kablo" && !(t in PARCA_TANIMLARI)) sorun(d, s, `bilinmeyen parça ${t}`);
  }
  /* rehberli ve hata sahneleri: başlangıç durumu geçmemeli */
  if (s.rol === "rehberli" || s.rol === "hata") {
    const bas = oy(s.hazirDevre ?? BOS, s.baslangic ?? { bas: "ard_baslangic", kurulum: [] });
    if (temizMi(bas)) sorun(d, s, "başlangıç durumu zaten geçiyor");
    sonuclar.set(`${d.no}/${s.no}/bas`, bas);
  }
  if (s.rol === "hata" && !s.hazirDevre) sorun(d, s, "hata sahnesinde hazır devre yok");
  for (const y of s.yanlislar) {
    const o = oy(y.devre ?? s.cozumDevre, y.prog ?? s.cozum);
    sonuclar.set(`${d.no}/${s.no}/${y.ad}`, o);
    if (temizMi(o)) sorun(d, s, `yanlış deneme geçiyor: ${y.ad}`);
  }
}

function mbotSahnesi(d: Ders, s: MbotSahnesi) {
  const pist = DERS_PISTLERI[s.pist];
  const kos = (pr: Prog) => calistir(pist, kodKontrolcusu(cpp(pr)), 90);
  const uygun = (r: ReturnType<typeof kos>) => s.basari.sonuc === "tamam" ? r.sonuc === "tamam" : r.sonuc === "durdu" && r.ilerleme >= s.basari.ilerleme[0] && r.ilerleme <= s.basari.ilerleme[1];
  const r = kos(s.cozum);
  sonuclar.set(`${d.no}/${s.no}`, { sonuc: r.sonuc, ilerleme: +r.ilerleme.toFixed(3) });
  if (!uygun(r)) sorun(d, s, `mBot çözümü geçmiyor: ${r.sonuc} ${r.ilerleme.toFixed(2)} ${r.hata ?? ""}`);
  bloklarUygun(d, s, s.cozum, s.bloklar);
  if (s.rol === "rehberli" || s.rol === "hata") { const b = kos(s.baslangic ?? { bas: "mbot_baslangic", kurulum: [] }); if (uygun(b)) sorun(d, s, "başlangıç programı zaten geçiyor"); sonuclar.set(`${d.no}/${s.no}/bas`, { sonuc: b.sonuc, ilerleme: +b.ilerleme.toFixed(3) }); }
  for (const y of s.yanlislar) { const o = kos(y.prog); sonuclar.set(`${d.no}/${s.no}/${y.ad}`, { sonuc: o.sonuc, ilerleme: +o.ilerleme.toFixed(3) }); if (uygun(o)) sorun(d, s, `yanlış deneme geçiyor: ${y.ad}`); }
}

export function sumoSonuc(pr: Prog, rakip: SumoSahnesi["rakip"]) {
  const m = sumoMaciOyna(mbotSumoBeyni(cpp(pr)), () => rakipBeyni(rakip));
  /* depodaki "kal" ölçütüyle aynı (lab.ts sumoBitir): rakip düşürerek kazandığı raunt ya da program hatası yok */
  const dustu = m.rauntlar.some((r) => (r.kazanan === 1 && r.sebep === "dustu") || !!r.hatalar[0]);
  return { m, dustu };
}
function sumoSahnesi(d: Ders, s: SumoSahnesi) {
  const gec = (pr: Prog) => {
    const { m, dustu } = sumoSonuc(pr, s.rakip);
    const kal = !dustu;
    if (s.olcut === "mac") return m.kazanan === 0;
    if (s.olcut === "yen") return m.raunt[0] >= 1;
    return kal;
  };
  const { m } = sumoSonuc(s.cozum, s.rakip);
  sonuclar.set(`${d.no}/${s.no}`, { raunt: m.raunt });
  if (!gec(s.cozum)) sorun(d, s, `sumo çözümü geçmiyor ${JSON.stringify(m.raunt)}`);
  bloklarUygun(d, s, s.cozum, s.bloklar);
  if (s.rol === "rehberli" || s.rol === "hata") if (gec(s.baslangic ?? { bas: "mbot_baslangic", kurulum: [] })) sorun(d, s, "başlangıç programı zaten geçiyor");
  for (const y of s.yanlislar) if (gec(y.prog)) sorun(d, s, `yanlış deneme geçiyor: ${y.ad}`);
}

function kartVeri(d: Ders, s: Sahne, v: KartVeri) {
  if (v.tur === "sec") v.sorular.forEach((q, i) => { if (q.dogru < 0 || q.dogru >= q.secenekler.length) sorun(d, s, `soru ${i + 1} doğru aralık dışı`); if (q.secenekler.length < 2 || q.secenekler.length > 3) sorun(d, s, `soru ${i + 1}: 2-3 seçenek olmalı`); });
  if (v.tur === "ayir") {
    for (const k of v.kartlar) if (!v.kutular.includes(k.kutu)) sorun(d, s, `kart ${k.ad} kutusu yok`);
    if (v.yerlesik) {
      const yanlis = v.yerlesik.filter((y) => v.kartlar.find((k) => k.ad === y.kart)?.kutu !== y.kutu).length;
      for (const y of v.yerlesik) if (!v.kartlar.some((k) => k.ad === y.kart)) sorun(d, s, `yerleşik kart yok: ${y.kart}`);
      if (yanlis !== v.yanlisSayisi) sorun(d, s, `yerleşikte ${yanlis} yanlış var, ${v.yanlisSayisi} yazıyor`);
    }
  }
  if (v.tur === "coklu-sec") for (const i of v.dogrular) if (i < 0 || i >= v.secenekler.length) sorun(d, s, "çoklu seçim doğrusu aralık dışı");
  if (v.tur === "doldur") v.satirlar.forEach((r) => { if (!r.secenekler.includes(r.dogru)) sorun(d, s, `doldur ${r.ad}: doğru seçeneklerde yok`); if ([r.girdi, r.islem, r.cikti].filter((x) => x === null).length !== 1) sorun(d, s, `doldur ${r.ad}: tam bir boş kutu olmalı`); });
  if (v.tur === "akis") {
    const ids = new Set(v.dugumler.map((x) => x.kimlik));
    for (const [a, b] of v.oklar) if (!ids.has(a) || !ids.has(b)) sorun(d, s, `ok ${a}→${b} düğümsüz`);
    const bos = v.dugumler.filter((x) => x.yazi === null).map((x) => x.kimlik);
    if (JSON.stringify([...bos].sort()) !== JSON.stringify(Object.keys(v.dogru).sort())) sorun(d, s, "akış: doğru anahtarları boş düğümlerle aynı değil");
    for (const y of Object.values(v.dogru)) if (!v.kartlar.includes(y)) sorun(d, s, `akış: ${y} kartlarda yok`);
    for (const x of v.dugumler) if (x.tur === "karar") { const c = v.oklar.filter(([a]) => a === x.kimlik); if (c.length !== 2 || !c.some((o) => o[2] === "evet") || !c.some((o) => o[2] === "hayır")) sorun(d, s, `akış: ${x.kimlik} kararının evet ve hayır oku olmalı`); }
  }
}

export function dersDogrula(d: Ders) {
  if (d.sahneler.length !== 10) sorun(d, null, `${d.sahneler.length} sahne`);
  d.sahneler.forEach((s, i) => {
    if (s.no !== i + 1) sorun(d, s, "numara sırası");
    if (cumleSay(s.yonerge) > 2) sorun(d, s, "yönerge ikiden çok cümle");
    if (s.tur === "kart") kartVeri(d, s, s.veri);
    if (s.tur === "devre") devreSahnesi(d, s);
    if (s.tur === "mbot") mbotSahnesi(d, s);
    if (s.tur === "sumo") sumoSahnesi(d, s);
    if (s.tur === "kit") { const b = d.sahneler[s.benzetim - 1]; if (!b || !["devre", "mbot", "sumo"].includes(b.tur)) sorun(d, s, "kit sahnesinin benzetim karşılığı yok"); if (s.rol !== "kit") sorun(d, s, "kit rolü"); }
  });
  if (d.sahneler[9].tur !== "kit" && d.sahneler[9].tur !== "sinif") sorun(d, null, "10. sahne kit ya da sınıf sahnesi olmalı");
  if (!d.sahneler.some((s) => s.rol === "hata")) sorun(d, null, "hata avı sahnesi yok");
  if (!d.sahneler.some((s) => s.rol === "meydan")) sorun(d, null, "meydan okuma yok");
  if (cumleSay(d.hikaye[0]) > 2 || cumleSay(d.hikaye[1]) > 2) sorun(d, null, "hikâye balonu uzun");
}

describe("Düzey I Ünite 3-4 ders verisi", () => {
  it("20 ders, iki ünite, kimlikler sıralı", () => {
    expect(UNITE34_DERSLERI.map((d) => d.no)).toEqual([...Array.from({ length: 10 }, (_, i) => `3.${i + 1}`), ...Array.from({ length: 10 }, (_, i) => `4.${i + 1}`)]);
    expect(new Set(UNITE34_DERSLERI.map((d) => d.kimlik)).size).toBe(20);
    expect(UNITE34_DERSLERI.flatMap((d) => d.sahneler)).toHaveLength(200);
  });
  for (const d of UNITE34_DERSLERI) {
    it(`${d.no} ${d.ad}: bütün sahneler doğrulanır`, () => {
      const once = sorunlar.length;
      dersDogrula(d);
      expect(sorunlar.slice(once)).toEqual([]);
    }, 60_000);
  }
});
