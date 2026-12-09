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
  tur: "devre" | "mbot" | "sumo";
  tepsi?: TepsiOgesi[];
  /** masadaki sarı not kâğıdı (en çok 6 satır) */
  not?: string[];
  ortam?: Ortam;
  /** zamanla dalgalanan ortam: [orta, genlik, periyot (sn)] (kaplıca suyu) */
  ortamDalga?: { sicaklik?: [number, number, number] };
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
  /** sumo görevinde her adımın (ilk bitmemiş adım) rakibi */
  sumoRakipleri?: ("bekleyen" | "arayan" | "kacan" | "saldiran")[];
  /** örnek çözümün devresi: geliştirici atlamasında dünyadaki düzenek bununla kurulur */
  ornekDevre?: Devre;
}
