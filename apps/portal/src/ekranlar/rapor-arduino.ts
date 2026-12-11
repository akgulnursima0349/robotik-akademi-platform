/* Sınıf raporunda "Arduino Atölyesi" kartı: öğrenci × modül tablosu (bitirilen ders sayısı), toplam ve sıradaki ders.
   Hesap @sra/mufredat'ta (arduinoOgrenciOzeti, testli); bu dosya yalnız gösterir. */
import { el } from "@sra/tasarim/bilesenler";
import type { RaporSatiri } from "@sra/bulut";
import { ARDUINO_DERSLERI, ARDUINO_MODULLERI, arduinoOgrenciOzeti } from "@sra/mufredat";
import type { Seviye } from "@sra/tasarim/v2";

/** Kart gösterilsin mi: sınıfın seviyesinde Arduino modülü var ya da bir öğrenci başlamış */
export function arduinoKartiGerekli(satirlar: RaporSatiri[], seviye: Seviye | null): boolean {
  return (!!seviye && ARDUINO_MODULLERI.some((m) => m.seviyeler.includes(seviye))) || satirlar.some((s) => arduinoOgrenciOzeti(s.arduino).biten > 0);
}

export function arduinoKarti(satirlar: RaporSatiri[]): HTMLElement {
  const ozetler = satirlar.map((s) => ({ s, o: arduinoOgrenciOzeti(s.arduino) }));
  const baslayan = ozetler.filter((x) => x.o.biten > 0);
  const toplam = ARDUINO_DERSLERI.length;
  const ort = baslayan.length ? baslayan.reduce((t, x) => t + x.o.biten, 0) / baslayan.length : 0;
  const hucre = (biten: number, n: number) =>
    el("td", biten === n ? "ra-tam" : biten ? "ra-yarim" : "ra-bos", {},
      el("span", "ra-sayi", {}, `${biten}/${n}`),
      el("span", "ra-cubuk", { "aria-hidden": "true" }, el("i", "", { style: `width:${(biten / n) * 100}%` })));
  const tablo = el("table", "ra-tablo", { "aria-label": "Öğrencilerin Arduino Atölyesi ilerlemesi: modül başına bitirilen ders" },
    el("thead", "", {}, el("tr", "", {}, el("th", "", { scope: "col" }, "Öğrenci"),
      ...ARDUINO_MODULLERI.map((m) => el("th", "", { scope: "col" }, m.ad)),
      el("th", "", { scope: "col" }, "Toplam"), el("th", "", { scope: "col" }, "Sıradaki ders"))),
    el("tbody", "", {}, ...ozetler.map(({ s, o }) => el("tr", "", { "data-ogrenci": s.id },
      el("th", "", { scope: "row" }, s.takma_ad),
      ...ARDUINO_MODULLERI.map((m) => hucre(o.moduller[m.kimlik] ?? 0, m.dersler.length)),
      el("td", "ra-toplam", {}, `${o.biten} / ${toplam}`),
      el("td", "ra-siradaki", {}, o.biten === 0 ? "Başlamadı" : o.siradaki ? o.siradaki.ad : "Hepsi bitti")))));
  return el("section", "r-kart sra-kart ra", { "aria-labelledby": "ra-b", id: "r-arduino" },
    el("h2", "", { id: "ra-b" }, "Arduino Atölyesi"),
    el("p", "ra-ozet", {}, baslayan.length
      ? `${satirlar.length} öğrenciden ${baslayan.length} öğrenci başladı · başlayanlar ortalama ${(Math.round(ort * 10) / 10).toLocaleString("tr-TR")} ders bitirdi (${toplam} ders).`
      : "Henüz Arduino Atölyesi'nde ders bitiren öğrenci yok. Öğrenciler portaldan giriş yapıp atölyede ders bitirdikçe burada görünür."),
    el("div", "ra-kap", {}, tablo));
}

export const RAPOR_ARDUINO_STILI = `
.ra-ozet{margin:0;color:var(--sra2-murekkep-2)}
.ra-kap{overflow-x:auto;padding-bottom:4px}
.ra-tablo{border-collapse:collapse;min-width:100%;font-size:var(--sra2-boy-1)}
.ra-tablo th,.ra-tablo td{padding:8px 10px;text-align:left;border-bottom:1px solid #EEEAF6;vertical-align:middle}
.ra-tablo thead th{color:var(--sra2-murekkep-2);font-weight:800}
.ra-tablo tbody th{font-weight:800;white-space:nowrap;position:sticky;left:0;background:#fff;z-index:1}
.ra-tablo td{min-width:84px}
.ra-sayi{display:block;font-weight:800}
.ra-bos .ra-sayi{color:#8C87A6;font-weight:600}
.ra-tam .ra-sayi{color:var(--sra2-yesil-taban)}
.ra-cubuk{display:block;height:6px;border-radius:3px;background:#EEEAF6;margin-top:4px;overflow:hidden}
.ra-cubuk i{display:block;height:100%;background:var(--sra2-mor);border-radius:3px}
.ra-tam .ra-cubuk i{background:var(--sra2-yesil)}
.ra-toplam{font-weight:800;white-space:nowrap}
.ra-siradaki{color:var(--sra2-murekkep-2);min-width:140px}
`;
