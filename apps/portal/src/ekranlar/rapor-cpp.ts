/* Sınıf raporunda "C++ Atölyesi" kartı: öğrenci × modül tablosu (bitirilen ders sayısı), toplam, yıldız ve sıradaki ders.
   Hesap @sra/mufredat'ta (cppOgrenciOzeti, testli); bu dosya yalnız gösterir. Stil Arduino kartıyla ortak (RAPOR_ARDUINO_STILI). */
import { el } from "@sra/tasarim/bilesenler";
import type { RaporSatiri } from "@sra/bulut";
import { CPP_DERSLERI, CPP_MODULLERI, cppOgrenciOzeti } from "@sra/mufredat";
import type { Seviye } from "@sra/tasarim/v2";

/** Kart gösterilsin mi: sınıfın seviyesinde C++ modülü var ya da bir öğrenci başlamış */
export function cppKartiGerekli(satirlar: RaporSatiri[], seviye: Seviye | null): boolean {
  return (!!seviye && CPP_MODULLERI.some((m) => m.seviyeler.includes(seviye))) || satirlar.some((s) => cppOgrenciOzeti(s.cpp).biten > 0);
}

export function cppKarti(satirlar: RaporSatiri[]): HTMLElement {
  const ozetler = satirlar.map((s) => ({ s, o: cppOgrenciOzeti(s.cpp) }));
  const baslayan = ozetler.filter((x) => x.o.biten > 0);
  const toplam = CPP_DERSLERI.length;
  const ort = baslayan.length ? baslayan.reduce((t, x) => t + x.o.biten, 0) / baslayan.length : 0;
  const hucre = (biten: number, n: number) =>
    el("td", biten === n ? "ra-tam" : biten ? "ra-yarim" : "ra-bos", {},
      el("span", "ra-sayi", {}, `${biten}/${n}`),
      el("span", "ra-cubuk", { "aria-hidden": "true" }, el("i", "", { style: `width:${(biten / n) * 100}%` })));
  const tablo = el("table", "ra-tablo", { "aria-label": "Öğrencilerin C++ Atölyesi ilerlemesi: modül başına bitirilen ders" },
    el("thead", "", {}, el("tr", "", {}, el("th", "", { scope: "col" }, "Öğrenci"),
      ...CPP_MODULLERI.map((m) => el("th", "", { scope: "col" }, m.ad)),
      el("th", "", { scope: "col" }, "Toplam"), el("th", "", { scope: "col" }, "Yıldız"), el("th", "", { scope: "col" }, "Sıradaki ders"))),
    el("tbody", "", {}, ...ozetler.map(({ s, o }) => el("tr", "", { "data-ogrenci": s.id },
      el("th", "", { scope: "row" }, s.takma_ad),
      ...CPP_MODULLERI.map((m) => hucre(o.moduller[m.kimlik] ?? 0, m.dersler.length)),
      el("td", "ra-toplam", {}, `${o.biten} / ${toplam}`),
      el("td", "ra-toplam", {}, `${o.yildiz} / ${toplam * 3}`),
      el("td", "ra-siradaki", {}, o.biten === 0 ? "Başlamadı" : o.siradaki ? o.siradaki.ad : "Hepsi bitti")))));
  return el("section", "r-kart sra-kart ra", { "aria-labelledby": "rc-b", id: "r-cpp" },
    el("h2", "", { id: "rc-b" }, "C++ Atölyesi"),
    el("p", "ra-ozet", {}, baslayan.length
      ? `${satirlar.length} öğrenciden ${baslayan.length} öğrenci başladı · başlayanlar ortalama ${(Math.round(ort * 10) / 10).toLocaleString("tr-TR")} ders bitirdi (${toplam} ders). İpucuna bakarak bitirilen derste iki yıldız var.`
      : "Henüz C++ Atölyesi'nde ders bitiren öğrenci yok. Öğrenciler portaldan giriş yapıp atölyede ders bitirdikçe burada görünür."),
    el("div", "ra-kap", {}, tablo));
}
