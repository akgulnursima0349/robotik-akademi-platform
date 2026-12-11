/* C++ Atölyesi: programları sayfayı dondurmadan ayrı bir iş parçacığında çalıştırır.
   İstek: { no, kod, girdiler } → yanıt: { no, sonuclar } (her girdi için bir sonuç, sırayla). */
import { cppCalistir } from "./calistir";

self.onmessage = (e: MessageEvent<{ no: number; kod: string; girdiler: string[] }>) => {
  const { no, kod, girdiler } = e.data;
  const sonuclar = [];
  for (const g of girdiler) {
    const s = cppCalistir(kod, g);
    sonuclar.push(s);
    if (s.hata?.tur === "derleme") break; // derlenmeyen program öteki girdilerde de derlenmez
  }
  (self as unknown as Worker).postMessage({ no, sonuclar });
};
