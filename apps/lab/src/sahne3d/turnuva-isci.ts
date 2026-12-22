/* Sumo turnuvasını ayrı bir iş parçacığında (Web Worker) gerçek fizikle hesaplar: sahne ve sayfa akıcı kalır.
   Gelen: oyuncuların Python kodları ve önce hesaplanacak oyuncu. Giden: ilerleme, biten her maç ve en sonda puan tablosu.
   Python yorumlayıcısı (Skulpt) sayfadaki aynı dosyalardan yüklenir. */
import { pythonBeyin } from "@sra/python";
import type { SumoOyuncu } from "@sra/robot-motoru";
import { fizikliSumoTurnuvasi } from "@sra/fizik/sumo-turnuva";

export interface IsciIstegi { oyuncular: { kimlik: string; ad: string; sahip?: string; kod: string }[]; once?: number; skulpt: string[] }
export type IsciMesaji =
  | { tur: "ilerleme"; bitti: number; toplam: number }
  | { tur: "mac"; sira: number; mac: unknown }
  | { tur: "bitti"; tablo: unknown }
  | { tur: "hata"; mesaj: string };

const g = globalThis as unknown as { window?: unknown; Sk?: unknown; postMessage: (m: IsciMesaji) => void };
self.onmessage = async (e: MessageEvent<IsciIstegi>) => {
  try {
    if (!g.Sk) {
      g.window ??= globalThis;
      for (const u of e.data.skulpt) (0, eval)(await (await fetch(u)).text());
    }
    const liste: SumoOyuncu[] = e.data.oyuncular.map((o) => {
      const b = pythonBeyin(o.kod);
      return { kimlik: o.kimlik, ad: o.ad, sahip: o.sahip, beyin: b.beyin ?? (() => [0, 0]) };
    });
    const sonuc = await fizikliSumoTurnuvasi(liste, 1, {
      once: e.data.once, dilimMs: 250,
      ilerleme: (bitti, toplam) => g.postMessage({ tur: "ilerleme", bitti, toplam }),
      macBitti: (sira, mac) => g.postMessage({ tur: "mac", sira, mac })
    });
    g.postMessage({ tur: "bitti", tablo: sonuc.tablo });
  } catch (err) { g.postMessage({ tur: "hata", mesaj: err instanceof Error ? err.message : String(err) }); }
};
