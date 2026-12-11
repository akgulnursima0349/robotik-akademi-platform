/* C++ Atölyesi: çıktı karşılaştırması (yorumlayıcıyı yüklemeden sayfada da kullanılır) */

/** çıktıları karşılaştırırken satır sonlarındaki boşluklar ve en sondaki boş satırlar sayılmaz */
export function ciktiDuzle(s: string): string {
  return s.replace(/\r/g, "").split("\n").map((x) => x.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");
}
