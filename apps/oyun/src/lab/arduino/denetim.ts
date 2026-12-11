/* Anlam denetimi: program çalışmadan önce tanımlanmamış adları, yanlış argüman sayısını, eksik setup/loop'u yakalar.
   Gerçek derleyicinin vereceği hataları önceden, Türkçe ve öneriyle verir. */
import type { Deyim, Fonksiyon, Ifade, Program } from "./agac";
import { DerlemeHatasi, oner } from "./hata";
import { BASLIK_ESLERI, KITAPLIKLAR } from "./kitapliklar";
import { SABITLER, SERIAL_METOTLARI, STRING_METOTLARI, YERLESIKLER as ARDUINO_YERLESIKLERI } from "./yerlesik";
import { KONSOL_NESNELERI, KONSOL_SABITLERI, KONSOL_YERLESIKLERI } from "./konsol";

interface Ad { tur: string; sinif?: string; sabit?: boolean; dizi?: boolean }

export function denetle(p: Program): { mesaj: string; satir: number }[] {
  const uyarilar: { mesaj: string; satir: number }[] = [];
  const konsol = !!p.konsol;
  /* konsol kipinde Arduino'nun pin fonksiyonları ve sabitleri yok; cout, cin, endl… var */
  const sabitler = new Set(konsol ? [...Object.keys(KONSOL_SABITLERI), ...KONSOL_NESNELERI] : Object.keys(SABITLER));
  const YERLESIKLER = konsol ? KONSOL_YERLESIKLERI : ARDUINO_YERLESIKLERI;
  const siniflar: Record<string, { metotlar: Record<string, [number, number]>; uyeler?: Record<string, string> }> = {};
  const kuresel = new Map<string, string>();
  for (const b of p.kitapliklar) {
    const k = KITAPLIKLAR[BASLIK_ESLERI[b] ?? ""];
    if (!k) continue;
    Object.keys(k.sabitler).forEach((s) => sabitler.add(s));
    Object.assign(siniflar, k.siniflar);
    for (const [ad, sinif] of Object.entries(k.kuresel ?? {})) kuresel.set(ad, sinif);
  }
  if (konsol) {
    const f = p.fonksiyonlar.get("main");
    if (!f) {
      const benzer = oner("main", p.fonksiyonlar.keys());
      throw new DerlemeHatasi(benzer ? `main() fonksiyonu yok; "${benzer}" yazılmış. Adı tam olarak main olmalı.` : "main() fonksiyonu yok. Her C++ programı int main() { … } ile başlar.", 1);
    }
    if (f.donus.ad !== "int" && f.donus.ad !== "long") throw new DerlemeHatasi("main() int olmalı: int main() { … }", f.satir);
    if (f.parametreler.length) throw new DerlemeHatasi("main() burada parametre almaz: int main() { … }", f.satir);
  }
  for (const zorunlu of konsol ? [] : ["setup", "loop"]) {
    const f = p.fonksiyonlar.get(zorunlu);
    if (!f) {
      const benzer = oner(zorunlu, p.fonksiyonlar.keys());
      throw new DerlemeHatasi(benzer ? `${zorunlu}() fonksiyonu yok; "${benzer}" yazılmış. Adı tam olarak ${zorunlu} olmalı.` : `${zorunlu}() fonksiyonu yok. Her Arduino programında void setup() { } ve void loop() { } bulunur.`, 1);
    }
    if (f.donus.ad !== "void") throw new DerlemeHatasi(`${zorunlu}() void olmalı: void ${zorunlu}() { … }`, f.satir);
    if (f.parametreler.length) throw new DerlemeHatasi(`${zorunlu}() parametre almaz.`, f.satir);
  }

  const genel = new Map<string, Ad & { satir: number }>();
  for (const [ad, sinif] of kuresel) genel.set(ad, { tur: sinif, sinif, sabit: true, satir: 0 });
  /** ifadenin sınıfı (nesne ya da nesnenin üyesi); bilinmiyorsa undefined */
  const sinifi = (e: Ifade): string | undefined => {
    if (e.t === "ad") return bul(e.ad, e.satir)?.sinif;
    if (e.t === "uye") { const s = sinifi(e.nesne); const u = s ? siniflar[s]?.uyeler?.[e.ad] : undefined; return u && u !== "int" ? u : undefined; }
    return undefined;
  };
  const kapsamlar: Map<string, Ad>[] = [];
  const bul = (ad: string, satir: number): Ad | undefined => {
    for (let i = kapsamlar.length - 1; i >= 0; i--) { const x = kapsamlar[i].get(ad); if (x) return x; }
    const g = genel.get(ad);
    if (g && g.satir > satir) throw new DerlemeHatasi(`${ad} kullanıldığı yerden sonra (${g.satir}. satırda) tanımlanmış. Değişkenleri kullanmadan önce, en üstte tanımla.`, satir);
    return g;
  };
  const bilinenAdlar = () => [...kapsamlar.flatMap((k) => [...k.keys()]), ...genel.keys(), ...sabitler, ...p.fonksiyonlar.keys(), ...Object.keys(YERLESIKLER)];
  const tanimlanmamis = (ad: string, satir: number): never => {
    const o = oner(ad, bilinenAdlar());
    throw new DerlemeHatasi(o ? `${ad} tanımlanmamış. "${o}" mı demek istedin?` : `${ad} tanımlanmamış. Kullanmadan önce tanımla, örneğin: int ${ad} = 0;`, satir);
  };
  const say = (ne: string, n: number, [enAz, enCok]: [number, number], satir: number) => {
    if (n < enAz || n > enCok) throw new DerlemeHatasi(`${ne} ${enAz === enCok ? enAz : `${enAz}–${enCok}`} değer alır, ${n} verilmiş.`, satir);
  };

  const ifade = (e: Ifade): void => {
    switch (e.t) {
      case "sayi": case "metin": case "karakter": return;
      case "ad": if (!bul(e.ad, e.satir) && !sabitler.has(e.ad)) {
        if (e.ad === "Serial") throw new DerlemeHatasi("Serial tek başına kullanılmaz: Serial.println(…) gibi yaz.", e.satir);
        tanimlanmamis(e.ad, e.satir);
      } return;
      case "ikili": ifade(e.sol); ifade(e.sag); return;
      case "tekli": ifade(e.ifade); return;
      case "artir": ifade(e.hedef); sabitMi(e.hedef); return;
      case "atama": ifade(e.hedef); sabitMi(e.hedef); ifade(e.deger); return;
      case "kosul": ifade(e.kosul); ifade(e.evet); ifade(e.hayir); return;
      case "indeks": ifade(e.dizi); ifade(e.indeks); return;
      case "donustur": case "boyut": if (!(e.t === "boyut" && e.ifade.t === "metin")) ifade(e.ifade); return;
      case "uye": {
        ifade(e.nesne);
        const s = sinifi(e.nesne);
        if (s && siniflar[s]?.uyeler?.[e.ad]) return;
        if (s && siniflar[s]?.metotlar[e.ad]) throw new DerlemeHatasi(`${e.ad} bir metot gibi çağrılmalı: .${e.ad}()`, e.satir);
        if (s) { const o = oner(e.ad, Object.keys(siniflar[s]?.uyeler ?? {})); throw new DerlemeHatasi(`${s} içinde ${e.ad} yok.${o ? ` "${o}" mı demek istedin?` : ""}`, e.satir); }
        throw new DerlemeHatasi(`${e.ad} bir metot gibi çağrılmalı: .${e.ad}()`, e.satir);
      }
      case "cagri": {
        e.argumanlar.forEach(ifade);
        const f = p.fonksiyonlar.get(e.ad);
        if (f) { say(`${e.ad}()`, e.argumanlar.length, [f.parametreler.length, f.parametreler.length], e.satir); return; }
        const y = YERLESIKLER[e.ad];
        if (y) { say(`${e.ad}()`, e.argumanlar.length, y, e.satir); return; }
        if (bul(e.ad, e.satir)) throw new DerlemeHatasi(`${e.ad} bir değişken, fonksiyon gibi çağrılamaz.`, e.satir);
        const o = oner(e.ad, [...p.fonksiyonlar.keys(), ...Object.keys(YERLESIKLER)]);
        throw new DerlemeHatasi(o ? `${e.ad}() diye bir fonksiyon yok. "${o}" mı demek istedin? (Büyük-küçük harfe dikkat.)` : `${e.ad}() diye bir fonksiyon yok.`, e.satir);
      }
      case "metot": {
        e.argumanlar.forEach(ifade);
        const nesne = e.nesne;
        if (konsol && nesne.t === "ad" && nesne.ad === "Serial" && !bul("Serial", e.satir)) throw new DerlemeHatasi("Serial Arduino kartına özgü. C++'ta ekrana yazmak için cout << … kullanılır.", e.satir);
        if (nesne.t === "ad" && nesne.ad === "Serial" && !bul("Serial", e.satir)) {
          const m = SERIAL_METOTLARI[e.ad];
          if (!m) { const o = oner(e.ad, Object.keys(SERIAL_METOTLARI)); throw new DerlemeHatasi(o ? `Serial.${e.ad}() yok. "Serial.${o}" mı demek istedin?` : `Serial.${e.ad}() oyunda desteklenmiyor.`, e.satir); }
          say(`Serial.${e.ad}()`, e.argumanlar.length, m, e.satir); return;
        }
        ifade(nesne);
        const a = nesne.t === "ad" ? bul(nesne.ad, e.satir) : nesne.t === "uye" ? { tur: "", sinif: sinifi(nesne) } : undefined;
        if (a?.sinif) {
          const m = siniflar[a.sinif]?.metotlar[e.ad];
          if (!m) { const o = oner(e.ad, Object.keys(siniflar[a.sinif]?.metotlar ?? {})); throw new DerlemeHatasi(`${a.sinif} nesnesinde ${e.ad}() yok.${o ? ` "${o}" mı demek istedin?` : ""}`, e.satir); }
          say(`${nesne.t === "ad" ? nesne.ad : ""}.${e.ad}()`, e.argumanlar.length, m, e.satir); return;
        }
        if (a && a.tur === "String") { const m = STRING_METOTLARI[e.ad] ?? (konsol && e.ad === "size" ? [0, 0] as [number, number] : undefined); if (!m) throw new DerlemeHatasi(`String için ${e.ad}() oyunda desteklenmiyor.`, e.satir); say(`.${e.ad}()`, e.argumanlar.length, m, e.satir); return; }
        if (a) throw new DerlemeHatasi(`${nesne.t === "ad" ? nesne.ad : "Bu"} bir nesne değil; .${e.ad}() kullanılamaz.`, e.satir);
        return;
      }
    }
  };
  const sabitMi = (h: Ifade) => {
    const ad = h.t === "ad" ? h.ad : h.t === "indeks" && h.dizi.t === "ad" ? h.dizi.ad : null;
    if (ad) { const a = bul(ad, h.satir); if (a?.sabit) throw new DerlemeHatasi(`${ad} sabit (const); değeri değiştirilemez.`, h.satir); if (!a && sabitler.has(ad)) throw new DerlemeHatasi(`${ad} Arduino'nun bir sabiti; değeri değiştirilemez.`, h.satir); }
  };
  const tanimla = (d: Deyim & { t: "tanim" }, hedef: Map<string, Ad>, genelMi = false) => {
    for (const v of d.degiskenler) {
      if (v.kurucu) v.kurucu.forEach(ifade);
      if (v.dizi && v.dizi !== "bos") ifade(v.dizi);
      if (Array.isArray(v.baslangic)) v.baslangic.forEach(ifade); else if (v.baslangic) ifade(v.baslangic);
      if (v.tur.sinif) say(`${v.tur.ad} ${v.ad}(…)`, v.kurucu?.length ?? 0, KITAPLIKLAR[Object.keys(KITAPLIKLAR).find((b) => KITAPLIKLAR[b].siniflar[String(v.tur.ad)])!].siniflar[String(v.tur.ad)].kurucu, v.satir);
      if (sabitler.has(v.ad) || YERLESIKLER[v.ad]) throw new DerlemeHatasi(`${v.ad} ${konsol ? "C++'ta" : "Arduino'da"} zaten var; değişkene başka bir ad ver.`, v.satir);
      if (hedef.has(v.ad) && !genelMi) throw new DerlemeHatasi(`${v.ad} bu blokta iki kez tanımlanmış.`, v.satir);
      if (genelMi && genel.has(v.ad)) throw new DerlemeHatasi(`${v.ad} iki kez tanımlanmış.`, v.satir);
      const a: Ad = { tur: String(v.tur.ad), sinif: v.tur.sinif ? String(v.tur.ad) : undefined, sabit: v.tur.sabit, dizi: !!v.dizi };
      if (genelMi) genel.set(v.ad, { ...a, satir: v.satir }); else hedef.set(v.ad, a);
    }
  };
  const deyim = (d: Deyim, f: Fonksiyon): void => {
    switch (d.t) {
      case "blok": kapsamlar.push(new Map()); d.deyimler.forEach((x) => deyim(x, f)); kapsamlar.pop(); return;
      case "tanim": tanimla(d, kapsamlar[kapsamlar.length - 1]); return;
      case "ifade": ifade(d.ifade); return;
      case "eger":
        if (d.kosul.t === "atama" && d.kosul.op === "=") uyarilar.push({ mesaj: "if içinde = (atama) var; karşılaştırma için == kullanılır.", satir: d.satir });
        ifade(d.kosul); deyim(d.evet, f); if (d.hayir) deyim(d.hayir, f); return;
      case "iken": case "yap": ifade(d.kosul); deyim(d.govde, f); return;
      case "icin": kapsamlar.push(new Map()); if (d.baslangic) deyim(d.baslangic, f); if (d.kosul) ifade(d.kosul); if (d.adim) ifade(d.adim); deyim(d.govde, f); kapsamlar.pop(); return;
      case "sec": ifade(d.ifade); kapsamlar.push(new Map()); for (const x of d.durumlar) { if (x.deger) ifade(x.deger); x.deyimler.forEach((y) => deyim(y, f)); } kapsamlar.pop(); return;
      case "don":
        if (d.ifade && f.donus.ad === "void") throw new DerlemeHatasi(`${f.ad}() void; değer döndüremez. return; yaz ya da fonksiyonun türünü değiştir.`, d.satir);
        if (!d.ifade && f.donus.ad !== "void") throw new DerlemeHatasi(`${f.ad}() bir değer döndürmeli: return …;`, d.satir);
        if (d.ifade) ifade(d.ifade); return;
      default: return;
    }
  };
  for (const g of p.globaller) tanimla(g, new Map(), true);
  for (const f of p.fonksiyonlar.values()) {
    kapsamlar.length = 0;
    kapsamlar.push(new Map(f.parametreler.map((x) => [x.ad, { tur: String(x.tur.ad), dizi: x.dizi }])));
    deyim(f.govde, f);
  }
  return uyarilar;
}
