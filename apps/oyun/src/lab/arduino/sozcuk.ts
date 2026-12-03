/* Sözcük çözücü: Arduino kaynak metnini simgelere ayırır. #define ve #include burada işlenir. */
import { DerlemeHatasi } from "./hata";

export type SimgeTuru = "sayi" | "metin" | "karakter" | "ad" | "isaret" | "son";
export interface Simge {
  tur: SimgeTuru;
  /** kaynakta yazıldığı biçim (#define ile gelen simgede makronun içindeki biçim) */
  yazi: string;
  satir: number;
  sutun: number;
  /** sayılarda değer ve sonek bilgisi */
  sayi?: number;
  ondalik?: boolean;
  sonek?: "" | "L" | "U" | "UL";
}

/** Uzun işaretler önce denenir */
const ISARETLER = ["<<=", ">>=", "...", "->", "++", "--", "<<", ">>", "<=", ">=", "==", "!=", "&&", "||", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "::",
  "+", "-", "*", "/", "%", "=", "<", ">", "!", "~", "&", "|", "^", "?", ":", ";", ",", ".", "(", ")", "{", "}", "[", "]"];

export interface SozcukSonucu { simgeler: Simge[]; kitapliklar: string[] }

export function sozcukle(kaynak: string): SozcukSonucu {
  const simgeler: Simge[] = [];
  const kitapliklar: string[] = [];
  const makrolar = new Map<string, Simge[]>();
  let i = 0, satir = 1, satirBasi = 0;
  const n = kaynak.length;
  const hata = (mesaj: string, s = satir): never => { throw new DerlemeHatasi(mesaj, s); };
  const sutun = () => i - satirBasi + 1;

  while (i < n) {
    const c = kaynak[i];
    if (c === "\n") { satir++; i++; satirBasi = i; continue; }
    if (c === " " || c === "\t" || c === "\r") { i++; continue; }
    /* yorumlar */
    if (c === "/" && kaynak[i + 1] === "/") { while (i < n && kaynak[i] !== "\n") i++; continue; }
    if (c === "/" && kaynak[i + 1] === "*") {
      const bas = satir; i += 2;
      while (i < n && !(kaynak[i] === "*" && kaynak[i + 1] === "/")) { if (kaynak[i] === "\n") { satir++; satirBasi = i + 1; } i++; }
      if (i >= n) hata("Yorum kapanmamış: /* ile açılan yorum */ ile kapatılmalı.", bas);
      i += 2; continue;
    }
    /* ön işlemci satırları */
    if (c === "#") {
      let son = i; while (son < n && kaynak[son] !== "\n") son++;
      const metin = kaynak.slice(i, son).replace(/\/\/.*$/, "").trim();
      const inc = metin.match(/^#\s*include\s*[<"]\s*([\w./]+)\s*[>"]$/);
      const def = metin.match(/^#\s*define\s+([A-Za-z_]\w*)(\(?)(.*)$/);
      if (inc) kitapliklar.push(inc[1]);
      else if (def) {
        if (def[2] === "(") hata(`#define ${def[1]}(…) gibi parametreli makrolar oyunda desteklenmiyor; yerine bir fonksiyon yaz.`);
        const ic = sozcukle(def[3]).simgeler.filter((s) => s.tur !== "son").map((s) => ({ ...s, satir }));
        makrolar.set(def[1], ic);
      } else if (/^#\s*(include|define)/.test(metin)) hata(`Bu satır anlaşılamadı: ${metin}`);
      else if (!/^#\s*(pragma|ifndef|ifdef|endif|if|else|undef)\b/.test(metin)) hata(`Bilinmeyen ön işlemci komutu: ${metin}`);
      i = son; continue;
    }
    const s0 = sutun();
    /* sayılar */
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(kaynak[i + 1] ?? ""))) {
      let j = i, ondalik = false, deger: number;
      if (c === "0" && /[xX]/.test(kaynak[i + 1] ?? "")) { j += 2; while (/[0-9a-fA-F]/.test(kaynak[j] ?? "")) j++; deger = parseInt(kaynak.slice(i + 2, j), 16); }
      else if (c === "0" && /[bB]/.test(kaynak[i + 1] ?? "")) { j += 2; while (/[01]/.test(kaynak[j] ?? "")) j++; deger = parseInt(kaynak.slice(i + 2, j), 2); }
      else {
        while (/[0-9]/.test(kaynak[j] ?? "")) j++;
        if (kaynak[j] === "." ) { ondalik = true; j++; while (/[0-9]/.test(kaynak[j] ?? "")) j++; }
        if (/[eE]/.test(kaynak[j] ?? "") && /[-+0-9]/.test(kaynak[j + 1] ?? "")) { ondalik = true; j += 2; while (/[0-9]/.test(kaynak[j] ?? "")) j++; }
        deger = Number(kaynak.slice(i, j));
      }
      let sonek: Simge["sonek"] = "";
      const ek = kaynak.slice(j).match(/^[uUlLfF]+/)?.[0] ?? "";
      if (/f/i.test(ek)) ondalik = true;
      if (/u/i.test(ek) && /l/i.test(ek)) sonek = "UL"; else if (/l/i.test(ek)) sonek = "L"; else if (/u/i.test(ek)) sonek = "U";
      j += ek.length;
      if (/[A-Za-z_]/.test(kaynak[j] ?? "")) hata(`Sayı ile harf bitişik yazılmış: ${kaynak.slice(i, j + 1)}… Değişken adları rakamla başlayamaz.`);
      simgeler.push({ tur: "sayi", yazi: kaynak.slice(i, j), satir, sutun: s0, sayi: deger, ondalik, sonek });
      i = j; continue;
    }
    /* adlar ve makrolar */
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (/[A-Za-z0-9_]/.test(kaynak[j] ?? "")) j++;
      const ad = kaynak.slice(i, j);
      const makro = makrolar.get(ad);
      /* Arduino'nun eski ikili yazımı: B1010 */
      if (/^B[01]{1,8}$/.test(ad)) simgeler.push({ tur: "sayi", yazi: ad, satir, sutun: s0, sayi: parseInt(ad.slice(1), 2), ondalik: false, sonek: "" });
      else if (makro) for (const m of makro) simgeler.push({ ...m, satir, sutun: s0 });
      else simgeler.push({ tur: "ad", yazi: ad, satir, sutun: s0 });
      i = j; continue;
    }
    /* Türkçe harf ya da başka alfabe: değişken adında kullanılamaz */
    if (/[ğüşıöçĞÜŞİÖÇ]/.test(c)) hata(`"${c}" harfi kodda kullanılamaz. Arduino değişken adlarında Türkçe harf kabul etmez: ı yerine i, ş yerine s yaz.`);
    /* metin ve karakter */
    if (c === '"' || c === "'") {
      let j = i + 1, deger = "";
      while (j < n && kaynak[j] !== c) {
        if (kaynak[j] === "\n") hata(c === '"' ? "Metin kapanmamış: tırnak \" ile bitmeli." : "Karakter kapanmamış: ' ile bitmeli.");
        if (kaynak[j] === "\\") { const k = kaynak[j + 1]; deger += k === "n" ? "\n" : k === "t" ? "\t" : k === "r" ? "\r" : k === "0" ? "\0" : k; j += 2; continue; }
        deger += kaynak[j++];
      }
      if (j >= n) hata("Metin kapanmamış: tırnak işareti eksik.");
      if (c === "'" && [...deger].length !== 1) hata(`Tek tırnak içine yalnız bir karakter yazılır: '${deger}'. Metin için çift tırnak kullan: "${deger}".`);
      simgeler.push({ tur: c === '"' ? "metin" : "karakter", yazi: deger, satir, sutun: s0 });
      i = j + 1; continue;
    }
    const isaret = ISARETLER.find((x) => kaynak.startsWith(x, i));
    if (!isaret) hata(`Beklenmeyen karakter: "${c}"`);
    simgeler.push({ tur: "isaret", yazi: isaret!, satir, sutun: s0 });
    i += isaret!.length;
  }
  simgeler.push({ tur: "son", yazi: "", satir, sutun: sutun() });
  return { simgeler, kitapliklar };
}
