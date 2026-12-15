/* Lab ana ekranı: etkinlik kartları ve ilerleme. */
import { el, ikon, kursKarti, rozet } from "@sra/tasarim";
import { platformSeridi } from "@sra/tasarim/serit";
import { CIZGI_GOREVLERI, GOREVLER, LABIRENT_GOREVLERI } from "@sra/robot-motoru";
import { ilerleme } from "../ilerleme";
import kapakKar from "../assets/kapak-kar.webp";
import kapakKenshin from "../assets/kapak-kenshin.webp";
import kapakSiroline from "../assets/kapak-siroline.webp";
import kapakRizbot from "../assets/kapak-rizbot.webp";
import { uygulama } from "../uygulama";

/** Laboratuvarın bölümleri: adresin başı → bölümün adı */
const BOLUMLER: [string, string][] = [["kar", "Kar Küreme"], ["lig", "Mini Sumo Ligi"], ["cizgi", "Çizgi İzleyen Robot"], ["labirent", "Labirent Ustası"]];
/** Adresten şeridin başlığı: görev sayfasında görevin adı ve bölümü, listede bölümün adı, ana ekranda "Robotik Laboratuvarı" */
function yer(h: string): { baslik: string; konum?: string; son?: string } {
  const [bas, kimlik] = h.split("/");
  const bolum = BOLUMLER.find(([k]) => k === bas)?.[1];
  if (!bolum) return { baslik: "Robotik Laboratuvarı", konum: "Serbest çalışma" };
  if (!kimlik) return { baslik: bolum, konum: "Robotik Laboratuvarı" };
  const g = bas === "kar" ? GOREVLER.find((x) => x.kimlik === kimlik) : bas === "cizgi" ? CIZGI_GOREVLERI.find((x) => x.kimlik === kimlik) : LABIRENT_GOREVLERI.find((x) => x.kimlik === kimlik);
  const ozel: Record<string, string> = { ayar: "Ayar Atölyesi", kurulum: "Kurulum rehberi" };
  return { baslik: g?.ad ?? ozel[kimlik] ?? bolum, konum: bolum, son: `lab/#${h}` };
}
/** Laboratuvarın her ekranının üstündeki platform şeridi (Robotik atölyesine dönüş) */
export function ustKisim(): HTMLElement {
  const y = yer(location.hash.replace(/^#\/?/, ""));
  return platformSeridi({ kok: "../", atolyeAdresi: "#atolye/robotik", atolye: "Robotik", baslik: y.baslik, konum: y.konum, sonAdres: y.son });
}

export function ana(root: HTMLElement) {
  const yildiz = ilerleme.toplamYildiz(), toplam = GOREVLER.length * 3;
  const cYildiz = ilerleme.toplamYildiz("cizgi-"), cToplam = CIZGI_GOREVLERI.length * 3;
  const lYildiz = ilerleme.toplamYildiz("lb-"), lToplam = LABIRENT_GOREVLERI.length * 3;
  const kahraman = el("section", "l-kahraman sra-sarmal sra-belir", {},
    el("p", "l-ust", {}, "Robotik Laboratuvarı"),
    el("h1", "", {}, "Robotunu programla, ", el("span", "", {}, "karla mücadele et.")),
    el("p", "l-alt", {}, "Python ile yazdığın kod, tarayıcıdaki robotu yönetir. Karlı sokakları aç, akademinin Kenshin'iyle sumo liginde yarış, SiroLine'ı 3D pistte koştur, RizBot'la labirentten çık."));
  const izgara = el("div", "l-etkinlikler sra-sarmal");
  izgara.append(
    kursKarti({ kimlik: "kar", etiket: `${GOREVLER.length} görev · ${yildiz}/${toplam} yıldız`, baslik: "Kar Küreme Robotu", renk: "var(--sra-kurs-lab)",
      aciklama: "Bataryası sınırlı robotla karlı sokakları aç: sıralı komutlar, döngüler, sensörler ve enerji planlaması.",
      bilgi: yildiz ? "Devam et" : "Başla", bilgiIkon: "robot", gorsel: kapakKar, href: "#kar" }),
    kursKarti({ kimlik: "lig", etiket: "3D · herkes herkesle", baslik: "Mini Sumo Ligi", renk: "var(--sra-vurgu)",
      aciklama: "Akademinin yarışma robotu Kenshin ringde. Sensörlerini oku, taktiğini yaz, rakiplerini ringden çıkar.",
      bilgi: ilerleme.lig() ? "Robotun hazır" : "Robotunu yaz", bilgiIkon: "kisiler", gorsel: kapakKenshin, href: "#lig" }),
    kursKarti({ kimlik: "cizgi", etiket: `3D · ${CIZGI_GOREVLERI.length} pist · ${cYildiz}/${cToplam} yıldız`, baslik: "Çizgi İzleyen Robot", renk: "#e0a800",
      aciklama: "Akademinin SiroLine robotu 3D pistte. Sekiz sensörü oku, iki motoru Python'la yönet; hızdan PID'ye.",
      bilgi: cYildiz ? "Devam et" : "Başla", bilgiIkon: "robot", gorsel: kapakSiroline, href: "#cizgi" }),
    kursKarti({ kimlik: "labirent", etiket: `3D · ${LABIRENT_GOREVLERI.length} görev · ${lYildiz}/${lToplam} yıldız`, baslik: "Labirent Ustası", renk: "#2f6fe0",
      aciklama: "RizBot MEB ölçülerindeki labirentte. Duvar sensörlerini oku; sağ el kuralından hafızalı aramaya, en hızlı çıkışı bul.",
      bilgi: lYildiz ? "Devam et" : "Başla", bilgiIkon: "robot", gorsel: kapakRizbot, href: "#labirent" })
  );
  const notlar = el("section", "l-not sra-sarmal", {},
    el("div", "sra-kart l-not__ic", {}, ikon("bilgi", "l-not__ikon"),
      el("p", "", {}, "Devre kurmayı ve Arduino'yu derste Tinkercad'de yapıyoruz. Laboratuvar onun yapmadığına odaklanır: ", el("b", "", {}, "robotun karar vermesi, enerji planı ve sınıfça yarışma"), ". Her şey bu bilgisayarda çalışır; kurulum gerekmez."),
      uygulama.mod === "yerel" ? rozet("İlerleme bu cihazda") : rozet(uygulama.mod === "deneme" ? "Deneme modu" : "Hesaplar açık")));
  root.replaceChildren(ustKisim(), el("main", "l-ana", { id: "ana" }, kahraman, izgara, notlar));
}
