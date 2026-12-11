// @vitest-environment happy-dom
/* C++ Atölyesi sayfası: ders açılır, başlangıç kodu görevi geçmez, doğru program yıldız kazanır ve sıradaki ders açılır,
   derleme hatası satırıyla işaretlenir, kapalı ders kilit kartı gösterir. Program burada iş parçacığı olmadan çalışır. */
import { beforeAll, describe, expect, it } from "vitest";

const bekle = async (kosul: () => unknown, sure = 20000) => {
  const bas = Date.now();
  while (!kosul()) {
    if (Date.now() - bas > sure) throw new Error("beklenen durum gelmedi");
    await new Promise((r) => setTimeout(r, 20));
  }
};
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T | null;
const yaz = (kod: string) => { const a = $<HTMLTextAreaElement>("#cpp-kod")!; a.value = kod; a.dispatchEvent(new Event("input")); };
const hashGit = async (h: string) => { location.hash = h; window.dispatchEvent(new HashChangeEvent("hashchange")); await new Promise((r) => setTimeout(r, 0)); };

const MERHABA = '#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Merhaba Sivas!" << endl;\n  cout << "Robot hazır" << endl;\n  return 0;\n}\n';

describe("C++ Atölyesi sayfası", () => {
  beforeAll(async () => {
    localStorage.clear();
    Object.defineProperty(window, "Worker", { value: undefined, configurable: true });
    document.body.innerHTML = '<div id="cpp"></div>';
    location.hash = "#merhaba";
    await import("../src/cpp/main");
  });

  it("ilk ders açılır: anlatım, örnek, görev ve düzenleyici", () => {
    expect($("h1")?.textContent).toBe("Merhaba, C++");
    expect($<HTMLTextAreaElement>("#cpp-kod")?.value).toContain("int main()");
    expect($(".cpp-gorev")?.textContent).toContain("Merhaba Sivas!");
    expect(document.title).toContain("C++ Atölyesi");
  });

  it("örnek program çalışır", async () => {
    $("#cpp-ornek-calistir")!.click();
    await bekle(() => /Sivas Robotik Akademi/.test($(".cpp-cikti--ornek")?.textContent ?? ""));
  });

  it("başlangıç kodu görevi geçmez; beklenen ve yazılan çıktı gösterilir", async () => {
    $("#cpp-kontrol")!.click();
    await bekle(() => $(".cpp-testler"));
    expect($("#cpp-sonuc")?.textContent).toMatch(/olmadı/);
    expect($(".cpp-karsilastir")?.textContent).toContain("Beklenen");
  });

  it("doğru program çalışır, görevi geçer ve 3 yıldız saklanır", async () => {
    yaz(MERHABA);
    $("#cpp-calistir")!.click();
    await bekle(() => /Robot hazır/.test($("#cpp-cikti")?.textContent ?? ""));
    $("#cpp-kontrol")!.click();
    await bekle(() => $(".cpp-basari"));
    const k = JSON.parse(localStorage.getItem("sra-cpp-v1")!);
    expect(k.gorevler.merhaba.yildiz).toBe(3);
    expect(k.programlar.merhaba).toBe(MERHABA);
    expect($("#cpp-sonraki")?.getAttribute("href")).toBe("#degiskenler");
  });

  it("ipucuna bakılırsa iki yıldız", async () => {
    await hashGit("#degiskenler");
    expect($("h1")?.textContent).toBe("Değişkenler ve işlemler");
    const ipucu = $<HTMLDetailsElement>(".cpp-ipucu")!;
    ipucu.open = true; ipucu.dispatchEvent(new Event("toggle"));
    yaz('#include <iostream>\nusing namespace std;\n\nint main() {\n  int hiz = 18;\n  int sure = 7;\n  int yol = hiz * sure;\n  cout << yol << " cm" << endl;\n  cout << yol / 100 << " metre " << yol % 100 << " cm" << endl;\n  return 0;\n}\n');
    $("#cpp-kontrol")!.click();
    await bekle(() => $(".cpp-basari"));
    expect(JSON.parse(localStorage.getItem("sra-cpp-v1")!).gorevler.degiskenler.yildiz).toBe(2);
  });

  it("derleme hatası satırıyla gösterilir ve satır numarası işaretlenir", async () => {
    yaz("#include <iostream>\nusing namespace std;\n\nint main() {\n  int x = ;\n  return 0;\n}\n");
    $("#cpp-calistir")!.click();
    await bekle(() => $("#cpp-cikti")?.classList.contains("cpp-cikti--hata"));
    expect($("#cpp-cikti")?.textContent).toMatch(/5\. satır/);
    expect($(".cpp-satirlar span.hata")?.textContent).toBe("5");
  });

  it("yazılan program ders değişince geri gelir", async () => {
    await hashGit("#merhaba");
    expect($<HTMLTextAreaElement>("#cpp-kod")?.value).toBe(MERHABA);
    expect($(".atolye-yildiz")?.getAttribute("aria-label")).toBe("3 yıldız");
  });

  it("önceki ders bitmeden ders kilitli; modülün ilk dersi hep açık", async () => {
    await hashGit("#olcumler");
    expect($(".cpp-kilit")).not.toBeNull();
    expect($("#cpp-kod")).toBeNull();
    expect($(".cpp-kilit a")?.getAttribute("href")).toBe("#geri-sayim");
    await hashGit("#tek-cift");
    expect($("#cpp-kod")).not.toBeNull();
  });
});
