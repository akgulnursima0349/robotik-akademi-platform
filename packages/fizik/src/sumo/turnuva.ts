/* Sumo maçı, turnuvası ve strateji görevi: gerçek fizikle (Rapier).
   Kurallar robot-motoru'daki sumoMaci / sumoTurnuvasi / stratejiDegerlendir ile aynı: en fazla üç raunt (karşı karşıya, yan yana,
   sırt sırta), iki raundu alan kazanır; galibiyet 3, beraberlik 1 puan. Tohumlar da aynı sırayla dağıtılır.
   Hesap dilim dilimdir: tarayıcıda sahne akarken maçlar arka planda hesaplanır. Sonuçlar belirlenimcidir. */
import {
  DIZILISLER, HAZIR_RAKIPLER, hareketEtti, kartBeyni, RAUNT_SURESI, STRATEJI_TOHUMU,
  type SumoBeyni, type SumoMacSonucu, type SumoOyuncu, type SumoTabloSatiri, type SumoTurnuvaSonucu,
  type StratejiDegerlendirme, type StratejiKartlari, type StratejiRauntu
} from "@sra/robot-motoru";
import { fizikliRauntDilimli } from "./raunt";

export interface HesapAyari {
  /** bir dilimde en fazla bu kadar milisaniye hesap (sonra tarayıcıya nefes) */
  dilimMs?: number;
  /** her raunt bitince: biten ve toplam raunt sayısı (toplam, en kötü durumda 3 raunt sayılarak) */
  ilerleme?: (bitti: number, toplam: number) => void;
}

export async function fizikliSumoMaci(a: SumoBeyni, b: SumoBeyni, tohum: number, ayar: HesapAyari & { rauntBitti?: () => void } = {}): Promise<SumoMacSonucu> {
  const raunt: [number, number] = [0, 0];
  const rauntlar: SumoMacSonucu["rauntlar"] = [];
  for (let i = 0; i < 3 && raunt[0] < 2 && raunt[1] < 2; i++) {
    const d = DIZILISLER[i];
    const r = await fizikliRauntDilimli([a, b], d, tohum * 7 + i, RAUNT_SURESI, [{}, {}], ayar.dilimMs);
    rauntlar.push({ ...r, dizilis: d });
    if (r.kazanan !== null) raunt[r.kazanan]++;
    ayar.rauntBitti?.();
  }
  return { raunt, kazanan: raunt[0] > raunt[1] ? 0 : raunt[1] > raunt[0] ? 1 : null, rauntlar, tohum };
}

export interface TurnuvaAyari extends HesapAyari {
  /** önce bu oyuncunun maçları hesaplanır (ör. öğrencinin robotu); sıralama ve tohumlar değişmez */
  once?: number;
  /** her maç bitince (maçın turnuvadaki sırası ile) */
  macBitti?: (sira: number, mac: SumoTurnuvaSonucu["maclar"][number]) => void;
  /** true dönerse hesap bırakılır (sayfadan çıkıldı ya da yeni turnuva başladı): söz TurnuvaIptal ile reddedilir */
  iptal?: () => boolean;
}
export class TurnuvaIptal extends Error { constructor() { super("turnuva bırakıldı"); } }

export async function fizikliSumoTurnuvasi(oyuncular: SumoOyuncu[], tohum = 1, ayar: TurnuvaAyari = {}): Promise<SumoTurnuvaSonucu> {
  const eslesmeler: { ev: number; dep: number; tohum: number }[] = [];
  let n = 0;
  for (let i = 0; i < oyuncular.length; i++) for (let j = i + 1; j < oyuncular.length; j++) eslesmeler.push({ ev: i, dep: j, tohum: tohum + n++ });
  const sira = eslesmeler.map((_, i) => i);
  if (ayar.once !== undefined) { const o = ayar.once, ilgili = (i: number) => eslesmeler[i].ev === o || eslesmeler[i].dep === o; sira.sort((x, y) => Number(ilgili(y)) - Number(ilgili(x)) || x - y); }
  const toplam = eslesmeler.length * 3;
  let biten = 0;
  const maclar: SumoTurnuvaSonucu["maclar"] = new Array(eslesmeler.length);
  for (const i of sira) {
    if (ayar.iptal?.()) throw new TurnuvaIptal();
    const e = eslesmeler[i];
    const onceki = biten;
    const s = await fizikliSumoMaci(oyuncular[e.ev].beyin, oyuncular[e.dep].beyin, e.tohum, { dilimMs: ayar.dilimMs, rauntBitti: () => { biten++; ayar.ilerleme?.(biten, toplam); } });
    /* maç iki rauntta bittiyse oynanmayan üçüncü raunt da "bitti" sayılır */
    biten = onceki + 3; ayar.ilerleme?.(biten, toplam);
    maclar[i] = { ev: e.ev, dep: e.dep, sonuc: s };
    ayar.macBitti?.(i, maclar[i]);
  }
  return { tablo: puanTablosu(oyuncular, maclar), maclar };
}

/** robot-motoru'daki sumoTurnuvasi ile aynı puanlama ve sıralama */
export function puanTablosu(oyuncular: SumoOyuncu[], maclar: SumoTurnuvaSonucu["maclar"]): SumoTabloSatiri[] {
  const satir: SumoTabloSatiri[] = oyuncular.map((o) => ({ kimlik: o.kimlik, ad: o.ad, sahip: o.sahip, o: 0, g: 0, b: 0, m: 0, alinan: 0, verilen: 0, puan: 0 }));
  for (const { ev, dep, sonuc: s } of maclar) {
    const [a, b] = [satir[ev], satir[dep]];
    a.o++; b.o++; a.alinan += s.raunt[0]; a.verilen += s.raunt[1]; b.alinan += s.raunt[1]; b.verilen += s.raunt[0];
    if (s.kazanan === 0) { a.g++; b.m++; a.puan += 3; } else if (s.kazanan === 1) { b.g++; a.m++; b.puan += 3; } else { a.b++; b.b++; a.puan++; b.puan++; }
  }
  return satir.slice().sort((x, y) => y.puan - x.puan || (y.alinan - y.verilen) - (x.alinan - x.verilen) || y.alinan - x.alinan || x.ad.localeCompare(y.ad, "tr"));
}

/** Strateji görevi gerçek fizikle: robot-motoru'daki stratejiDegerlendir ile aynı ölçütler ve tohumlar */
export async function fizikliStratejiDegerlendir(k: StratejiKartlari, d: StratejiDegerlendirme, ayar: HesapAyari = {}): Promise<{ yildiz: number; rauntlar: StratejiRauntu[] }> {
  const rauntlar: StratejiRauntu[] = [];
  const oz = [{}, d.rakipOzellik ?? {}] as [object, object];
  if (d.olcut === "mac") {
    let yildiz = 0;
    for (const [i, r] of d.rakipler.entries()) {
      const puan = [0, 0];
      for (let j = 0; j < 3 && puan[0] < 2 && puan[1] < 2; j++) {
        const sonuc = await fizikliRauntDilimli([kartBeyni(k), kartBeyni(HAZIR_RAKIPLER[r].kartlar)], DIZILISLER[j], (STRATEJI_TOHUMU + i) * 7 + j, RAUNT_SURESI, oz, ayar.dilimMs);
        if (sonuc.kazanan !== null) puan[sonuc.kazanan]++;
        rauntlar.push({ rakip: r, dizilis: DIZILISLER[j], sonuc, iyi: sonuc.kazanan === 0 });
        ayar.ilerleme?.(rauntlar.length, d.rakipler.length * 3);
      }
      if (puan[0] > puan[1]) yildiz++;
    }
    return { yildiz: Math.min(3, yildiz), rauntlar };
  }
  const r = d.rakipler[0];
  for (const [i, diz] of DIZILISLER.entries()) {
    const sonuc = await fizikliRauntDilimli([kartBeyni(k), kartBeyni(HAZIR_RAKIPLER[r].kartlar)], diz, STRATEJI_TOHUMU * 7 + i, RAUNT_SURESI, oz, ayar.dilimMs);
    const iyi = d.olcut === "kalmak" ? sonuc.kazanan !== 1 && hareketEtti(sonuc, 0) : sonuc.kazanan === 0;
    rauntlar.push({ rakip: r, dizilis: diz, sonuc, iyi });
    ayar.ilerleme?.(rauntlar.length, 3);
  }
  return { yildiz: rauntlar.filter((x) => x.iyi).length, rauntlar };
}
