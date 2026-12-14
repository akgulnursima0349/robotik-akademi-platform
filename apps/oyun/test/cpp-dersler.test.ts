/* C++ Atölyesi dersleri: her dersin örnek programı ve örnek çözümü atölyenin yorumlayıcısında çalışır, görev testlerini geçer;
   başlangıç kodu derlenir ama görevi geçmez. Bilgisayarda g++ varsa aynı çözümler gerçek derleyiciyle de derlenip çalıştırılır
   (CI'da ubuntu'da var): böylece beklenen çıktılar gerçek C++'la aynı. */
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CPP_DERSLERI, CPP_MODULLERI } from "@sra/mufredat/cpp";
import { ciktiDuzle, cppCalistir } from "../src/cpp/calistir";

const B = "#include <iostream>\nusing namespace std;\n\n";
const CI = "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\n";

const COZUMLER: Record<string, string> = {
  merhaba: `${B}int main() {\n  cout << "Merhaba Sivas!" << endl;\n  cout << "Robot hazır" << endl;\n  return 0;\n}\n`,
  degiskenler: `${B}int main() {\n  int hiz = 18;\n  int sure = 7;\n  int yol = hiz * sure;\n  cout << yol << " cm" << endl;\n  cout << yol / 100 << " metre " << yol % 100 << " cm" << endl;\n  return 0;\n}\n`,
  girdi: `${B}int main() {\n  int en, boy;\n  cin >> en >> boy;\n  cout << "Alan: " << en * boy << endl;\n  cout << "Çevre: " << 2 * (en + boy) << endl;\n  return 0;\n}\n`,
  "tek-cift": `${B}int main() {\n  int sayi;\n  cin >> sayi;\n  if (sayi % 2 == 0) {\n    cout << "Çift" << endl;\n  } else {\n    cout << "Tek" << endl;\n  }\n  return 0;\n}\n`,
  engel: `${B}int main() {\n  int uzaklik;\n  cin >> uzaklik;\n  if (uzaklik < 10) cout << "DUR" << endl;\n  else if (uzaklik < 30) cout << "YAVAŞLA" << endl;\n  else cout << "İLERİ" << endl;\n  return 0;\n}\n`,
  "geri-sayim": `${B}int main() {\n  int n;\n  cin >> n;\n  for (int i = n; i >= 1; i--) {\n    cout << i << endl;\n  }\n  cout << "Kalkış!" << endl;\n  return 0;\n}\n`,
  olcumler: `${B}int main() {\n  int olcum;\n  int toplam = 0;\n  int adet = 0;\n  cin >> olcum;\n  while (olcum != 0) {\n    toplam = toplam + olcum;\n    adet++;\n    cin >> olcum;\n  }\n  cout << "Toplam: " << toplam << endl;\n  cout << "Adet: " << adet << endl;\n  return 0;\n}\n`,
  fonksiyon: `${B}int enBuyuk(int a, int b, int c) {\n  int enIyi = a;\n  if (b > enIyi) enIyi = b;\n  if (c > enIyi) enIyi = c;\n  return enIyi;\n}\n\nint main() {\n  int a, b, c;\n  cin >> a >> b >> c;\n  cout << "Kazanan puan: " << enBuyuk(a, b, c) << endl;\n  return 0;\n}\n`,
  dizi: `${B}int main() {\n  int olcum[5];\n  for (int i = 0; i < 5; i++) cin >> olcum[i];\n  int enIyi = olcum[0];\n  int yer = 0;\n  for (int i = 1; i < 5; i++) {\n    if (olcum[i] > enIyi) {\n      enIyi = olcum[i];\n      yer = i;\n    }\n  }\n  cout << "En büyük: " << enIyi << endl;\n  cout << "Sıra: " << yer + 1 << endl;\n  return 0;\n}\n`,
  kalibrasyon: `${CI}int main() {\n  int n;\n  cin >> n;\n  int okuma[20];\n  int toplam = 0;\n  for (int i = 0; i < n; i++) {\n    cin >> okuma[i];\n    toplam = toplam + okuma[i];\n  }\n  double esik = toplam / (double) n;\n  cout << "Eşik: " << fixed << setprecision(1) << esik << endl;\n  for (int i = 0; i < n; i++) {\n    if (okuma[i] < esik) cout << "S ";\n    else cout << "B ";\n  }\n  cout << endl;\n  return 0;\n}\n`,
  "siralama": "#include <iostream>\nusing namespace std;\n\nint main() {\n  int n;\n  cin >> n;\n  int a[20];\n  for (int i = 0; i < n; i++) cin >> a[i];\n  int takas = 0;\n  for (int tur = 0; tur < n - 1; tur++) {\n    for (int i = 0; i < n - 1 - tur; i++) {\n      if (a[i] > a[i + 1]) {\n        int gecici = a[i];\n        a[i] = a[i + 1];\n        a[i + 1] = gecici;\n        takas++;\n      }\n    }\n  }\n  cout << \"Sıralı:\";\n  for (int i = 0; i < n; i++) cout << \" \" << a[i];\n  cout << endl;\n  cout << \"Takas: \" << takas << endl;\n  return 0;\n}\n",
  "ikili-arama": "#include <iostream>\nusing namespace std;\n\nint main() {\n  int n;\n  cin >> n;\n  int a[50];\n  for (int i = 0; i < n; i++) cin >> a[i];\n  int aranan;\n  cin >> aranan;\n  int sol = 0, sag = n - 1, bakilan = 0, yer = -1;\n  while (sol <= sag) {\n    int orta = (sol + sag) / 2;\n    bakilan++;\n    if (a[orta] == aranan) { yer = orta; break; }\n    else if (a[orta] < aranan) sol = orta + 1;\n    else sag = orta - 1;\n  }\n  if (yer >= 0) cout << \"Bulundu: \" << yer + 1 << \". sırada\" << endl;\n  else cout << \"Bulunamadı\" << endl;\n  cout << \"Bakılan: \" << bakilan << endl;\n  return 0;\n}\n",
  "ozyineleme": "#include <iostream>\nusing namespace std;\n\nint yollar(int n) {\n  if (n == 1) return 1;\n  if (n == 2) return 2;\n  return yollar(n - 1) + yollar(n - 2);\n}\n\nint main() {\n  int n;\n  cin >> n;\n  cout << n << \" basamak için \" << yollar(n) << \" yol var\" << endl;\n  return 0;\n}\n",
  "bitler": "#include <iostream>\nusing namespace std;\n\nint main() {\n  int x;\n  cin >> x;\n  int acik = 0;\n  cout << \"Bitler: \";\n  for (int i = 7; i >= 0; i--) {\n    int bit = (x >> i) & 1;\n    cout << bit;\n    acik += bit;\n  }\n  cout << endl;\n  cout << \"Basılı tampon: \" << acik << endl;\n  if (x & 1) cout << \"Sol tampon: basılı\" << endl;\n  else cout << \"Sol tampon: serbest\" << endl;\n  return 0;\n}\n",
  "durum-makinesi": "#include <iostream>\nusing namespace std;\n\nconst int BEKLE = 0;\nconst int ILERI = 1;\nconst int DON = 2;\n\nint main() {\n  int durum = BEKLE;\n  int olay;\n  cin >> olay;\n  while (olay != 0) {\n    switch (durum) {\n      case BEKLE:\n        if (olay == 1) durum = ILERI;\n        break;\n      case ILERI:\n        if (olay == 2) durum = DON;\n        else if (olay == 4) durum = BEKLE;\n        break;\n      case DON:\n        if (olay == 3) durum = ILERI;\n        else if (olay == 4) durum = BEKLE;\n        break;\n    }\n    if (durum == BEKLE) cout << \"BEKLE\" << endl;\n    else if (durum == ILERI) cout << \"İLERİ\" << endl;\n    else cout << \"DÖN\" << endl;\n    cin >> olay;\n  }\n  return 0;\n}\n",
  "suzgec": "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n  int n;\n  cin >> n;\n  int okuma[50];\n  for (int i = 0; i < n; i++) cin >> okuma[i];\n  double enYuksek = 0;\n  cout << fixed << setprecision(1);\n  cout << \"Süzülmüş:\";\n  for (int i = 2; i < n; i++) {\n    double ort = (okuma[i - 2] + okuma[i - 1] + okuma[i]) / 3.0;\n    cout << \" \" << ort;\n    if (i == 2 || ort > enYuksek) enYuksek = ort;\n  }\n  cout << endl;\n  cout << \"En yüksek: \" << enYuksek << endl;\n  return 0;\n}\n"
};

const gecer = (kod: string, girdi: string, beklenen: string) => {
  const s = cppCalistir(kod, girdi);
  return s.hata === null && ciktiDuzle(s.cikti) === ciktiDuzle(beklenen);
};

describe("C++ Atölyesi müfredatı", () => {
  it("ders kimlikleri benzersiz, her derste en az bir test ve çözüm var", () => {
    const kimlikler = CPP_DERSLERI.map((d) => d.kimlik);
    expect(new Set(kimlikler).size).toBe(kimlikler.length);
    expect(CPP_MODULLERI.every((m) => m.seviyeler.some((x) => x === "ortaokul" || x === "lise") && m.dersler.length > 0)).toBe(true);
    expect(CPP_MODULLERI.filter((m) => m.seviyeler.includes("lise")).map((m) => m.kimlik)).toEqual(["ilk-adimlar", "karar-dongu", "fonksiyon-dizi", "algoritmalar", "gomulu"]);
    for (const d of CPP_DERSLERI) {
      expect(d.testler.length, d.kimlik).toBeGreaterThan(0);
      expect(COZUMLER[d.kimlik], d.kimlik).toBeTruthy();
    }
  });

  for (const d of CPP_DERSLERI) describe(d.kimlik, () => {
    it("örnek program hatasız çalışır ve bir şey yazar", () => {
      const s = cppCalistir(d.ornek, d.ornekGirdi ?? "");
      expect(s.hata, s.hata?.mesaj).toBeNull();
      expect(s.cikti.length).toBeGreaterThan(0);
    });
    it("örnek çözüm bütün testleri geçer", () => {
      for (const x of d.testler) {
        const s = cppCalistir(COZUMLER[d.kimlik], x.girdi);
        expect(s.hata, s.hata?.mesaj).toBeNull();
        expect(ciktiDuzle(s.cikti)).toBe(ciktiDuzle(x.beklenen));
      }
    });
    it("başlangıç kodu derlenir ama görevi geçmez", () => {
      const s = cppCalistir(d.baslangic, d.testler[0].girdi);
      expect(s.hata?.tur === "derleme" ? s.hata.mesaj : null).toBeNull();
      expect(d.testler.every((x) => gecer(d.baslangic, x.girdi, x.beklenen))).toBe(false);
    });
  });
});

describe("C++ konsol kipi", () => {
  const calis = (govde: string, girdi = "", ust = "") => cppCalistir(`#include <iostream>\n#include <cmath>\n#include <string>\n#include <iomanip>\nusing namespace std;\n${ust}\nint main() {\n${govde}\nreturn 0;\n}\n`, girdi);

  it("cout sayıları C++ gibi yazar", () => {
    expect(calis(`cout << 7 / 2 << " " << 7 / 2.0 << " " << 1.0 / 3 << " " << 1e7 << " " << 0.0001 << " " << 123456789.0 << endl;`).cikti)
      .toBe("3 3.5 0.333333 1e+07 0.0001 1.23457e+08\n");
    expect(calis(`cout << fixed << setprecision(2) << 3.14159 << " " << 2.0 << endl;`).cikti).toBe("3.14 2.00\n");
    expect(calis(`cout << sqrt(2) << " " << pow(2, 10) << " " << abs(-5) << endl;`).cikti).toBe("1.41421 1024 5\n");
    expect(calis(`char c = 'A'; bool b = true; cout << c << " " << b << " " << (3 > 5) << endl;`).cikti).toBe("A 1 0\n");
  });

  it("int 32 bit: 300 * 300 taşmaz", () => {
    expect(calis(`int x = 300 * 300; cout << x << " " << sizeof(int) << endl;`).cikti).toBe("90000 4\n");
  });

  it("cin sayı, sözcük ve satır okur", () => {
    expect(calis(`int a; double b; string s; cin >> a >> b >> s; cout << a + 1 << " " << b * 2 << " " << s << endl;`, "4 1.5 Ali").cikti).toBe("5 3 Ali\n");
    expect(calis(`int n; string satir; cin >> n; getline(cin, satir); getline(cin, satir); cout << "[" << satir << "] " << satir.length() << endl;`, "3\nSivas Robotik\n").cikti)
      .toBe("[Sivas Robotik] 13\n");
  });

  it("string birleştirme ve to_string", () => {
    expect(calis(`string ad = "Kenshin"; string s = ad + " " + to_string(3); cout << s << " " << s.size() << endl;`).cikti).toBe("Kenshin 3 9\n");
  });

  it("fonksiyon, dizi ve özyineleme", () => {
    expect(calis(`int a[4] = {3, 1, 4, 1}; int t = 0; for (int i = 0; i < 4; i++) t += a[i]; cout << t << " " << fakt(5) << endl;`, "", "int fakt(int n) { if (n <= 1) return 1; return n * fakt(n - 1); }").cikti)
      .toBe("9 120\n");
  });

  it("öğretici hatalar", () => {
    expect(cppCalistir("int main() { cout << 1; return 0; }").hata?.tur).toBe("derleme");
    expect(cppCalistir("#include <iostream>\nusing namespace std;\nint topla() { return 1; }\n").hata?.mesaj).toMatch(/main/);
    const sonsuz = calis(`int i = 0; while (i < 10) { cout << ""; }`);
    expect(sonsuz.hata?.tur).toBe("sure");
    const harf = calis(`int x; cin >> x; cout << x;`, "abc");
    expect(harf.hata?.tur).toBe("calisma");
    expect(calis(`Serial.println(1);`).hata).not.toBeNull();
  });

  it("çıktı karşılaştırması satır sonu boşluklarını saymaz", () => {
    expect(ciktiDuzle("S B S \n\n")).toBe("S B S");
    expect(ciktiDuzle("a\r\nb  \n")).toBe("a\nb");
  });
});

/* gerçek derleyici: g++ yoksa atlanır */
const gxx = (() => { try { execFileSync("g++", ["--version"], { stdio: "ignore" }); return true; } catch { return false; } })();
describe.skipIf(!gxx)("C++ Atölyesi çözümleri gerçek g++ ile", () => {
  const dizin = gxx ? mkdtempSync(join(tmpdir(), "sra-cpp-")) : "";
  const derle = (ad: string, kod: string) => {
    const kaynak = join(dizin, `${ad}.cpp`), cikti = join(dizin, ad);
    writeFileSync(kaynak, kod);
    execFileSync("g++", ["-std=c++17", "-O0", "-o", cikti, kaynak], { stdio: "pipe" });
    return (girdi: string) => execFileSync(cikti, [], { input: girdi, encoding: "utf8", timeout: 5000 });
  };
  for (const d of CPP_DERSLERI) it(d.kimlik, () => {
    const cozum = derle(`${d.kimlik}-cozum`, COZUMLER[d.kimlik]);
    for (const x of d.testler) expect(ciktiDuzle(cozum(x.girdi))).toBe(ciktiDuzle(x.beklenen));
    const ornek = derle(`${d.kimlik}-ornek`, d.ornek);
    expect(ciktiDuzle(ornek(d.ornekGirdi ?? ""))).toBe(ciktiDuzle(cppCalistir(d.ornek, d.ornekGirdi ?? "").cikti));
    derle(`${d.kimlik}-baslangic`, d.baslangic);
  }, 60000);
});

describe("C++ Atölyesi kaydı", async () => {
  const { CPP, cppBirlestir, cppKaydiOku, cppOgrenciOzeti, cppSonraki } = await import("@sra/mufredat/cpp");
  it("portal dersleri oyunun C++ sayfasına götürür", () => {
    expect(CPP.kimlik).toBe("cpp");
    expect(CPP.moduller.flatMap((m) => m.dersler).map((d) => d.adres)).toEqual(CPP_DERSLERI.map((d) => `oyun/cpp.html#${d.kimlik}`));
    expect(cppSonraki("girdi")?.kimlik).toBe("tek-cift");
    expect(cppSonraki("kalibrasyon")?.kimlik).toBe("siralama");
    expect(cppSonraki("suzgec")).toBeNull();
  });
  it("bozuk kayıt boş sayılır, yıldız 0–3 arası", () => {
    expect(cppKaydiOku("{bozuk")).toEqual({ gorevler: {}, bayrak: {}, lig: null });
    expect(cppKaydiOku(JSON.stringify({ gorevler: { merhaba: { yildiz: 9 }, girdi: { yildiz: "x" } } })).gorevler).toEqual({ merhaba: { yildiz: 3 }, girdi: { yildiz: 0 } });
  });
  it("iki cihaz birleşince yüksek yıldız ve bu cihazın programı kalır", () => {
    const b = cppBirlestir({ gorevler: { merhaba: { yildiz: 2 } }, programlar: { merhaba: "yerel" } }, { gorevler: { merhaba: { yildiz: 3 }, girdi: { yildiz: 3 } }, programlar: { merhaba: "uzak", girdi: "uzak" } });
    expect(b.gorevler).toEqual({ merhaba: { yildiz: 3 }, girdi: { yildiz: 3 } });
    expect(b.programlar).toEqual({ merhaba: "yerel", girdi: "uzak" });
  });
  it("öğretmen raporu özeti: modül, toplam, yıldız ve sıradaki ders", () => {
    const o = cppOgrenciOzeti({ gorevler: { merhaba: { yildiz: 3 }, degiskenler: { yildiz: 2 }, girdi: { yildiz: 3 }, "tek-cift": { yildiz: 3 } } });
    expect(o.moduller).toEqual({ "ilk-adimlar": 3, "karar-dongu": 1, "fonksiyon-dizi": 0, algoritmalar: 0, gomulu: 0 });
    expect([o.biten, o.yildiz, o.siradaki?.kimlik]).toEqual([4, 11, "engel"]);
    expect(cppOgrenciOzeti(null)).toMatchObject({ biten: 0, yildiz: 0 });
  });
});
