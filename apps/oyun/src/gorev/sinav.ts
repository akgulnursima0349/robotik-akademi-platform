/* Küçük sınav motoru: sorular sırayla; yanlış yanıt cezalandırılmaz, açıklaması gösterilir ve tekrar denenir.
   Not ya da süre yok. Sonuç (her soruda kaç denemede bilindiği) kayda yazılır; ileride öğretmen paneline gider. */
export interface Soru {
  id: string;
  /** soru metni; "kod" varsa altında kod parçası gösterilir */
  metin: string;
  kod?: string;
  secenekler: string[];
  /** doğru seçeneğin sırası */
  dogru: number;
  /** yanıttan sonra gösterilen açıklama (doğru ya da yanlış) */
  aciklama: string;
}
export interface SinavTanimi { id: string; baslik: string; sorular: Soru[] }
export interface SinavSonucu { zaman: number; sorular: { id: string; deneme: number }[] }

export class Sinav {
  private sira = 0;
  private denemeler: number[];
  private elenen = new Set<number>();
  /** şimdiki soru doğru yanıtlandı mı */
  cozuldu = false;
  constructor(readonly tanim: SinavTanimi) { this.denemeler = tanim.sorular.map(() => 0); }
  get soru(): Soru | null { return this.tanim.sorular[this.sira] ?? null; }
  get siraNo() { return this.sira; }
  get bitti() { return this.sira >= this.tanim.sorular.length; }
  /** yanlış yanıtlanıp kapatılan seçenekler */
  get kapali(): ReadonlySet<number> { return this.elenen; }
  yanitla(secenek: number): { dogru: boolean; aciklama: string } {
    const s = this.soru;
    if (!s || this.cozuldu || this.elenen.has(secenek)) throw new Error("Bu yanıt şu an verilemez.");
    this.denemeler[this.sira]++;
    const dogru = secenek === s.dogru;
    if (dogru) this.cozuldu = true; else this.elenen.add(secenek);
    return { dogru, aciklama: s.aciklama };
  }
  /** doğru yanıtlanan sorudan sonrakine geç */
  ilerle() {
    if (!this.cozuldu) throw new Error("Önce soruyu yanıtla.");
    this.sira++; this.cozuldu = false; this.elenen.clear();
  }
  sonuc(zaman = Date.now()): SinavSonucu {
    return { zaman, sorular: this.tanim.sorular.map((s, i) => ({ id: s.id, deneme: this.denemeler[i] })) };
  }
}
