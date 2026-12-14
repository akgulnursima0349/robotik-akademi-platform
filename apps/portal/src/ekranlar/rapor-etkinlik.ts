/* Sınıf raporunda "Bilgisayarla Tanışma ve İlk Robotum" kartı: öğrenci × atölye tablosu (bitirilen oyun), yıldız ve sıradaki oyun.
   Hesap @sra/mufredat'ta (etkinlikOgrenciOzeti, testli); bu dosya yalnız gösterir. Stil Arduino kartıyla ortak (RAPOR_ARDUINO_STILI). */
import { el } from "@sra/tasarim/bilesenler";
import type { RaporSatiri } from "@sra/bulut";
import { ETKINLIK_ATOLYELERI, ETKINLIK_DERSLERI, etkinlikOgrenciOzeti } from "@sra/mufredat";
import type { Seviye } from "@sra/tasarim/v2";

/** Kart gösterilsin mi: sınıfın seviyesinde etkinlik modülü var ya da bir öğrenci başlamış */
export function etkinlikKartiGerekli(satirlar: RaporSatiri[], seviye: Seviye | null): boolean {
  return (!!seviye && ETKINLIK_ATOLYELERI.some((a) => a.moduller.some((m) => m.seviyeler.includes(seviye)))) || satirlar.some((s) => etkinlikOgrenciOzeti(s.etkinlik).biten > 0);
}

export function etkinlikKarti(satirlar: RaporSatiri[]): HTMLElement {
  const ozetler = satirlar.map((s) => ({ s, o: etkinlikOgrenciOzeti(s.etkinlik) }));
  const baslayan = ozetler.filter((x) => x.o.biten > 0);
  const toplam = ETKINLIK_DERSLERI.length;
  const hucre = (biten: number, n: number) =>
    el("td", biten === n ? "ra-tam" : biten ? "ra-yarim" : "ra-bos", {},
      el("span", "ra-sayi", {}, `${biten}/${n}`),
      el("span", "ra-cubuk", { "aria-hidden": "true" }, el("i", "", { style: `width:${(biten / n) * 100}%` })));
  const tablo = el("table", "ra-tablo", { "aria-label": "Öğrencilerin Bilgisayarla Tanışma ve İlk Robotum ilerlemesi: atölye başına bitirilen oyun" },
    el("thead", "", {}, el("tr", "", {}, el("th", "", { scope: "col" }, "Öğrenci"),
      ...ETKINLIK_ATOLYELERI.map((a) => el("th", "", { scope: "col" }, a.ad)),
      el("th", "", { scope: "col" }, "Yıldız"), el("th", "", { scope: "col" }, "Sıradaki oyun"))),
    el("tbody", "", {}, ...ozetler.map(({ s, o }) => el("tr", "", { "data-ogrenci": s.id },
      el("th", "", { scope: "row" }, s.takma_ad),
      ...ETKINLIK_ATOLYELERI.map((a) => hucre(o.atolyeler[a.kimlik].biten, o.atolyeler[a.kimlik].toplam)),
      el("td", "ra-toplam", {}, `${ETKINLIK_ATOLYELERI.reduce((t, a) => t + o.atolyeler[a.kimlik].yildiz, 0)} / ${toplam * 3}`),
      el("td", "ra-siradaki", {}, o.biten === 0 ? "Başlamadı" : o.siradaki ? o.siradaki.ad : "Hepsi bitti")))));
  return el("section", "r-kart sra-kart ra", { "aria-labelledby": "re-b", id: "r-etkinlik" },
    el("h2", "", { id: "re-b" }, "Bilgisayarla Tanışma ve İlk Robotum"),
    el("p", "ra-ozet", {}, baslayan.length
      ? `${satirlar.length} öğrenciden ${baslayan.length} öğrenci başladı. Yıldızlar yanlış hamle sayısına göre: az yanlışla üç yıldız.`
      : "Henüz bu atölyelerde oyun bitiren öğrenci yok. Öğrenciler portaldan giriş yapıp oyun bitirdikçe burada görünür."),
    el("div", "ra-kap", {}, tablo));
}
