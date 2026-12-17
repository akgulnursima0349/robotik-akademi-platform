/* Akıcılık bekçisi: oyun takılıyorsa grafik kalitesini bir basamak düşürmeyi önerir.
   Kare sürelerinin ortancasına bakar; yükleme anındaki tek tük takılmalar karar değiştirmez. */
export class AkicilikBekcisi {
  private sureler: number[] = [];
  private toplam = 0;
  private bekle: number;
  /**
   * @param esik bu kare hızının altı takılma sayılır
   * @param pencere kaç saniyelik kare bakılır
   * @param ilkBekleme açılışta ve her düşürmeden sonra ölçmeden geçen süre (sn)
   */
  constructor(private esik = 26, private pencere = 4, private ilkBekleme = 5) { this.bekle = ilkBekleme; }
  /** her karede gerçek geçen süreyle çağrılır; true: kaliteyi düşür */
  olc(dt: number): boolean {
    /* sekme arkadaydı ya da sayfa dondu: bu kareyi sayma */
    if (!(dt > 0) || dt > 0.5) return false;
    if (this.bekle > 0) { this.bekle -= dt; return false; }
    this.sureler.push(dt); this.toplam += dt;
    if (this.toplam < this.pencere) return false;
    const sirali = [...this.sureler].sort((a, b) => a - b);
    const ortanca = sirali[sirali.length >> 1];
    this.sifirla();
    if (ortanca > 1 / this.esik) { this.bekle = this.ilkBekleme; return true; }
    return false;
  }
  /** ölçümü baştan başlatır (ör. bölge yüklendiğinde) */
  sifirla(bekleme = 0) { this.sureler = []; this.toplam = 0; if (bekleme) this.bekle = bekleme; }
}
