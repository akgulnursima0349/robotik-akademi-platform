/* Platform şeridi: portaldan açılan her uygulamanın (Kodla Oyna, Lab, Arduino, C++, etkinlikler) üstündeki ortak çubuk.
   Logo portala, geri bağlantısı dersin atölyesine gider; ortada dersin adı ve sırası. Tasarım sisteminin iki sürümünden
   bağımsızdır: kendi küçük stilini bir kez ekler. Açılan dersi "son kalınan yer" olarak kaydeder (portal ana sayfası okur). */
import { el } from "./dom";
import logo from "./logo.webp";

export interface SonYer {
  /** portal kökünden göreli adres (ör. "oyun/atolye.html#fener", "#ders/donmek") */
  adres: string;
  ad: string;
  /** atölyenin adı (ör. "Arduino") */
  atolye: string;
  zaman: number;
}
export const SON_YER_ANAHTARI = "sra-son";

export function sonYeriYaz(y: Omit<SonYer, "zaman">, depo: Pick<Storage, "setItem"> | null = depoAl()): void {
  try { depo?.setItem(SON_YER_ANAHTARI, JSON.stringify({ ...y, zaman: Date.now() })); } catch { /* kapalı depolama: kayıt yok */ }
}
/** Kayıtlı son yer; bozuksa ya da yoksa null */
export function sonYeriOku(depo: Pick<Storage, "getItem"> | null = depoAl()): SonYer | null {
  try {
    const v = JSON.parse(depo?.getItem(SON_YER_ANAHTARI) ?? "null");
    if (!v || typeof v.adres !== "string" || typeof v.ad !== "string" || typeof v.atolye !== "string") return null;
    if (/^(https?:|\/\/|javascript:)/i.test(v.adres)) return null;
    return { adres: v.adres, ad: v.ad, atolye: v.atolye, zaman: Number(v.zaman) || 0 };
  } catch { return null; }
}
function depoAl(): Storage | null { try { return localStorage; } catch { return null; } }

const STIL = `
.sra-serit{position:relative;z-index:20;display:flex;align-items:center;gap:12px;min-height:56px;padding:6px clamp(10px,3vw,24px);background:#EEEAFF;color:#17144A;font:700 15px/1.2 "Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 2px 0 #CFC6FA}
.sra-serit a{color:inherit;text-decoration:none}
.sra-serit__logo{display:flex;flex:none;border-radius:50%}
.sra-serit__logo img{width:36px;height:36px;border-radius:50%;border:2px solid #fff;background:#fff;display:block}
.sra-serit__geri{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px 0 10px;border-radius:999px;background:#fff;color:#4A2DC2 !important;font-weight:800;box-shadow:0 3px 0 #CFC6FA;white-space:nowrap}
.sra-serit__geri:hover{background:#F6F3FF}
.sra-serit__geri:focus-visible,.sra-serit__logo:focus-visible{outline:3px solid #6A48F0;outline-offset:2px}
.sra-serit__geri svg{width:18px;height:18px;flex:none}
.sra-serit__yer{display:flex;flex-direction:column;min-width:0;margin-left:4px}
.sra-serit__yer b{font:800 16px/1.2 "Baloo 2","Nunito",system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sra-serit__yer small{color:#5A5478;font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sra-serit__sag{margin-left:auto;display:flex;align-items:center;gap:8px;flex:none}
@media (max-width:560px){.sra-serit__geri span{display:none}.sra-serit__geri{padding:0 12px}.sra-serit__yer b{font-size:15px}}
@media print{.sra-serit{display:none}}
`;
const GERI_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export interface SeritAyari {
  /** portal kökünün adresi, bu sayfadan göreli (ör. "../") */
  kok: string;
  /** atölyenin portal içindeki adresi (ör. "#atolye/arduino") */
  atolyeAdresi: string;
  /** atölyenin adı: "← Arduino" */
  atolye: string;
  /** dersin adı (yoksa yalnız atölye) */
  baslik?: string;
  /** dersin yeri: "Işık ve düğme · 1/3" */
  konum?: string;
  /** sağda duracak düğmeler (ses, ayarlar…) */
  sag?: Node[];
  /** son kalınan yer olarak yazılacak adres (portal kökünden göreli); verilmezse yazılmaz */
  sonAdres?: string;
}

/** Şeridi kurar; aynı sayfada yeniden çağrılınca yeni şerit döner (eskisini çağıran kaldırır) */
export function platformSeridi(a: SeritAyari): HTMLElement {
  if (!document.getElementById("sra-serit-stil")) document.head.append(el("style", "", { id: "sra-serit-stil" }, STIL));
  const geri = el("a", "sra-serit__geri", { href: a.kok + a.atolyeAdresi, id: "sra-serit-geri", "aria-label": `${a.atolye} atölyesine dön` }, el("span", "", {}, a.atolye));
  geri.insertAdjacentHTML("afterbegin", GERI_OK);
  const yer = a.baslik ? el("div", "sra-serit__yer", {}, el("b", "", {}, a.baslik), a.konum ? el("small", "", {}, a.konum) : null) : null;
  if (a.baslik && a.sonAdres) sonYeriYaz({ adres: a.sonAdres, ad: a.baslik, atolye: a.atolye });
  return el("nav", "sra-serit", { "aria-label": "Platform" },
    el("a", "sra-serit__logo", { href: a.kok, "aria-label": "Sivas Robotik Akademi ana sayfası" }, el("img", "", { src: logo, alt: "", width: "36", height: "36" })),
    geri, yer, a.sag?.length ? el("div", "sra-serit__sag", {}, ...a.sag) : null);
}
