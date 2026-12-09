/* Laboratuvar görevinin tanımı: veri dosyalarında (veri/lablar) yazılır, kabuk bunu okuyup masayı kurar. */
import type { Olcut } from "./gozlem";
import type { KodDurumu } from "./kodPaneli";
import type { TepsiOgesi } from "./masa";
import type { Ortam } from "../devre/parcalar";
import type { Devre } from "../devre/devre";
import type { Pist } from "../cizgi";

export interface OrtamDurumu { id: string; etiket: string; ortam: Partial<Ortam> }
export interface LabTanimi {
  id: string;
  baslik: string;
  /** kod panelinin üstündeki dosya adı */
  dosya: string;
  /** görev kartındaki açıklama */
  gorev: string;
  tur: "devre" | "mbot";
  tepsi?: TepsiOgesi[];
  /** masadaki sarı not kâğıdı (en çok 6 satır) */
  not?: string[];
  ortam?: Ortam;
  /** ortamı değiştiren düğme (ör. pencereyi aç/kapat) */
  ortamDugmesi?: OrtamDurumu[];
  seriEkran?: boolean;
  /** araç kutusunda açık bloklar */
  bloklar: string[];
  baslangic: KodDurumu;
  adimlar: { ad: string; ipucu: string; olcutler: Olcut[] }[];
  /** hepsi sağlanınca görev biter */
  basari: Olcut[];
  sonuc: { baslik: string; metin: string; dugme: string };
  /** örnek çözüm: testler ve gerçek Arduino derleyicisiyle denetim için */
  cozum: string;
  /** mBot görevinin pisti (verilmezse maden istasyonunun masa pisti) */
  pist?: Pist;
  /** aynı programın sırayla denendiği pistler (tüneller); verilirse pist yerine bunlar kullanılır */
  pistler?: Pist[];
  /** örnek çözümün devresi: geliştirici atlamasında dünyadaki düzenek bununla kurulur */
  ornekDevre?: Devre;
}
